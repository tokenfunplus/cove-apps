import AppKit
import WebKit

// Exercise just the offline application using an in-memory WebKit data store.
let _ = NSApplication.shared
let config = WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
if #available(macOS 14.0, *) { config.preferences.inactiveSchedulingPolicy = .none }
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1040, height: 860), configuration: config)
let app = URL(fileURLWithPath: FileManager.default.currentDirectoryPath).appendingPathComponent("PageSkiff.html")
web.loadFileURL(app, allowingReadAccessTo: app)
var started = false
var checking = false
var time = 0
Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { timer in
  time += 1
  if time > 84 { print("WebKit check timed out"); exit(1) }
  guard !checking else { return }
  checking = true
  web.evaluateJavaScript("""
    (() => {
      if (typeof startDesk !== "function" || typeof pages === "undefined") return "loading "+document.readyState+" "+document.scripts.length+" "+typeof pdfjsLib+" "+typeof startDesk+" "+typeof pages;
      if (!window.attempted) {
        window.attempted = true;
        // No window is attached in this test. Drive just the offscreen animation clock.
        if (document.hidden) {
          window.requestAnimationFrame = fn => window.setTimeout(()=>fn(performance.now()),1);
          window.cancelAnimationFrame = id=>window.clearTimeout(id);
        }
        const original = inspectFile;
        inspectFile = async (...args) => { try {return await original(...args)} catch(e){window.problem = String(e.message)+" "+String(e.stack).split("\\n")[0].split("@")[0]+" "+typeof pdfjsLib+" "+typeof pdfjsWorker;throw e} };
        document.getElementById("sample").click();
        return "opening";
      }
      if (window.problem) return "error "+window.problem;
      if (pages.length === 8) {
        if (pages.filter(p=>p.text.includes("harbor")).length!==3) return "error search";
        if (!window.checkingPDF) {
          window.checkingPDF = true;
          createPDF(pages).then(data => window.testBytes=data.length).catch(()=>window.testBytes=-1);
        }
        return window.testBytes ? String(window.testBytes) : "working";
      }
      if (document.getElementById("issue") || document.querySelector("#title").textContent==="Files skipped") return "error";
      return "working "+document.visibilityState+" "+pages.length+" "+document.getElementById("title")?.textContent+" "+document.getElementById("body")?.textContent?.slice(0,100);
    })()
    """) { value, error in
      checking = false
      if let error {print("WebKit script error", error.localizedDescription);exit(1)}
      guard let state = value as? String else {return}
      if time % 6 == 0 {print(state)}
      if state.hasPrefix("error") { print("WebKit import failed",state.prefix(340));exit(1) }
      if let bytes=Int(state) {
        if bytes>0 { print("PASS WebKit imported 8 pages and exported", bytes, "bytes");exit(0) }
        exit(1)
      }
  }
}
RunLoop.main.run()
