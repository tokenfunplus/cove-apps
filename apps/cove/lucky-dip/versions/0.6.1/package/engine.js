(() => {
  "use strict";

  const option = (label) => ({ label, weight: 1 });

  function preset(id, name, labels) {
    const teams = id === "teams";
    return {
      id,
      name,
      kind: teams ? "teams" : "pick",
      options: labels.map(option),
      unique: !teams,
      groups: 2,
      used: [],
    };
  }

  const presets = [
    preset("lunch", "Lunch", [
      "Ramen",
      "Burrito",
      "Bibimbap",
      "Falafel wrap",
      "Dumplings",
      "Poke bowl",
      "Sushi",
      "Pad thai",
      "Banh mi",
      "Katsu curry",
      "Margherita pizza",
      "Pho",
      "Shakshuka",
      "Fish tacos",
      "Club sandwich",
      "Mapo tofu",
    ]),
    preset("weekend", "Weekend", [
      "Flea market hunt",
      "Bakery crawl",
      "Sunset ferry ride",
      "Library roulette",
      "Roller skating",
      "Matinee for one",
      "Picnic by the water",
      "Pottery workshop",
      "Bike to brunch",
      "Vinyl shopping",
      "Photo walk at dusk",
      "Pancake party",
      "Botanical garden",
      "Museum sketchbook",
      "Karaoke night",
      "Postcard swap",
    ]),
    preset("movies", "Movies", [
      "The Truman Show",
      "Spirited Away",
      "Clueless",
      "The Farewell",
      "Before Sunrise",
      "School of Rock",
      "Moonrise Kingdom",
      "Hot Fuzz",
      "The Princess Bride",
      "Ratatouille",
      "Fantastic Mr. Fox",
      "The Grand Budapest Hotel",
      "Arrival",
      "In the Mood for Love",
      "Knives Out",
      "Little Miss Sunshine",
    ]),
    preset("teams", "Teams", ["Ava", "Kai", "Maya", "Theo", "Amir", "Zoe", "Nina", "Sam", "Ravi", "Leo"]),
    preset("treats", "Treats", [
      "Strawberry mochi",
      "Egg tart",
      "Mango sticky rice",
      "Tiramisu",
      "Churros",
      "Mint chip cone",
      "Lemon bar",
      "Baklava",
      "Matcha roll",
      "Cinnamon bun",
      "Black sesame soup",
      "Peach cobbler",
    ]),
    preset("dates", "Dates", [
      "Trade mixtapes",
      "Pick books for each other",
      "Draw each other in one line",
      "Make pasta from scratch",
      "Take a photo booth strip",
      "Plan a $10 picnic",
      "Find the best fries in town",
      "Visit a night market",
      "Write future postcards",
      "Recreate an old photo",
      "Swap favorite movies",
      "Learn a dance together",
    ]),
    preset("games", "Games", [
      "Charades",
      "Two truths and a lie",
      "Blind contour portraits",
      "Paper plane race",
      "Twenty questions",
      "One-word stories",
      "Name that tune",
      "Speed puzzles",
      "Telephone drawings",
      "Reverse hide-and-seek",
      "Word chain",
      "Thumb wrestling",
    ]),
    preset("breaks", "Breaks", [
      "Make iced tea",
      "Doodle a tiny monster",
      "Look for five green things",
      "Water a plant",
      "Fold a paper boat",
      "Listen to one song",
      "Watch the clouds",
      "Write a haiku",
      "Take a lap outside",
      "Learn a word",
      "Send a thank-you",
      "Find a sunbeam",
    ]),
    preset("prompts", "Prompts", [
      "A diner at the end of time",
      "The last laundromat on Mars",
      "An umbrella that remembers",
      "A letter addressed to the sea",
      "Two ghosts on a day off",
      "A garden on the subway",
      "An arcade beneath the ice",
      "A city built inside a clock",
      "The moon takes the night bus",
      "An atlas of lost socks",
      "A robot learning to blush",
      "The secret life of a vending machine",
    ]),
    preset("chores", "Chores", [
      "Clear one shelf",
      "Unpack a bag",
      "Wipe the mirrors",
      "Match the socks",
      "Sweep the entry",
      "Recycle old mail",
      "Sort one drawer",
      "Wash the mugs",
      "Change pillowcases",
      "Clean the sink",
      "Tidy the cables",
      "Clear the desk",
    ]),
    preset("walks", "Walks", [
      "Find a hand-painted sign",
      "Follow the quietest street",
      "Look for rooftop gardens",
      "Spot a heart-shaped leaf",
      "Visit the oldest tree nearby",
      "Photograph a reflection",
      "Find three blue doors",
      "Hunt for a mosaic",
      "Take a new route to the park",
      "Find a tiny free library",
      "Collect five street sounds",
      "Sketch a shop window",
    ]),
    preset("dinner", "Dinner", [
      "Mushroom risotto",
      "Tomato gnocchi",
      "Miso salmon",
      "Black bean tacos",
      "Paneer tikka",
      "Pesto pasta",
      "Chicken adobo",
      "Veggie hot pot",
      "Kimchi fried rice",
      "Shepherd's pie",
      "Lentil stew",
      "Lemon orzo",
    ]),
  ];

  function validLine(value, limit) {
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      [...value.trim()].length <= limit &&
      !/[\x00-\x1f\x7f\u2028\u2029]/u.test(value)
    );
  }

  function validate(set) {
    if (!validLine(set?.name, 32)) return "Give your set a name of 1 to 32 characters.";
    if (set.kind !== "pick" && set.kind !== "teams") return "Choose a draw type.";
    const teams = set.kind === "teams";
    const noun = teams ? "names" : "options";
    if (!Array.isArray(set.options) || set.options.length < 2 || set.options.length > 48) {
      return "Enter 2 to 48 " + noun + ".";
    }
    const seen = new Set();
    for (const [index, item] of set.options.entries()) {
      const row = (teams ? "Name " : "Option ") + (index + 1);
      if (!validLine(item?.label, 64)) return row + " needs 1 to 64 characters on one line.";
      const key = item.label.trim().normalize().toLowerCase();
      if (seen.has(key)) return row + " is a duplicate. Give it a distinct label.";
      seen.add(key);
      if (!teams && (!Number.isInteger(item.weight) || item.weight < 1 || item.weight > 99)) {
        return row + " needs a whole number weight from 1 to 99.";
      }
    }
    const maximum = Math.min(8, set.options.length);
    if (teams && (!Number.isInteger(set.groups) || set.groups < 2 || set.groups > maximum)) {
      return "Choose 2 to " + maximum + " teams.";
    }
    return "";
  }

  // Keep commas in multiline choices such as movie titles. In a single line,
  // support double-quoted CSV fields as well as common list separators.
  function splitLine(line) {
    let field = "";
    let quoted = false;
    const fields = [];
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && (!field.trim() || quoted)) {
        if (quoted && line[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (!quoted && /[,;\t\u3001\uff0c\uff1b\u060c\u061b]/u.test(char)) {
        fields.push(field.trim());
        field = "";
      } else {
        field += char;
      }
    }
    return quoted ? [line] : [...fields, field.trim()];
  }

  function parse(text) {
    if (typeof text !== "string") return [];
    const marker =
      /^(?:[-*+\u2013\u2014]\s+|[\u2022\u25cf\u25e6\u25aa\u00b7]|[(\uff08]?\p{Nd}{1,2}[)\uff09.\uff0e\u3001](?!\p{Nd})|[A-Za-z]\))\s*(?:\[[ xX]\]\s*)?/u;
    const lines = text
      .split(/[\r\n\u2028\u2029]+/u)
      .map((line) => line.trim().replace(/^>\s?/, ""))
      .filter((line) => line && !line.startsWith("~~~") && !line.startsWith("\x60\x60\x60"));
    const marked = lines.filter((line) => marker.test(line));
    let choices = marked.length >= 2 ? marked : lines;
    if (choices.length > 1 && /[:\uff1a]$/u.test(choices[0])) choices = choices.slice(1);
    if (choices.length === 1) {
      const line = choices[0];
      const numbered = line.split(
        /[,;\uff0c\uff1b]?\s+(?=[(\uff08]?\p{Nd}{1,2}[)\uff09.\uff0e\u3001](?!\p{Nd}))/u,
      );
      choices = numbered.length > 1 && marker.test(line) ? numbered : splitLine(line);
    }
    return choices
      .map((line) =>
        line
          .replace(marker, "")
          .trim()
          .replace(/(\*\*|__)(.+?)\1/gu, "$2")
          .replace(/^(\*|_|\x60)(.+)\1$/u, "$2")
          .trim(),
      )
      .filter(Boolean)
      .map(option);
  }

  function drawTeams(set, previous, random) {
    const names = set.options.map((item) => item.label.trim());
    for (let i = names.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [names[i], names[j]] = [names[j], names[i]];
    }
    const teams = Array.from({ length: set.groups }, () => []);
    names.forEach((name, i) => teams[i % teams.length].push(name));
    const format = () => teams.map((team, i) => "Team " + (i + 1) + ": " + team.join(", ")).join("\n");
    if (previous) {
      // Changing team order or name order alone leaves everyone with the
      // same partners. Swap across teams when a reroll recreates the split.
      const signature = (result) =>
        result
          .split("\n")
          .map((line) =>
            line
              .replace(/^(?:Team \d+: |第 \d+ 组：|チーム\d+：|\d+팀 · )/, "")
              .split(", ")
              .sort()
              .join(", "),
          )
          .sort()
          .join("\n");
      const current = format();
      if (current === previous || (names.length > teams.length && signature(current) === signature(previous))) {
        [teams[0][0], teams[1][0]] = [teams[1][0], teams[0][0]];
      }
    }
    return { result: format(), used: [], reset: false };
  }

  function eligiblePool(set, previousResult = null) {
    const { options, unique } = set;
    const used = new Set(
      unique
        ? (set.used || []).filter((index) => Number.isInteger(index) && index >= 0 && index < options.length)
        : [],
    );
    const reset = used.size === options.length;
    if (reset) {
      previousResult ??= options[[...used].at(-1)].label.trim();
      used.clear();
    }

    // Exclude an immediate reroll before summing the remaining weights.
    const eligible = options.map((_, index) => index).filter((index) => !used.has(index));
    const pool =
      eligible.length === 1
        ? eligible
        : eligible.filter((index) => options[index].label.trim() !== previousResult);
    return { pool, used, reset, total: pool.reduce((sum, index) => sum + options[index].weight, 0) };
  }
  function draw(set, previousResult = null, random = Math.random) {
    const issue = validate(set);
    if (issue) throw new Error(issue);
    if (set.kind === "teams") return drawTeams(set, previousResult, random);
    const { options, unique } = set;
    const { pool, used, reset, total } = eligiblePool(set, previousResult);
    let ticket = random() * total;
    const winner = pool.find((index) => (ticket -= options[index].weight) < 0) ?? pool.at(-1);
    if (unique) used.add(winner);
    return { result: options[winner].label.trim(), used: [...used], reset };
  }

  globalThis.DipEngine = { presets, validate, parse, draw, eligiblePool };
})();
