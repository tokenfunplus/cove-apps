// Simulated callbacks test review boundaries without a real camera, model or phone.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
async function main() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
  });
  try {
    for (let name of ["Kiln", "Wilding", "Pitstop", "Offcut"]) {
      let page = await browser.newPage({ viewport: { width: 382, height: 805 }, reducedMotion: "reduce" });
      page.setDefaultTimeout(3800);
      let errors = [];
      page.on("pageerror", (e) => errors.push(e.name));
      await page.addInitScript(() => {
        let row = null;
        window.shared = [];
        window.prompts = [];
        window.reviewed = {};
        window.context = { surface: "panel", phone: true, phoneCanEdit: true, connected: true };
        let img = document.createElement("canvas");
        img.width = 24;
        img.height = 24;
        let dataUrl = img.toDataURL();
        window.cove = {
          ready: Promise.resolve(),
          supports: () => true,
          ui: {
            getContext: () => context,
            onContextChange(cb) {
              window.changedContext = cb;
            },
            acceptBrowserTable: async (id) => {
              window.accepted = id;
            },
          },
          sql: {
            async query() {
              return row ? [row] : [];
            },
            async execute(sql, params) {
              row = { body: params[0], revision: (row?.revision || 0) + 1 };
              return { changes: 1 };
            },
          },
          actions: { register: (key, cb) => (reviewed[key] = cb) },
          chat: {
            addToDraft: async (text) => {
              shared.push(text);
              return { ok: true };
            },
          },
          media: { put: async () => ({ id: "photo1" }), get: async () => ({ dataUrl }) },
          local: { cutout: async () => ({ dataUrl }) },
          camera: { capture: async () => ({ photos: [{ dataUrl }] }) },
          images: {
            extractText: async () => ({ text: "Total $68.25\n26100 km" }),
            recognize: async () => ({
              text:
                document.title === "Kiln"
                  ? '{"r":[35,38,39,40,41,42,43,44,46,50],"color":"Oat"}'
                  : "Tentative bird",
            }),
          },
          ai: {
            generateLocal: async (prompt) => {
              window.prompts.push(prompt);
              return '{"w":1170,"rows":2}';
            },
          },
        };
      });
      await page.goto(pathToFileURL(process.env.O + "/" + name + ".html").href);
      let ev = (code) => page.evaluate(code),
        click = async (key) =>
          page
            .locator('[data-act="' + key + '"]')
            .first()
            .click(),
        write = async (k, s) => page.locator('[data-key="' + k + '"]').fill(s);
      await page.waitForSelector("[data-act=cove]");
      assert(await ev("shared.length===0"));
      if (name === "Kiln") {
        await click("cove");
        await click("vision:camera");
        await page.waitForSelector("[data-act=study]");
        assert.equal(await ev("state.p.glaze"), 0);
        await click("study");
        assert.equal(await ev("state.p.glaze"), 2);
      }
      if (name === "Wilding") {
        await click("open:s12");
        await click("fieldnote:12");
        await write("place", "PRIVATE");
        await click("prompt");
        await page.waitForFunction(() => prompts.length === 1 && !busy);
        assert(await ev("!prompts[0].includes('PRIVATE') && val('place')==='PRIVATE'"));
        await click("close");
        await click("new");
        await click("camera");
        await click("cut");
        await click("identify");
        await click("use");
        await write("place", "PRIVATE");
        await click("saveitem");
        await page.waitForSelector("[data-act=like]");
        assert.equal(await ev("current().photo"), "photo1");
        await click("close");
      }
      if (name === "Pitstop") {
        await click("trips");
        await click("example:0");
        await write("title", "PRIVATE");
        await write("note", "PRIVATE");
        await click("saveRoute");
        await click("tripIdeas:" + (await ev("tripList()[0].id")));
        await page.waitForFunction(() => prompts.length === 1 && !busy);
        assert(await ev("!prompts[0].includes('PRIVATE')"));
        await click("close");
        await click("balance");
        await click("explain:90");
        await page.waitForFunction(() => prompts.length === 2 && !busy);
        assert(await ev("!prompts[1].includes('PRIVATE')"));
        await click("close");
        await click("scan");
        await click("receipt");
        await click("savelog");
        assert.equal(await ev("vehicle().km"), 26100);
        assert.equal(await ev("total()"), 745);
      }
      if (name === "Offcut") {
        await click("cove");
        await click("prompt");
        await write("edit", "Make this a bit narrower");
        await click("interpret");
        await page.waitForSelector("[data-act=apply]");
        assert.equal(await ev("active().w"), 1380);
        await click("apply");
        assert.equal(await ev("active().w"), 1170);
        await ev("context.browserTable={id:'test',headers:['Sheet'],rows:[['32.50']]}");
        await click("cove");
        await click("delivery");
        await click("quote:0:0");
        assert.equal(await ev("window.accepted"), undefined);
        await click("setstock");
        assert.equal(await ev("window.accepted"), "test");
      }
      await click("cove");
      await click("chat");
      assert.equal(await ev("shared.length"), 1);
      assert(!(await ev("shared[0].includes('PRIVATE')")));
      await click("close");
      assert.equal(
        await ev("(async()=> (await reviewed['studio.review']({})).items[0].content)()"),
        await ev("shared[0]"),
      );
      await ev("context.phoneCanEdit=false;changedContext(context)");
      assert(await ev("(()=>{try{edit(()=>state.changed=true)}catch{}return !state.changed})()"));
      await page.waitForSelector("#save.attention", { state: "visible" });
      assert.equal(await page.locator("#save").innerText(), "Read only");
      assert.deepEqual(errors, []);
      console.log(name, "simulated bridge OK");
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
