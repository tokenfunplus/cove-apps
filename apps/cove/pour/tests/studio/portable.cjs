// Build an offline file with its own browser storage and no host SDK.
const fs = require("node:fs");
const path = require("node:path");
const source = path.resolve(__dirname, "../../versions/1.0.2/package");
const read = (name) => fs.readFileSync(path.join(source, name), "utf8");
const asset = (name) =>
  "data:image/" +
  (name.endsWith(".svg") ? "svg+xml" : "webp") +
  ";base64," +
  fs.readFileSync(path.join(source, name)).toString("base64");
const content = read("index.html")
  .replace('<script src="/cove-sdk.js"></script>', "")
  .replace('href="icon.svg"', () => `href="${asset("icon.svg")}"`)
  .replace(
    /<link rel="stylesheet" href="([^"]+)">/g,
    (_, name) =>
      "<style>" +
      read(name).replace(/url\("([^"#]+\.(?:webp|svg))"\)/g, (_, file) => `url("${asset(file)}")`) +
      "</style>",
  )
  .replace(/<script defer src="([^"]+)"><\/script>/g, (_, name) => {
    const code = read(name)
      .replace(/(?:daylight|harvest)\.webp/g, (file) => asset(file))
      .replace(/pour\.v1\./g, "pour.demo1.");
    return (
      '<script defer src="data:text/javascript;base64,' + Buffer.from(code).toString("base64") + '"></script>'
    );
  });
fs.writeFileSync(process.argv[2], content);
