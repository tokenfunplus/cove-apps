(() => {
  "use strict";

  const interval = 45_000;
  const actions = {
    pet_eat: ["eat", "Your pet is having a snack.", "· · ·"],
    pet_rest: ["rest", "Your pet is settling down.", "z z"],
    pet_play: ["play", "Your pet is in the mood to play.", "✦"],
    pet_seek_attention: ["approach", "Your pet comes over for attention.", "♡"],
    pet_comfort_owner: ["approach", "Your pet stays close to you.", "♡"],
    pet_celebrate: ["celebrate", "Your pet does a happy little hop.", "✦"],
    pet_acknowledge: ["idle", "Your pet enjoys the attention.", "♡"],
    pet_idle: ["idle", "Your pet is keeping you company.", ""],
  };
  const events = {
    food: ["The owner offers food.", "pet_eat"],
    play: ["The owner invites the pet to play.", "pet_play"],
    pet: ["The owner gently pets the animal.", "pet_acknowledge"],
    rest: ["The owner invites the pet to settle down.", "pet_rest"],
    idle: ["The owner is nearby. The pet can choose its own behavior.", "pet_idle"],
  };
  const scene = document.querySelector(".scene");
  const caption = document.querySelector(".caption");
  const reaction = document.querySelector(".reaction");
  const model = document.querySelector("#model");
  const modelStatus = document.querySelector("#model-status");
  const speciesButtons = [...document.querySelectorAll("[data-species]:is(button)")];
  const careButtons = [...document.querySelectorAll("[data-event]")];
  let species = "cat";
  let lastAction = "pet_idle";
  let changing = false;
  let closed = false;
  let viewRevision = 0;
  let timer;
  let poseTimer;

  function display(action) {
    const [pose, message, symbol] = actions[action];
    lastAction = action;
    scene.dataset.action = pose;
    caption.textContent = message.replace("Your pet", `Your ${species}`);
    reaction.textContent = symbol;
    clearTimeout(poseTimer);
    poseTimer = setTimeout(() => {
      scene.dataset.action = "idle";
      reaction.textContent = "";
      caption.textContent = actions.pet_idle[1].replace("Your pet", `Your ${species}`);
    }, pose === "rest" ? 12_000 : 4_500);
  }

  function chooseSpecies(value) {
    viewRevision++;
    species = value;
    scene.dataset.species = value;
    for (const button of speciesButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.species === value));
    }
    display("pet_idle");
  }

  function schedule() {
    clearTimeout(timer);
    if (!closed && model.checked && !document.hidden && !changing) {
      timer = setTimeout(() => void interact("idle"), interval);
    }
  }

  async function interact(event) {
    if (closed || changing) return;
    const [situation, fallback] = events[event];
    if (!model.checked) {
      display(fallback);
      return;
    }

    clearTimeout(timer);
    changing = true;
    const requestRevision = viewRevision;
    const context = `You are a virtual ${species}. Recent behavior: ${lastAction}. ${situation}`;
    for (const button of careButtons) button.disabled = true;
    modelStatus.textContent = "PetInst is choosing an action…";
    try {
      const action = await window.cove.ai.selectPetAction(context);
      if (!Object.hasOwn(actions, action)) throw new Error("Invalid pet action.");
      if (closed || !model.checked || requestRevision !== viewRevision) return;
      display(action);
      modelStatus.textContent = "PetInst is active on this Mac.";
    } catch (error) {
      if (closed || !model.checked || requestRevision !== viewRevision) return;
      display(fallback);
      modelStatus.textContent = error instanceof Error ? error.message : "PetInst is unavailable.";
    } finally {
      changing = false;
      for (const button of careButtons) button.disabled = false;
      schedule();
    }
  }

  let savedPreference = false;
  let nextSave = Promise.resolve();
  function persist() {
    if (!savedPreference) return;
    const values = [species, Number(model.checked)];
    nextSave = nextSave.catch(() => {}).then(() => window.cove.sql.execute(
      "INSERT INTO pet_settings (id, species, use_model) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET species=excluded.species, use_model=excluded.use_model",
      values,
    )).catch(() => {
      if (!closed) modelStatus.textContent = "Pet settings could not be saved.";
    });
  }

  for (const button of speciesButtons) {
    button.addEventListener("click", () => {
      chooseSpecies(button.dataset.species);
      persist();
      schedule();
    });
  }
  for (const button of careButtons) {
    button.addEventListener("click", () => void interact(button.dataset.event));
  }
  model.addEventListener("change", () => {
    viewRevision++;
    persist();
    if (model.checked) {
      void interact("idle");
    } else {
      clearTimeout(timer);
      modelStatus.textContent = "Manual care is active.";
      if (changing) void window.cove.ai.cancel().catch(() => {});
    }
  });
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("pagehide", () => {
    closed = true;
    viewRevision++;
    clearTimeout(timer);
    clearTimeout(poseTimer);
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    closed = false;
    schedule();
  });

  async function start() {
    const preferenceRevision = viewRevision;
    try {
      await window.cove.ready;
      const supported = window.cove.supports("ai.selectPetAction");
      await window.cove.sql.migrate([[
        { sql: "CREATE TABLE pet_settings (id INTEGER PRIMARY KEY, species TEXT NOT NULL, use_model INTEGER NOT NULL)" },
      ]]);
      const [saved] = await window.cove.sql.query("SELECT species, use_model FROM pet_settings WHERE id = 1");
      if (closed) return;
      savedPreference = true;
      if (viewRevision === preferenceRevision && (saved?.species === "cat" || saved?.species === "dog")) {
        chooseSpecies(saved.species);
      }
      model.disabled = !supported;
      model.checked = supported && saved?.use_model === 1;
      modelStatus.textContent = supported
        ? "Optional model from Settings → On this Mac."
        : "PetInst requires a compatible Cove build. You can still care for your pet.";
      if (viewRevision !== preferenceRevision && saved?.species !== species) persist();
      if (model.checked && !document.hidden) void interact("idle");
    } catch {
      if (!closed) modelStatus.textContent = "Cove settings are unavailable. Manual care is active.";
    }
  }
  void start();
})();
