// Packaging tools only. Generate the icon, local icon sprite and compressed example exposures.
const fs = require("node:fs"),
  path = require("node:path"),
  sharp = require("sharp"),
  lucide = require("lucide");
const dir = process.env.F,
  out = (f) => path.join(dir, f);
const icons =
  "LibraryBig Clapperboard Menu FolderOpen ArrowUpRight Download ChevronDown ChevronUp ChevronLeft ChevronRight Camera Video ImagePlus MoveHorizontal SlidersHorizontal Undo2 Redo2 Layers Play Pause SkipBack SkipForward Repeat Repeat1 ArrowLeftRight CopyPlus Trash2 Type PictureInPicture2 X Plus Minus Grid3X3 Scan Maximize Minimize Crop Hand RotateCcw RotateCw Pencil LineSquiggle CircleHelp Keyboard Check CheckCheck CircleCheck Film Import Upload FolderPlus Ellipsis Expand PanelRightOpen PanelRightClose PlayCircle FileImage Trash Settings Settings2 Clock Aperture Loader CirclePause CirclePlay Move Square Columns2 StretchHorizontal Ghost ArrowRight Undo MoveLeft MoveRight Save Archive TriangleAlert Timer MessageCircle MoreHorizontal CheckCircle CircleDot Gauge FileDown Sparkles Eye WandSparkles MousePointer2 PenLine Unlink FilePlus CornerDownLeft Rocket Bird Bot Languages Focus MonitorPlay BookOpen Palette RefreshCw ArrowUp ArrowDown EllipsisVertical Images Shapes Trash2 Frame AlignCenter StepForward StepBack SquareDashed Box ScanLine Scissors Captions CircleDashed ArrowLeft ArrowRightFromLine Share2 Replace Shuffle MessageSquare PlusSquare ZoomIn ZoomOut Film KeyRound FileText GripVertical Sun Moon Bell AudioLines Volume2 Drama PlusCircle Lamp SunMedium Palette MousePointer CircleDot Crosshair".split(
    " ",
  );
const sprite = {};
for (const name of icons) {
  const list = lucide[name];
  if (!list) {
    console.log(name);
    continue;
  }
  sprite[name] = list
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .filter(([k]) => k !== "key")
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("");
}
fs.writeFileSync(
  out("icons.js"),
  "const glyphs=" + JSON.stringify(sprite) + ";\n",
);
fs.copyFileSync(
  path.resolve(require.resolve("lucide"), "../../../LICENSE"),
  out("lucide-license.txt"),
);
const sql =
  "CREATE TABLE cabinet(id INTEGER PRIMARY KEY, body TEXT NOT NULL, revision INTEGER NOT NULL)";
fs.writeFileSync(
  out("cove-startup.json"),
  JSON.stringify(
    { format: "cove.startup/1", steps: [[{ sql, params: [] }]] },
    null,
    2,
  ) + "\n",
);
(async () => {
  await sharp(
    Buffer.from(`<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="r" x2="0" y2="1"><stop stop-color="#ff7239"/><stop offset="1" stop-color="#ec3c12"/></linearGradient></defs>
 <rect x="8" y="8" width="496" height="496" rx="117" fill="#b33016"/><rect x="8" y="8" width="496" height="480" rx="117" fill="url(#r)"/>
 <g transform="translate(64 117) rotate(-9 190 137)">
 <rect width="384" height="280" rx="40" fill="#232322"/><rect x="22" y="42" width="340" height="196" rx="16" fill="#fff2d3"/>
 <path d="M159 77Q147 70 147 88V193Q147 211 163 202L251 151Q270 140 251 130Z" fill="#ff5120"/>
 ${Array.from({ length: 8 }, (_, i) => '<rect rx="4" x="' + (34 + i * 42) + '" y="13" width="22" height="16" fill="#fff4dd"/><rect rx="4" x="' + (34 + i * 42) + '" y="251" width="22" height="16" fill="#fff4dd"/>').join("")}</g></svg>`),
  )
    .png()
    .toFile(out("icon.png"));
  const shots = [];
  for (let i = 0; i < 40; i++) {
    const input = "felt/fox" + String(i).padStart(2, "0") + ".png";
    shots.push(
      "data:image/jpeg;base64," +
        (
          await sharp(input)
            .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
            .toBuffer()
        ).toString("base64"),
    );
  }
  await require("./proofs.cjs")(shots, dir);
})();
