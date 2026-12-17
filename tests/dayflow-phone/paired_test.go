// Run through the Go overlay in run.mjs, against a disposable installed copy.
package phone

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"sync"
	"testing"
	"time"

	"github.com/tokenfunplus/cove/services/local-service/internal/appruntime"
	"github.com/tokenfunplus/cove/services/local-service/internal/persistence"
	"github.com/tokenfunplus/cove/services/local-service/internal/phonepeer"
	"github.com/tokenfunplus/cove/services/local-service/internal/phoneweb"
)

// The in-memory loopback mailbox delivers encrypted signaling only. The
// actual pages, iframe sandbox, WebRTC connection and SQL are Cove's.
func TestDayflowPaired(t *testing.T) {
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
	store, err := persistence.OpenBrowserApps(t.TempDir())
	check(err)
	defer store.Close()
	svc := appruntime.New(store, nil, nil, nil)
	pkg, err := appruntime.LoadDirectory(os.Getenv("DAYFLOW_PACKAGE"))
	check(err)
	preview, err := svc.Preview("owner", pkg)
	check(err)
	app, err := svc.Install(t.Context(), "owner", preview.ID, "", "Dayflow", nil, nil)
	check(err)
	sql := func(statements ...persistence.AppSQLStatement) {
		t.Helper()
		_, err := svc.RPC(t.Context(), "owner", app.ID, appruntime.Request{Generation: app.Generation, Method: "sql.transaction", Statements: statements})
		check(err)
	}
	claim := func(n int, op string) persistence.AppSQLStatement {
		return persistence.AppSQLStatement{SQL: "INSERT INTO commits VALUES(?,?,?)", Params: []any{n, op, n - 1}}
	}
	item := func(id, data string) persistence.AppSQLStatement {
		return persistence.AppSQLStatement{SQL: "INSERT OR REPLACE INTO entries VALUES(?,0,?)", Params: []any{id, data}}
	}
	sql(claim(1, "initial"), item("team", `{"id":"team","name":"Team meeting","kind":"meeting","day":0,"start":900,"dur":60,"lock":true}`),
		item("walk", `{"id":"walk","name":"Walk","kind":"workout","day":0,"start":960,"dur":30}`))
	now := time.Date(2026, 12, 16, 15, 30, 0, 0, time.Local)
	private, err := svc.ScheduleFocusAt(t.Context(), app.ID, false, now)
	check(err)
	if !private.Active || private.Seconds != 1800 || private.Title != "" {
		t.Fatal("private countdown mismatch")
	}
	visible, err := svc.ScheduleFocusAt(t.Context(), app.ID, true, now)
	check(err)
	if visible.Title != "Team meeting" {
		t.Fatal("title preference ignored")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 50*time.Second)
	defer cancel()
	s := &session{ctx: ctx, cancel: cancel, apps: svc, copies: svc.PhoneCopies(), approve: make(chan Control, 1), done: make(chan struct{}), lease: time.Now().Add(time.Minute), status: Status{Mode: "local", State: "starting", Attempt: "test", Expires: time.Now().Add(time.Minute).Unix()}}
	if len(s.copies) != 1 {
		t.Fatal("copy not available for pairing")
	}
	s.status.Apps = []Choice{{ID: app.ID, Name: "Dayflow"}}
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
	cmd := exec.CommandContext(ctx, "node", os.Getenv("DAYFLOW_CLIENT"))
	cmd.Stderr = os.Stderr
	in, err := cmd.StdinPipe()
	check(err)
	stream, err := cmd.StdoutPipe()
	check(err)
	pair := await("scan")
	check(cmd.Start())
	_, err = io.WriteString(in, pair.URL+"\n")
	check(err)
	compare := await("compare")
	manager := Manager{current: s}
	manager.Control(Control{Action: "approve", Attempt: compare.Attempt, Code: compare.Code, Apps: []string{app.ID}})
	steps := bufio.NewScanner(stream)
	query := func(statement string, want string) {
		t.Helper()
		result, err := svc.RPC(ctx, "owner", app.ID, appruntime.Request{Generation: app.Generation, Method: "sql.query", Statement: persistence.AppSQLStatement{SQL: statement}})
		check(err)
		data, _ := json.Marshal(result)
		if !bytes.Contains(data, []byte(want)) {
			t.Fatal("unexpected Mac state", string(data))
		}
	}
	for steps.Scan() {
		switch steps.Text() {
		case "extended":
			focus, err := svc.ScheduleFocusAt(ctx, app.ID, false, now)
			check(err)
			if focus.Seconds != 2700 {
				t.Fatal("phone edit did not update countdown")
			}
			if s.snapshot().AppWrites[app.ID] == 0 {
				t.Fatal("missing phone write notification")
			}
			valid, err := svc.AlertCurrent(ctx, app.ID, "walk", "2026-12-16T16:15")
			check(err)
			if !valid {
				t.Fatal("phone change missing in native alert projection")
			}
			valid, err = svc.AlertCurrent(ctx, app.ID, "walk", "2026-12-16T16:00")
			check(err)
			if valid {
				t.Fatal("old time still active")
			}
			query("SELECT json_extract(payload,'$.start') AS shifted FROM entries WHERE id='walk'", `"shifted":975`)
			sql(claim(3, "mac"), item("team", `{"id":"team","name":"Design review","kind":"meeting","day":0,"start":900,"dur":75,"lock":true}`))
		case "draft":
			sql(claim(4, "competing"), item("walk", `{"id":"walk","name":"Park walk","kind":"workout","day":0,"start":975,"dur":30}`))
		default:
			t.Fatal("unexpected step")
		}
	}
	check(cmd.Wait())
	valid, err := svc.AlertCurrent(ctx, app.ID, "team", "2026-12-16T15:00")
	check(err)
	if valid {
		t.Fatal("completed item still has an alert")
	}
	query("SELECT json_extract(payload,'$.done') AS completed FROM entries WHERE id='team'", `"completed":1`)
	query("SELECT count(*) AS copies FROM entries WHERE json_extract(payload,'$.name')='Park walk'", `"copies":1`)
	query("SELECT count(*) AS captured FROM entries WHERE json_extract(payload,'$.name')='Follow up'", `"captured":1`)
	query("SELECT count(*) AS notes FROM entries WHERE json_extract(payload,'$.name')='Private walk'", `"notes":1`)
	query("SELECT count(*) AS saves FROM commits", `"saves":7`)
}
