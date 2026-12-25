(() => {
  "use strict";

  const limits = Object.freeze({
    role: 120,
    goal: 500,
    facts: 2400,
    assumptions: 1000,
    question: 900,
    answer: 1500,
    source: 5000,
    questions: 100,
  });

  function requireInput(condition) {
    if (!condition) {
      throw Object.assign(new Error("Check the practice fields and their lengths."), { code: "input" });
    }
  }

  function fits(value, limit, optional = false) {
    return (
      typeof value === "string" &&
      value.length <= limit &&
      (optional || value.trim() !== "") &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/u.test(value)
    );
  }

  function validScene(scene) {
    return Boolean(
      scene &&
      ["en", "zh"].includes(scene.language) &&
      fits(scene.role, limits.role) &&
      fits(scene.goal, limits.goal, true) &&
      fits(scene.facts, limits.facts, true) &&
      fits(scene.assumptions, limits.assumptions, true) &&
      (scene.sample === undefined || fits(scene.sample, 64, true)),
    );
  }

  function sceneFrom({ role, goal = "", facts = "", assumptions = "", language, sample } = {}) {
    const scene = { role, goal, facts, assumptions, language };
    if (sample !== undefined) scene.sample = sample;
    requireInput(validScene(scene));
    return Object.freeze(scene);
  }

  // Each question after q0 is both the reaction to one answer and the
  // starting point for its own replies. IDs are local to this practice.
  function indexOf(id) {
    return typeof id === "string" && /^q(0|[1-9]\d*)$/.test(id) ? Number(id.slice(1)) : -1;
  }

  function valid(session) {
    if (session?.version !== 1 || !validScene(session.scene)) return false;
    const { questions, activeId } = session;
    if (
      !Array.isArray(questions) ||
      questions.length > limits.questions ||
      indexOf(activeId) < 0 ||
      indexOf(activeId) >= questions.length
    )
      return false;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (q?.id !== "q" + i || !fits(q.text, limits.question)) return false;
      if (i === 0) {
        if (q.parentId !== null || q.answer !== "") return false;
      } else if (indexOf(q.parentId) < 0 || indexOf(q.parentId) >= i || !fits(q.answer, limits.answer)) {
        return false;
      }
    }
    return true;
  }

  function build(scene, activeId, questions) {
    const session = { version: 1, scene: sceneFrom(scene), activeId, questions };
    requireInput(valid(session));
    // A restored snapshot is ordinary JSON. Keep it isolated from subsequent edits.
    session.questions = Object.freeze(
      questions.map((q) => (Object.isFrozen(q) ? q : Object.freeze({ ...q }))),
    );
    return Object.freeze(session);
  }

  function create(scene, questionText) {
    return build(scene, "q0", [{ id: "q0", parentId: null, answer: "", text: questionText }]);
  }

  function get(session, id) {
    const question = session.questions[indexOf(id)];
    requireInput(question && question.id === id);
    return question;
  }

  function current(session) {
    return get(session, session.activeId);
  }

  function select(session, id) {
    return build(session.scene, id, session.questions);
  }

  function submit(session, questionId, answer, reactionText) {
    const id = "q" + session.questions.length;
    return build(session.scene, id, [
      ...session.questions,
      { id, parentId: questionId, answer, text: reactionText },
    ]);
  }

  function attempts(session, questionId) {
    const parent = get(session, questionId);
    return session.questions.filter((q) => q.parentId === parent.id);
  }

  function history(session, id = session.activeId) {
    requireInput(valid(session) && id !== null);
    const path = [];
    for (let cursor = id; cursor !== null;) {
      const question = get(session, cursor);
      path.push(question);
      cursor = question.parentId;
    }
    return path.reverse();
  }

  globalThis.RehearsalDialogue = Object.freeze({
    limits,
    fits,
    sceneFrom,
    create,
    current,
    get,
    select,
    submit,
    attempts,
    history,
    valid,
  });
})();
