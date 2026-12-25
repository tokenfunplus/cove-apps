// Optional one-file preview. No Cove SDK, services or persistent data.
const { readFileSync, writeFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const dir = join(__dirname, "../../apps/cove/flick/versions/1.5.0/package");
const read = (name) => readFileSync(join(dir, name), "utf8");
const html = read("index.html")
  .replace(/<script src="([^"]+)"><\/script>/g, (_, name) =>
    name === "/cove-sdk.js"
      ? ""
      : "<script>\n" +
        (
          read(name) +
          (name === "proofs.js"
            ? readdirSync(dir)
                .filter((n) => /^(cast|strip)-[a-z0-9]+\.js$/.test(n))
                .map(read)
                .join("\n")
            : "")
        ).replace(/<\/script/gi, "<\\/script") +
        "\n</script>",
  )
  .replace(
    /<link rel="stylesheet" href="([a-z]+\.css)"\s*\/?>/g,
    (_, name) => "<style>" + read(name) + "</style>",
  )
  .replace(
    "</head>",
    () =>
      '<link rel="icon" href="data:image/png;base64,' +
      readFileSync(join(dir, "icon.png")).toString("base64") +
      '"/>\n<!--\n' +
      read("lucide-license.txt").replaceAll("--", "- -") +
      "\n-->\n</head>",
  );
writeFileSync(process.argv[2] || "Flick.html", html);
