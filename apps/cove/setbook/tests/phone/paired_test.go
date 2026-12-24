// Run through the Go overlay in run.mjs, against a disposable installed copy.
package phone

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"reflect"
	"sync"
	"testing"
	"time"

	"github.com/tokenfunplus/cove/services/local-service/internal/appruntime"
	"github.com/tokenfunplus/cove/services/local-service/internal/persistence"
	"github.com/tokenfunplus/cove/services/local-service/internal/phonepeer"
	"github.com/tokenfunplus/cove/services/local-service/internal/phoneweb"
)

func TestSetbookPaired(t *testing.T) {
	check := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	store, err := persistence.OpenBrowserApps(t.TempDir())
	check(err)
	defer store.Close()
	svc := appruntime.New(store, nil, nil, nil)
	install := func(path, target string) appruntime.Installed {
		info, err := os.Stat(path)
		check(err)
		var pkg *appruntime.Package
		if info.IsDir() {
			pkg, err = appruntime.LoadDirectory(path)
		} else {
			raw, readErr := os.ReadFile(path)
			check(readErr)
			pkg, err = appruntime.ReadArchive(raw)
		}
		check(err)
		preview, err := svc.Preview("owner", pkg)
		check(err)
		if target != "" && (len(preview.Matches) != 1 || preview.Matches[0].ID != target) {
			t.Fatal("Cove did not recognize the installed Setbook copy")
		}
		app, err := svc.Install(t.Context(), "owner", preview.ID, target, "Setbook", nil, nil)
		check(err)
		return app
	}
	rows := func(app appruntime.Installed, filter string) []map[string]any {
		result, err := svc.RPC(t.Context(), "owner", app.ID, appruntime.Request{
			Generation: app.Generation, Method: "sql.query",
			Statement: persistence.AppSQLStatement{SQL: "SELECT kind,id,rev,seq,doc FROM entries " + filter + " ORDER BY seq"},
		})
		check(err)
		return result.(persistence.AppSQLResult).Rows
	}
	const sessions = "WHERE kind='session' AND doc IS NOT NULL"
	current := os.Getenv("SETBOOK_PACKAGE")
	var app appruntime.Installed
	var original []map[string]any
	if previous := os.Getenv("SETBOOK_PREVIOUS_PACKAGE"); previous != "" {
		old := install(previous, "")
		oldCopy := runSetbookPhone(t, svc, old, "before-upgrade")
		original = rows(old, sessions)
		if len(original) != 1 {
			t.Fatal("expected one saved workout before upgrade")
		}
		before := rows(old, "")
		if !svc.PhoneCopyValid(oldCopy) {
			t.Fatal("previous phone copy unavailable before update")
		}
		app = install(current, old.ID)
		if old.Manifest.Version == app.Manifest.Version || app.ID != old.ID ||
			app.ReleaseID == old.ReleaseID || app.Generation <= old.Generation || app.PendingUpgrade || svc.PhoneCopyValid(oldCopy) {
			t.Fatal("expected a ready in-place upgrade of Setbook")
		}
		if !reflect.DeepEqual(before, rows(app, "")) {
			t.Fatal("Setbook entries changed during the update")
		}
		t.Logf("Setbook %s to %s preserved all entries on the same copy", old.Manifest.Version, app.Manifest.Version)
		runSetbookPhone(t, svc, app, "after-upgrade")
	} else {
		app = install(current, "")
		runSetbookPhone(t, svc, app, "current")
	}
	saved := rows(app, sessions)
	if len(saved) != 2 {
		t.Fatal("expected two workouts in the paired Mac database")
	}
	if original != nil && !reflect.DeepEqual(original[0], saved[0]) {
		t.Fatal("repeating a workout after upgrade changed the original")
	}
	for i, reps := range []int{8, 9} {
		var workout struct {
			Note  string
			Items []struct {
				ExerciseID string
				Sets       []struct {
					Kg   float64
					Reps int
					Done bool
				}
			}
		}
		doc, _ := saved[i]["doc"].(string)
		check(json.Unmarshal([]byte(doc), &workout))
		if i == 1 && workout.Note != "Controlled tempo / 3s" {
			t.Fatal("expected saved session note after returning to the workout")
		}
		if len(workout.Items) != 1 || workout.Items[0].ExerciseID != "goblet" || len(workout.Items[0].Sets) != 1 {
			t.Fatal("expected one goblet squat set in each workout")
		}
		if set := workout.Items[0].Sets[0]; !set.Done || set.Kg != 20 || set.Reps != reps {
			t.Fatal("missing paired workout details")
		}
	}
}

