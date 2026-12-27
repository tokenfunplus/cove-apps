"use strict";

const el = (id) => document.getElementById(id);
const statusLine = el("status");
const ticket = el("ticket");
const { t } = DipLocale;
function localize() {
  el("prev").setAttribute("aria-label", t("Previous result", "上一张", "前の結果", "이전 결과"));
  el("next").setAttribute("aria-label", t("Next result", "下一张", "次の結果", "다음 결과"));
  el("target").textContent = cove.supports?.("ui.openPanelWithDraft")
    ? t("Open in panel", "在侧栏打开", "パネルで開く", "패널에서 열기")
    : t("Open app", "打开应用", "アプリを開く", "앱 열기");
  document.title = t(
    "Lucky Dip · Saved results",
    "Lucky Dip · 已存票根",
    "Lucky Dip・保存済みの結果",
    "Lucky Dip · 저장한 결과",
  );
}

function readRecord(item, index) {
  const saved = DipTicket.read(item?.content);
  if (!saved) return null;
  return { name: saved.name, result: saved.result, date: new Date(saved.drawn), index };
}

function showCards(records) {
  let cursor = 0;
  let revealed = true;
  el("prev").hidden = el("next").hidden = records.length < 2;
  el("card").hidden = false;
  function display() {
    const { name, result, date } = records[cursor];
    el("name").textContent = name;
    el("date").textContent = new Intl.DateTimeFormat(t("en", "zh-CN", "ja", "ko"), {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
    el("date").dateTime = date.toISOString();
    el("counter").textContent = records.length > 1 ? `${cursor + 1} / ${records.length}` : "✦";
    el("flip").textContent = revealed
      ? t("Hide result", "隐藏结果", "結果を隠す", "결과 숨기기")
      : t("Reveal result", "揭晓结果", "結果を見る", "결과 보기");
    el("flip").setAttribute("aria-expanded", String(revealed));
    ticket.textContent = revealed ? result : "✦ ? ✦";
    ticket.className = !revealed
      ? "closed"
      : result.includes("\n")
        ? "teams"
        : Array.from(result).length <= 18
          ? "script"
          : "";
    ticket.scrollTop = 0;
    requestAnimationFrame(() => ticket.classList.add("unfold"));
    statusLine.textContent = "";
  }
  function step(direction) {
    cursor = (cursor + direction + records.length) % records.length;
    display();
  }
  DipLocale.bind((locale) => {
    DipLocale.choose(locale);
    localize();
    display();
  });
  el("prev").onclick = () => step(-1);
  el("next").onclick = () => step(1);
  el("flip").onclick = () => {
    revealed = !revealed;
    display();
  };
  el("open").onclick = async () => {
    if (el("open").disabled) return;
    el("open").disabled = true;
    try {
      const { index } = records[cursor];
      const response = cove.supports?.("ui.openPanelWithDraft")
        ? await cove.ui.openPanelWithDraft(JSON.stringify({ v: 1, index }))
        : await cove.ui.openPanel();
      if (!response?.ok) throw new Error("Panel unavailable");
      statusLine.textContent = "";
    } catch {
      statusLine.textContent = t(
        "Could not open the panel. Your saved result is still here.",
        "无法打开侧栏，票根仍在这里。",
        "パネルを開けませんでした。チケットはここに残っています。",
        "패널을 열지 못했어요. 저장한 티켓은 그대로 있어요.",
      );
    } finally {
      el("open").disabled = false;
    }
  };
  display();
}

async function start() {
  await cove.ready;
  const main = document.querySelector("main");
  let requested = 0;
  new ResizeObserver(() => {
    ticket.tabIndex = ticket.scrollHeight > ticket.clientHeight ? 0 : -1;
    const height = Math.max(120, Math.min(600, Math.ceil(main.getBoundingClientRect().height)));
    if (height !== requested && cove.supports?.("ui.setInlineHeight")) {
      requested = height;
      cove.ui.setInlineHeight(height).catch(() => {});
    }
  }).observe(main);
  function receive({ snapshot }) {
    const openWithDraft = cove.supports?.("ui.openPanelWithDraft");
    el("open").hidden = !openWithDraft && !cove.supports?.("ui.openPanel");
    localize();
    // The snapshot is immutable. Retain the active record across frame resizes.
    if (!el("card").hidden) return;
    const records = Array.isArray(snapshot?.items) ? snapshot.items.map(readRecord).filter(Boolean) : [];
    const dateLine = records.length
      ? (snapshot.items[records[0].index].detail?.split?.("\n").at(-1) ?? "")
      : "";
    DipLocale.choose(
      dateLine.startsWith("抽取于 ")
        ? "zh-CN"
        : dateLine.startsWith("抽選日時：")
          ? "ja"
          : dateLine.startsWith("뽑은 시각 · ")
            ? "ko"
            : "en",
    );
    localize();
    if (records.length) showCards(records);
    else
      statusLine.textContent = t(
        "No readable result. View the saved data in Chat.",
        "无法读取票根，请在聊天中查看已存数据。",
        "結果を読み取れません。チャットで保存内容を確認してください。",
        "결과를 읽지 못했어요. 채팅에서 저장한 내용을 확인하세요.",
      );
  }
  receive(cove.ui.getContext());
  cove.ui.onContextChange?.(receive);
}

start().catch(() => {
  statusLine.textContent = t(
    "Could not load this result. Reopen the card in Cove.",
    "无法载入结果，请在 Cove 中重新打开这张卡片。",
    "読み込めません。Cove でカードを開き直してください。",
    "불러오지 못했어요. Cove에서 카드를 다시 열어 주세요.",
  );
});
