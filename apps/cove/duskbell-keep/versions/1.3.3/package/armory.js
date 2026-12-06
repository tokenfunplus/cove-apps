import { DEFENSES, ENCHANTMENTS, UPGRADES, defenseCount, defenseRank, defenseUpgradeCost, upgradeCost } from "./engine.js";
import { stockPortrait } from "./art.js";

const el = id => document.getElementById(id);
const rankNumbers = ["I", "II", "III"];
const stockOrder = ["archer", "infantry", "cavalry", "mage", "priest", "catapult", "barricade"];
const statistics = {
  barricade: "statHealth", catapult: "statSiege", infantry: "statSteel", cavalry: "statCharge",
  mage: "statArcane", priest: "statHeal",
};

function make(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function portrait(className) {
  const canvas = make("canvas", className);
  canvas.width = 64;
  canvas.height = 48;
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function paint(canvas, kind, rank = 1) {
  if (canvas.dataset.rank === String(rank)) return;
  canvas.dataset.rank = rank;
  stockPortrait(canvas, kind, rank);
}

function stockCard(kind, section, act) {
  const article = make("article", "shop-card");
  article.dataset.stock = kind;
  const preview = make("div", "stock-preview");
  const current = portrait("stock-portrait");
  const future = make("div", "stock-future");
  const nextLabel = make("span", "stock-next-label");
  const next = portrait("stock-next");
  future.append(next, nextLabel);
  preview.append(current, future);
  const body = make("div", "stock-body");
  const header = make("div", "stock-heading");
  const name = make("h3", "stock-name"), state = make("span", "stock-state");
  header.append(name, state);
  const detail = make("p", "stock-description"), stats = make("p", "stock-stats");
  body.append(header, detail, stats);
  const actions = make("div", "stock-actions");
  const buy = make("keep-control", "stock-buy");
  const rank = make("keep-control", "stock-upgrade");
  buy.addEventListener("click", () => act(kind, section));
  rank.addEventListener("click", () => act(kind, "rank"));
  actions.append(buy, rank);
  article.append(preview, body, actions);
  el("shop-" + section).append(article);
  return { article, current, future, next, nextLabel, name, state, detail, stats, buy, rank };
}

export function createArmory(onPurchase) {
  const tabs = [...document.querySelectorAll("[data-shop-tab]")];
  let tab = "garrison", run, t;
  let notice = null;

  const onAction = (kind, action) => {
    if (!onPurchase(kind, action)) return;
    const key = action === "enchant" ? "enchantNotice" : action === "garrison" ? "recruited" : "upgraded";
    notice = { key, kind };
    update();
  };
  const garrison = stockOrder.map(kind => [kind, DEFENSES[kind], stockCard(kind, "garrison", onAction)]);
  const enchantments = ["plain", ...Object.keys(ENCHANTMENTS)].map(kind => [kind, stockCard(kind, "enchant", onAction)]);
  const gear = UPGRADES.map(kind => [kind, stockCard(kind, "gear", onAction)]);

  function select(name) {
    tab = name;
    for (const control of tabs) {
      const active = control.dataset.shopTab === tab;
      control.setAttribute("aria-pressed", String(active));
      el("shop-" + control.dataset.shopTab).hidden = !active;
    }
  }

  for (const control of tabs) control.addEventListener("click", () => {
    notice = null;
    select(control.dataset.shopTab);
    update();
  });

  function common(kind, card, rank = 1) {
    card.name.textContent = t(kind + "Name");
    card.detail.textContent = t(kind + "Detail");
    paint(card.current, kind, rank);
    card.buy.setAttribute("aria-label", card.name.textContent + " · " + card.buy.textContent);
    card.rank.setAttribute("aria-label", card.name.textContent + " · " + card.rank.textContent);
  }

  function update() {
    if (!run) return;
    const open = run.phase === "camp";
    for (const [kind, spec, card] of garrison) {
      const count = defenseCount(run, kind), level = defenseRank(run, kind), nextCost = defenseUpgradeCost(run, kind);
      const maxed = !!spec.upgrades && nextCost === undefined;
      const capacity = t("slots", {n:count, max:spec.limit});
      card.state.textContent = spec.upgrades ? t("rankLabel", {rank:rankNumbers[level-1]}) + " · " + capacity : capacity;
      const stats = spec.ranks?.[level - 1];
      card.stats.hidden = !stats;
      if (stats) card.stats.textContent = t(statistics[kind], kind === "cavalry" ? { ...stats, damage:stats.charge } : stats);
      card.buy.textContent = count === spec.limit ? capacity : t("recruit") + " · " + t("cost", {n:spec.cost});
      card.buy.disabled = !open || count >= spec.limit || run.coins < spec.cost;
      card.rank.hidden = !spec.upgrades;
      card.rank.textContent = maxed ? t("fullRank") : t("raiseRank") + (nextCost === undefined ? "" : " · " + t("cost", {n:nextCost}));
      card.rank.disabled = !open || count === 0 || maxed || run.coins < nextCost;
      card.future.hidden = nextCost === undefined;
      card.nextLabel.textContent = t("nextRank");
      if (!card.future.hidden) paint(card.next, kind, level + 1);
      common(kind, card, level);
    }
    for (const [kind, card] of enchantments) {
      const owned = kind === "plain" || run.enchantments.includes(kind), equipped = run.enchantment === kind;
      const cost = owned ? 0 : ENCHANTMENTS[kind].cost;
      card.article.classList.toggle("equipped", equipped);
      card.state.hidden = !equipped;
      card.state.textContent = t("inUse");
      card.buy.textContent = equipped ? t("inUse") : owned ? t("equip") : t("forgeEnchant") + " · " + t("cost",{n:cost});
      card.buy.disabled = !open || equipped || run.coins < cost;
      card.future.hidden = card.rank.hidden = card.stats.hidden = true;
      common(kind, card);
    }
    for (const [kind, card] of gear) {
      const level = run.levels[kind], cost = upgradeCost(run,kind), full = level === 5;
      card.state.textContent = t("rankLabel", {rank:level});
      card.buy.textContent = full ? t("maxed") : t("raiseRank") + " · " + t("cost",{n:cost});
      card.buy.disabled = !open || full || run.coins < cost;
      card.future.hidden = card.rank.hidden = card.stats.hidden = true;
      common(kind, card);
    }
    el("shop-status").textContent = notice ? t(notice.key, {item:t(notice.kind+"Name")}) : "";
  }

  select(tab);
  return {
    render(state, translate, format) {
      run = state;
      t = translate;
      el("armory-coins").textContent = format(run.coins);
      update();
    },
    clearNotice() { notice = null; },
  };
}
