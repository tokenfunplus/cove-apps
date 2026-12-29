import { button, element } from "./words.js";
import {
  lookNames,
  lookColors,
  iconChange,
  practiceQuestion,
  reviewCalendar,
  scheduleReview,
} from "./assistant-plus.js";

const box = (cls) => element("div", cls, "");
const fine = (text) => element("p", "fine", text);

export function styleCard(look, rows, { w, session, get, current, stale, commit, setLook }) {
  const card = box("assistant-card");
  const name = (k) => w(...lookNames[k]);
  const preview = box("ai-look");
  preview.dataset.layout = look.layout;
  preview.dataset.pattern = look.pattern;
  preview.dataset.style = look.style;
  const branches = Array.from(new Set(rows.map((r) => r.branch))).slice(0, 3);
  for (const [i, b] of branches.entries()) {
    const group = element("span", "", b);
    group.style.setProperty("--sample", lookColors[look.palette][i]);
    preview.append(group);
  }
  const headline = [look.style, look.palette, look.layout, look.pattern].map(name).join(" · ");
  card.append(
    element("strong", "assistant-tag", (look.ai ? "AI · " : "") + headline),
    preview,
    fine(look.label),
  );
  const options = [];
  for (const prop of look.icons) {
    const row = rows.find((r) => r.idea.uid === prop.id);
    const field = element("label", "ai-look-choice", "");
    const check = element("input", "", "");
    check.type = "checkbox";
    check.checked = true;
    field.append(check, element("span", "", prop.icon + "  " + row.idea.label));
    options.push({ check, prop });
    card.append(field);
  }
  const feedback = fine("");
  feedback.setAttribute("role", "status");
  const apply = button(
    w("Apply look", "\u5e94\u7528\u98ce\u683c"),
    () => {
      if (!current()) return stale();
      try {
        const icons = options.filter((o) => o.check.checked).map((o) => o.prop);
        const { route, stop } = get();
        if (icons.length) commit({ map: iconChange(session.map, icons), route, stop });
        setLook(look);
        apply.disabled = true;
        for (const o of options) o.check.disabled = true;
        feedback.textContent = w(
          "Look applied. Change workspace preferences under Style.",
          "\u5df2\u5e94\u7528\uff0c\u53ef\u5728\u6837\u5f0f\u4e2d\u4fee\u6539\u5de5\u4f5c\u533a\u504f\u597d\u3002",
        );
      } catch (e) {
        feedback.textContent = e.message;
      }
    },
    "primary",
  );
  apply.id = "applyLook";
  card.append(
    fine(
      w(
        "Style and layout are view preferences. Selected icons are map edits.",
        "\u98ce\u683c\u548c\u5e03\u5c40\u5c5e\u4e8e\u663e\u793a\u504f\u597d\uff0c\u52fe\u9009\u7684\u56fe\u6807\u4f1a\u5199\u5165\u5bfc\u56fe\u3002",
      ),
    ),
    apply,
    feedback,
  );
  return card;
}

export function studyTools(cards, { w, session, current, stale, commit, citations }) {
  const group = box("assistant-card");
  const head = box("assistant-scope");
  const body = box("ai-practice");
  const quiz = button(w("Exercises", "\u7ec3\u4e60\u9898"), () => activate("exercise"));
  const dates = button(w("Study plan", "\u5b66\u4e60\u8ba1\u5212"), () => activate("plan"));
  quiz.dataset.study = "exercise";
  dates.dataset.study = "plan";
  head.append(quiz, dates);
  group.append(head, body);
  let scheduled = false;
  function activate(mode) {
    quiz.setAttribute("aria-pressed", String(mode === "exercise"));
    dates.setAttribute("aria-pressed", String(mode === "plan"));
    if (mode === "exercise") exercise(0, 0);
    else plan();
    if (group.isConnected) group.scrollIntoView({ block: "start" });
  }
  function exercise(index, score) {
    body.replaceChildren();
    if (index === cards.length) {
      body.append(
        element("strong", "", w("Correct answers", "\u7b54\u5bf9") + " · " + score + " / " + cards.length),
        button(w("Try again", "\u91cd\u65b0\u7ec3\u4e60"), () => exercise(0, 0)),
      );
      return;
    }
    const { label, choices, target } = practiceQuestion(cards, index);
    if (choices.length <= 1) {
      body.append(
        fine(
          w(
            "Use two or more distinct answers for a matching exercise.",
            "\u81f3\u5c11\u9700\u8981\u4e24\u4e2a\u4e0d\u540c\u7684\u7b54\u6848\u624d\u80fd\u914d\u5bf9\u7ec3\u4e60\u3002",
          ),
        ),
      );
      return;
    }
    body.append(
      element(
        "strong",
        "assistant-tag",
        w("Match the answer", "\u9009\u62e9\u5bf9\u5e94\u7684\u7b54\u6848") + " · " + (index + 1) + " / " + cards.length,
      ),
      element("h3", "", label),
    );
    const controls = box("ai-answers");
    for (const [i, answer] of choices.entries()) {
      const choice = button(answer, () => {
        const result = i === target;
        for (const [j, b] of Array.from(controls.children).entries()) {
          b.disabled = true;
          if (j === target) b.dataset.state = "correct";
          else if (i === j) b.dataset.state = "miss";
        }
        const state = fine(
          result
            ? w("Correct.", "\u7b54\u5bf9\u4e86\u3002")
            : w("Check the highlighted answer against its source.", "\u8bf7\u6838\u5bf9\u9ad8\u4eae\u7684\u6b63\u786e\u7b54\u6848\u548c\u4f9d\u636e\u3002"),
        );
        state.setAttribute("role", "status");
        const next = button(
          index === cards.length - 1 ? w("See score", "\u67e5\u770b\u6210\u7ee9") : w("Next question", "\u4e0b\u4e00\u9898"),
          () => exercise(index + 1, score + Number(result)),
          "primary",
        );
        body.append(state, citations(cards[index], false), next);
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: "nearest" });
      });
      controls.append(choice);
    }
    body.append(controls);
    if (index) group.scrollIntoView({ block: "start" });
  }
  function plan() {
    body.replaceChildren();
    const calendar = reviewCalendar(cards, w);
    body.append(fine(w("Spaced review · ", "\u95f4\u9694\u590d\u4e60 · ") + cards.length + w(" cards", " \u5f20\u5361\u7247")));
    for (const item of calendar) {
      const row = box("ai-plan-row");
      row.append(element("time", "", item.due), element("span", "", item.label));
      body.append(row);
    }
    const status = fine("");
    status.setAttribute("role", "status");
    const schedule = button(
      w("Add three review tasks", "\u52a0\u5165\u4e09\u9879\u590d\u4e60\u4efb\u52a1"),
      () => {
        if (!current()) return stale();
        try {
          commit(scheduleReview(session.map, calendar, w));
          schedule.disabled = scheduled = true;
          status.textContent = w("Tasks added to the board and timeline.", "\u4efb\u52a1\u5df2\u52a0\u5165\u770b\u677f\u548c\u65f6\u95f4\u7ebf\u3002");
        } catch (error) {
          status.textContent = error.message;
        }
      },
      "primary",
    );
    schedule.id = "scheduleReview";
    schedule.disabled = scheduled;
    body.append(schedule, status);
  }
  activate("plan");
  return group;
}
