import { el, control } from "./atlas.js";
import { phrase, artwork } from "./cities.js";
import { tr, locale } from "./i18n.js";
import {
  scenes,
  sceneMark,
  sceneProgress,
  inFrame,
  cropStyle,
} from "./scenes.js";

const bound = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const position = (e, [x, y]) => {
  e.style.left = x + "%";
  e.style.top = y + "%";
};
function inkLine(points) {
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg"),
    path = document.createElementNS(ns, "polyline");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("bridge-ink");
  path.setAttribute("points", points.map((p) => p.join(",")).join(" "));
  svg.append(path);
  return svg;
}
export function printPlay(glass, desk, save, selectStation) {
  let session = null,
    visible = false;
  const focus = (selector) => {
    (glass.querySelector(selector) ?? desk.querySelector(selector))?.focus({
      preventScroll: true,
    });
  };
  function start() {
    if (!session || !visible) return;
    session.started = true;
    selectStation(session.data.station);
    session.index = sceneProgress(session.data, session.marks);
    session.finder = [45, 60];
    session.feedback = "";
    draw();
    focus(
      session.index === session.data.rounds.length
        ? ".scene-actions button"
        : session.edition.id === "kyoto"
          ? ".finder-frame"
          : ".scene-choice:not(:disabled)",
    );
  }
  function draw() {
    glass.replaceChildren();
    desk.replaceChildren();
    glass.hidden = desk.hidden = !visible || !session;
    if (!visible || !session) return;
    const run = session,
      { edition, data, marks } = run,
      round = data.rounds[run.index];
    const url = artwork(edition);
    const completed = run.index === data.rounds.length,
      playing = run.started && !completed;
    glass.className = "scene-glass " + (playing ? "playing" : "");
    desk.className = "scene-desk " + (run.started ? "engaged" : "");
    const heading = el("div", "scene-heading"),
      text = el("div", "scene-copy"),
      buttons = el("div", "scene-actions");
    const status = el("p", "scene-feedback", run.feedback);
    status.setAttribute("role", "status");
    const kicker = el(
      "small",
      "scene-imprint",
      edition.code +
        "  /  " +
        (run.started
          ? completed
            ? tr("SIGNED PRINT", "完成印样")
            : String(run.index + 1).padStart(2, "0") +
              " — " +
              String(data.rounds.length).padStart(2, "0")
          : tr("PRINT STUDY", "版画观察")),
    );
    text.append(
      kicker,
      el(
        "h3",
        "",
        !run.started
          ? phrase(data.title)
          : completed
            ? phrase(data.reward)
            : phrase(round.name),
      ),
    );
    heading.append(text);
    desk.append(heading);
    function message(m) {
      run.feedback = m;
      status.textContent = m;
    }
    if (!run.started) {
      const enter = control("", start, "scene-entry");
      position(enter, data.point);
      enter.setAttribute("aria-label", phrase(data.start));
      enter.append(
        el("i", "target-ring", "+"),
        el("span", "entry-tag", phrase(data.start) + " ↗"),
      );
      const subject = control("", start, "printed-subject");
      subject.tabIndex = -1;
      subject.setAttribute("aria-hidden", "true");
      glass.append(subject, enter);
      desk.append(
        el(
          "p",
          "scene-prompt",
          tr(
            "Touch the marked detail on the print.",
            "点版画上的标记，走进这处街景。",
          ),
        ),
      );
      return;
    }
    function leave() {
      run.started = false;
      run.feedback = "";
      draw();
      focus(".scene-entry");
    }
    if (completed) {
      const proof = el("div", "proof-strip");
      for (const item of data.rounds) {
        const tile = el("span", "proof-image");
        const [x, y] = item.target;
        Object.assign(
          tile.style,
          cropStyle(
            url,
            item.crop ?? [bound(x - 12, 0, 76), bound(y - 15, 0, 70), 24, 30],
          ),
        );
        proof.append(tile);
      }
      proof.append(el("i", "proof-seal", "✓"));
      heading.prepend(proof);
      desk.append(
        el(
          "p",
          "scene-prompt",
          tr("Filed in your passport.", "已收进你的护照。"),
        ),
      );
      buttons.append(
        control(tr("Play again", "再玩一次"), () => {
          run.index = 0;
          run.finder = [45, 60];
          run.feedback = "";
          draw();
          focus(edition.id === "kyoto" ? ".finder-frame" : ".scene-choice");
        }),
        control(tr("Close study", "收起游戏"), leave),
      );
      desk.append(buttons);
      return;
    }
    const cue = el("p", "scene-prompt", phrase(round.cue));
    desk.append(cue);
    async function hit() {
      if (run.busy) return;
      run.busy = true;
      glass.classList.add("impression");
      desk.setAttribute("aria-busy", "true");
      const i = run.index;
      try {
        await save(edition.id, sceneMark(i));
        marks.add(sceneMark(i));
        run.index++;
        run.feedback =
          tr("Impression saved · ", "印样已存 · ") + phrase(round.name);
        if (session === run) {
          if (run.index < data.rounds.length && edition.id === "kyoto")
            run.finder = round.target.slice();
          draw();
          if (
            visible &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            desk.animate(
              [
                { opacity: 0.64, translate: "0 3px" },
                { opacity: 1, translate: "0 0" },
              ],
              { duration: 290, easing: "ease-out" },
            );
          }
          if (visible)
            focus(
              run.index === data.rounds.length
                ? ".scene-actions button"
                : edition.id === "kyoto"
                  ? ".finder-frame"
                  : ".scene-choice:not(:disabled)",
            );
        }
      } catch {
        if (session === run)
          message(
            tr(
              "Could not save the impression. Try again.",
              "未能保存印样，请重试。",
            ),
          );
      } finally {
        run.busy = false;
        if (session === run) desk.removeAttribute("aria-busy");
        glass.classList.remove("impression");
      }
    }
    if (edition.id === "kyoto") {
      const finder = el("div", "finder-frame");
      finder.tabIndex = 0;
      finder.setAttribute("role", "group");
      finder.setAttribute(
        "aria-label",
        tr(
          "Viewfinder. Use arrow keys to move, Enter to expose.",
          "取景框。按方向键移动，回车曝光。",
        ),
      );
      finder.append(el("span", "crosshair", "＋"));
      glass.append(finder);
      const [w, h] = round.size;
      function aim(x, y, moved = false) {
        if (moved && run.feedback) message("");
        run.finder = [
          bound(x, w / 2, 100 - w / 2),
          bound(y, h / 2, 100 - h / 2),
        ];
        position(finder, run.finder);
        finder.style.width = w + "%";
        finder.style.height = h + "%";
        const aligned = inFrame(round, ...run.finder);
        finder.classList.toggle("aligned", aligned);
        const dx = round.target[0] - run.finder[0],
          dy = round.target[1] - run.finder[1];
        finder.setAttribute(
          "aria-label",
          tr(
            "Viewfinder. Arrow keys to move, Enter to expose. ",
            "取景框。方向键移动，回车曝光。",
          ) +
            (aligned
              ? tr("In focus.", "已对准。")
              : tr("Move ", "请向") +
                (Math.abs(dx) > Math.abs(dy)
                  ? dx > 0
                    ? tr("right.", "右移动。")
                    : tr("left.", "左移动。")
                  : dy > 0
                    ? tr("down.", "下移动。")
                    : tr("up.", "上移动。"))),
        );
      }
      function take() {
        if (run.busy) return;
        if (inFrame(round, ...run.finder)) void hit();
        else
          message(
            tr(
              "Move the centre cross closer to the subject.",
              "将中心十字再往取景对象靠近一些。",
            ),
          );
      }
      aim(...run.finder);
      const move = (e) => {
        const b = glass.getBoundingClientRect();
        aim(
          (100 * (e.clientX - b.left)) / b.width,
          (100 * (e.clientY - b.top)) / b.height,
          true,
        );
      };
      const pointer = el("div", "aim-surface");
      pointer.setAttribute("aria-hidden", "true");
      glass.prepend(pointer);
      pointer.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0 || run.busy) return;
        pointer.setPointerCapture(e.pointerId);
        move(e);
      };
      pointer.onpointermove = (e) => {
        if (pointer.hasPointerCapture(e.pointerId) && !run.busy) move(e);
      };
      finder.onkeydown = (e) => {
        const d = {
          ArrowLeft: [-2, 0],
          ArrowRight: [2, 0],
          ArrowUp: [0, -2],
          ArrowDown: [0, 2],
        }[e.key];
        if (d) {
          e.preventDefault();
          aim(run.finder[0] + d[0], run.finder[1] + d[1], true);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          take();
        }
      };
      buttons.append(
        control(tr("◉  Expose frame", "◉  按下快门"), take, "scene-primary"),
      );
      cue.append(
        el(
          "small",
          "aim-tip",
          tr(
            "Drag or tap to aim · Arrow keys to fine-tune",
            "拖动或轻点取景 · 方向键可微调",
          ),
        ),
      );
    } else if (edition.id === "shanghai") {
      glass.append(
        inkLine(data.rounds.slice(0, run.index).map((r) => r.target)),
      );
      for (const [i, item] of data.rounds.entries()) {
        const b = control(
          i < run.index ? "✓" : "＋",
          () => {
            if (run.busy) return;
            if (i === run.index) void hit();
            else
              message(
                tr(
                  "Follow the steelwork from the left-hand bank.",
                  "从左岸出发，按顺序描过钢架。",
                ),
              );
          },
          "bridge-node scene-choice",
        );
        position(b, item.target);
        b.setAttribute("aria-label", phrase(item.name));
        b.disabled = i < run.index;
        glass.append(b);
      }
    } else {
      const sample = el("span", "pigment-sample");
      Object.assign(sample.style, cropStyle(url, round.crop));
      sample.setAttribute("aria-hidden", "true");
      heading.prepend(sample);
      for (const [i, item] of data.rounds.entries()) {
        const b = control(
          "",
          () => {
            if (run.busy) return;
            if (i === run.index) void hit();
            else
              message(
                tr(
                  "Compare the shape and the boards in the sample.",
                  "对照色样里的轮廓和墙板纹理，再看看。",
                ),
              );
          },
          "facade-area scene-choice",
        );
        const [x, y, w, h] = item.area;
        position(b, [x, y]);
        b.style.width = w + "%";
        b.style.height = h + "%";
        b.setAttribute("aria-label", phrase(item.name));
        b.append(el("span", "", "ABC"[i]));
        glass.append(b);
      }
    }
    buttons.append(
      control(tr("Close study", "收起游戏"), leave, "scene-leave"),
    );
    desk.append(buttons, status);
  }
  for (const event of [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointercancel",
  ])
    glass.addEventListener(event, (e) => e.stopPropagation());
  return {
    open: start,
    sync(edition, marks, open) {
      const data = scenes[edition?.id];
      const language = locale();
      const newRoute = session?.edition !== edition;
      if (!newRoute && visible === open && session?.language === language)
        return;
      if (newRoute)
        session = data
          ? {
              edition,
              data,
              marks,
              index: 0,
              started: false,
              feedback: "",
              busy: false,
              finder: [45, 60],
              language,
            }
          : null;
      if (session) session.language = language;
      visible = open;
      draw();
    },
  };
}
