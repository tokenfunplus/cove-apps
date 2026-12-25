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

func TestPourPaired(t *testing.T) {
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
			t.Fatal("Cove did not recognize the installed Pour copy")
		}
		app, err := svc.Install(t.Context(), "owner", preview.ID, target, "Pour", nil, nil)
		check(err)
		return app
	}
	current := os.Getenv("POUR_PACKAGE")
	previous := os.Getenv("POUR_PREVIOUS_PACKAGE")
	var app appruntime.Installed
	if previous != "" {
		old := install(previous, "")
		data, err := os.ReadFile(os.Getenv("POUR_MIGRATION"))
		check(err)
		var setup struct {
			Steps [][]persistence.AppSQLStatement
		}
		check(json.Unmarshal(data, &setup))
		_, err = svc.RPC(t.Context(), "owner", old.ID, appruntime.Request{Generation: old.Generation, Method: "sql.migrate", Steps: setup.Steps})
		check(err)
		_, err = svc.RPC(t.Context(), "owner", old.ID, appruntime.Request{Generation: old.Generation, Method: "sql.execute", Statement: persistence.AppSQLStatement{SQL: `INSERT INTO pour_entries(kind,id,stamp,body) VALUES ('beans','original',0,'{"id":"original","name":"Before update","weight":215}')`}})
		check(err)
		app = install(current, old.ID)
		if app.ID != old.ID || app.Generation <= old.Generation || app.PendingUpgrade {
			t.Fatal("upgrade not ready")
		}
	} else {
		app = install(current, "")
	}
	_, err = svc.RPC(t.Context(), "owner", app.ID, appruntime.Request{Generation: app.Generation, Method: "sql.execute", Statement: persistence.AppSQLStatement{SQL: `INSERT INTO pour_entries(kind,id,stamp,body) VALUES ('settings','handoff',1,'{"id":"handoff","source":"mac","recipe":{"bean":"Test bag","name":"Test handoff","brewer":"V60","dose":16,"water":240,"temp":91,"grind":"18","duration":150,"count":2,"tags":[],"stages":[{"name":"Bloom","at":0,"water":40},{"name":"Pour","at":30,"water":200}]}}')`}})
	check(err)
	runPourPhone(t, svc, app, "current")
	result, err := svc.RPC(t.Context(), "owner", app.ID, appruntime.Request{Generation: app.Generation, Method: "sql.query", Statement: persistence.AppSQLStatement{SQL: "SELECT kind,id,body FROM pour_entries ORDER BY seq"}})
	check(err)
	counts := map[string]int{}
	for _, row := range result.(persistence.AppSQLResult).Rows {
		var doc map[string]any
		check(json.Unmarshal([]byte(row["body"].(string)), &doc))
		kind := row["kind"].(string)
		counts[kind]++
		switch kind {
		case "brews":
			if doc["dose"] != float64(16) || doc["rating"] != float64(4) {
				t.Fatal("wrong recipe or rating")
			}
		case "settings":
			if doc["closed"] == nil || doc["recipe"] != nil {
				t.Fatal("timer or offer remained open")
			}
		case "beans":
			if doc["name"] != "Before update" || doc["weight"] != float64(215) {
				t.Fatal("bag changed during upgrade")
			}
		}
	}
	expected := map[string]int{"brews": 1, "settings": 2}
	if previous != "" {
		expected["beans"] = 1
	}
	if !reflect.DeepEqual(counts, expected) {
		t.Fatal("unexpected stored rows", counts)
	}
}

// The in-memory loopback mailbox delivers encrypted signaling only. The
// actual pages, iframe sandbox, WebRTC connection and SQL are Cove's.
func runPourPhone(t *testing.T, svc *appruntime.Service, app appruntime.Installed, phase string) appruntime.PhoneCopy {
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
	s.status.Apps = []Choice{{ID: app.ID, Name: "Pour"}}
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
	cmd := exec.CommandContext(ctx, "node", os.Getenv("POUR_CLIENT"), phase)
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
