// Run from dayflow-installed.mjs with DAYFLOW_WEBKIT=1 on macOS.
// Read the isolated session via stdin. Never write its address to logs.
import AppKit
import WebKit

final class Probe: NSObject, WKScriptMessageHandlerWithReply {
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        if message.name == "coveMiniAppWindow" {
            guard message.frameInfo.isMainFrame,
                  let body = message.body as? [String: Any], ["title", "schedule-ready"].contains(body["action"] as? String ?? "") else { exit(2) }
            replyHandler(true, nil)
        } else {
            guard !message.frameInfo.isMainFrame, message.body as? String == "restored" else { exit(3) }
            replyHandler(true, nil)
            exit(0)
        }
    }
}

guard let line = readLine(), let url = URL(string: line), url.host == "127.0.0.1", url.scheme == "http" else { exit(4) }
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
app.finishLaunching()
let configuration = WKWebViewConfiguration()
configuration.websiteDataStore = .nonPersistent()
let probe = Probe()
for name in ["coveMiniAppWindow", "dayflowTest"] {
    configuration.userContentController.addScriptMessageHandler(probe, contentWorld: .page, name: name)
}
let script = WKUserScript(source: """
if (location.pathname.startsWith('/browser-app-assets/') && document.getElementById('app')) {
  const timer = setInterval(() => {
    if (document.getElementById('app').hidden) return;
    clearInterval(timer);
    const signal = text => webkit.messageHandlers.dayflowTest.postMessage(text);
    const wait = async predicate => {
      for (let i=0;i<80;i++) {
        if (predicate()) return;
        await new Promise(resolve=>setTimeout(resolve,100));
      }
      throw Error();
    };
    (async () => {
      if (!cove.supports('ui.reviewSchedule')) throw Error();
      const header=()=>document.querySelector('header').getBoundingClientRect();
      const initial=header();
      if(initial.height!==52)throw Error();
      for(const mode of ['focus','today']){
        document.querySelector('#dock [data-act="'+mode+'"]').click();
        if(header().height!==initial.height||header().top!==initial.top)throw Error();
      }
      document.querySelector('#actions [data-act="add"]').click();
      const entry=document.getElementById('entry');
      entry.value='WebKit task 10m';
      entry.dispatchEvent(new Event('input'));
      document.getElementById('saveQuick').click();
      if(header().height!==initial.height||header().top!==initial.top)throw Error();
      await wait(()=>document.querySelector('#list .todo')?.textContent.includes('WebKit task'));
      document.querySelector('#actions [data-act="undo"]').click();
      await wait(()=>!document.querySelector('#list .todo'));
      signal('restored');
    })().catch(()=>signal('failed'));
  },100);
}
""", injectionTime: .atDocumentEnd, forMainFrameOnly: false)
configuration.userContentController.addUserScript(script)
let view = WKWebView(frame: NSRect(x: 0, y: 0, width: 420, height: 650), configuration: configuration)
let window = NSWindow(contentRect: view.frame, styleMask: [.titled], backing: .buffered, defer: false)
window.contentView = view
window.orderBack(nil)
view.load(URLRequest(url: url))
DispatchQueue.main.asyncAfter(deadline: .now() + 25) { exit(5) }
app.run()