// The in-memory loopback mailbox delivers encrypted signaling only. The
// actual pages, iframe sandbox, WebRTC connection and SQL are Cove's.
func runSetbookPhone(t *testing.T, svc *appruntime.Service, app appruntime.Installed, phase string) appruntime.PhoneCopy {
	t.Helper()
	var offer, answer []byte
	var mu sync.Mutex
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if phoneweb.Serve(w, r) {
			return
		}
		mu.Lock()
		defer mu.Unlock()
		switch r.URL.Path {
		case "/phone/offer":
			offer, _ = io.ReadAll(r.Body)
			w.WriteHeader(201)
		case "/phone/read":
			w.Write(offer)
		case "/phone/answer":
			answer, _ = io.ReadAll(r.Body)
			w.WriteHeader(201)
		case "/phone/poll":
			if answer == nil {
				w.WriteHeader(204)
			} else {
				w.Write(answer)
			}
		default:
			http.NotFound(w, r)
		}
	}))
	defer site.Close()
	check := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	ctx, cancel := context.WithTimeout(t.Context(), 50*time.Second)
	defer cancel()
	s := &session{ctx: ctx, cancel: cancel, apps: svc, copies: svc.PhoneCopies(), approve: make(chan Control, 1), done: make(chan struct{}), lease: time.Now().Add(time.Minute), status: Status{Mode: "local", State: "starting", Attempt: "test", Expires: time.Now().Add(time.Minute).Unix()}}
	if len(s.copies) != 1 || s.copies[0].ID != app.ID || s.copies[0].Release != app.ReleaseID {
		t.Fatal("copy not available for pairing")
	}
	s.status.Apps = []Choice{{ID: app.ID, Name: "Setbook"}}
	socket, err := net.ListenPacket("udp4", "127.0.0.1:0")
	check(err)
	defer socket.Close()
	input, send := io.Pipe()
	reader, out := io.Pipe()
	defer reader.Close()
	events := make(chan phonepeer.Event, 16)
	go func() { out.CloseWithError(phonepeer.Serve(socket, site.URL, bufio.NewScanner(input), out)) }()
	go readEvents(ctx, reader, events, cancel)
	go func() { defer close(s.done); s.handle(send, events) }()
	defer func() { cancel(); send.Close(); <-s.done }()
	await := func(state string) Status {
		for {
			if status := s.snapshot(); status.State == state {
				return status
			}
			select {
			case <-s.done:
				t.Fatal("closed during", state)
			case <-ctx.Done():
				t.Fatal("timeout during", state)
			case <-time.After(20 * time.Millisecond):
			}
		}
	}
	cmd := exec.CommandContext(ctx, "node", os.Getenv("SETBOOK_CLIENT"), phase)
	cmd.Stderr = os.Stderr
	in, err := cmd.StdinPipe()
	check(err)
	_, err = cmd.StdoutPipe()
	check(err)
	pair := await("scan")
	check(cmd.Start())
	_, err = io.WriteString(in, pair.URL+"\n")
	check(err)
	compare := await("compare")
	manager := Manager{current: s}
	manager.Control(Control{Action: "approve", Attempt: compare.Attempt, Code: compare.Code, Apps: []string{app.ID}, EditApps: []string{app.ID}})
	check(cmd.Wait())
	return s.copies[0]
}
