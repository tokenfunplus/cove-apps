import { destinations, jump, toggleUnlocks } from './dev-travel.js';
import { language, translated } from './locale.js';

const words = {
  all: ['All', '全部', 'すべて'],
  wild: ['Landforms', '十景', '景勝地'],
  ruins: ['Ruins', '遗迹', '遺跡'],
  valley: ['Pasture', '牧场', '牧場'],
  peaks: ['Highlands', '山地', '高地'],
  sea: ['Sea', '海域', '海域'],
  caves: ['Dungeons', '洞窟', '洞窟'],
  title: ['Go to a place', '前往地点', '場所へ移動'],
  open: ['Jump', '直达', '移動'],
  unlock: ['Unlock all', '一键解锁', '全解放'],
  restore: ['Restore progress', '恢复原进度', '元に戻す'],
  unlockTip: [
    'Unlock all items, mounts and skills. You can restore this save here.',
    '解锁所有道具、坐骑和技能，随时可以在这里恢复原进度。',
    '全アイテム・乗騎・スキルを解放します。ここで元のセーブに戻せます。',
  ],
  restoreTip: [
    'Restoring discards progress since unlocking.',
    '恢复后将舍弃解锁以来的测试进度。',
    '元に戻すと、解放後のテストの進行状況は失われます。',
  ],
  unlocked: [
    'All items, mounts and skills unlocked',
    '已解锁全部道具、坐骑和技能',
    '全アイテム・乗騎・スキルを解放しました',
  ],
  restored: ['Original progress restored', '已恢复解锁前的进度', '元の進行状況に戻しました'],
  unsafe: ['Reach safe ground first.', '请先到安全地点落脚。', '安全な場所に移動してください。'],
  close: ['Close', '关闭', '閉じる'],
  search: [
    'Find a place in English, Chinese or Japanese',
    '搜索地点，支持中文、英文和日文',
    '日本語・英語・中国語で検索',
  ],
  empty: ['No matching places', '没有匹配的地点', '該当する場所がありません'],
  failed: [
    'No safe landing here. Try another place.',
    '这里暂时无法落脚，请换一个地点。',
    '安全な着地点がありません。別の場所を選んでください。',
  ],
  keys: ['Select', '选择', '選択'],
  go: ['Go', '前往', '移動'],
  recent: ['Last stop', '上次前往', '前回'],
  save: ['Uses the current save', '使用当前存档', '現在のセーブを使用'],
};
const word = (key) => words[key][{ en: 0, zh: 1, ja: 2 }[language()]];
const norm = (value) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s._’'-]+/g, '');
const styles = `
:host([hidden]){display:none!important}
:host{color:#fff9e8;font:14px/1.4 system-ui,-apple-system,'PingFang SC',sans-serif;letter-spacing:normal;pointer-events:none;text-align:left;text-shadow:none}
*{box-sizing:border-box}
button,input{font:inherit;color:inherit;border:none;background:none;letter-spacing:normal}
button{cursor:pointer;touch-action:manipulation}
button:focus-visible,input:focus-visible{outline:2px solid #f1ca83;outline-offset:-2px}
#launch{position:absolute;right:var(--edge,20px);top:35%;display:flex;align-items:center;gap:7px;padding:8px 12px;border-radius:22px;background:#0b2533c4;border:1px solid #ffffff50;backdrop-filter:blur(8px);pointer-events:auto;color:#fff9e5;font-size:13px;box-shadow:0 2px 10px #05142124}
#launch:hover,#launch:focus-visible{border-color:#ffdc87;background:#102e39}
b{font:700 10px system-ui;letter-spacing:1.6px;color:#ffdb8e}
kbd{font:500 11px system-ui;color:#d7e7e1;padding:1px 5px;border-radius:5px;box-shadow:0 0 0 1px #e9fff638}
dialog{display:none;pointer-events:auto;color:inherit;background:linear-gradient(135deg,#203e43fa,#102a34fc 72%);border:1px solid #f7e3bd59;border-radius:21px;box-shadow:0 26px 96px #020f18ad;padding:0;width:min(635px,94vw);max-width:none;height:min(590px,88dvh);max-height:none;overflow:hidden;margin:auto;color-scheme:dark}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:#07192373;backdrop-filter:blur(6px)}
header,footer,nav,section{display:flex;align-items:center}
header{padding:20px 24px 15px;gap:14px}
h2{font:600 23px/1.25 Georgia,'Songti SC',serif;letter-spacing:1px;margin:0}
header b{border:1px solid #ebca8261;border-radius:5px;padding:3px 6px}
#unlock{margin-left:auto;white-space:nowrap;font-weight:600;font-size:13px;color:#142e37;background:#f4d79c;border:1px solid #f4d79c;padding:7px 14px;border-radius:9px}
#unlock.restore{background:transparent;color:#f4d79c}
#unlock:hover{color:#142e37;background:#ffe7b9}
#unlock:focus-visible{outline-color:#295565;outline-offset:-4px}
#close{border-radius:50%;background:#ffffff11;height:30px;width:30px;flex-shrink:0;font-size:20px;line-height:1}
#tip{padding:0 24px 12px;margin:0;color:#b8d2cb;font-size:12px}
section{position:relative;margin:0 22px}
svg{position:absolute;left:14px;color:#b8cfca}
input{width:100%;background:#071b24a8;border-radius:10px;padding:12px 14px 12px 43px;font-size:15px;box-shadow:inset 0 0 0 1px #d8ede52b}
input::placeholder{color:#a3bcb8}
nav{padding:12px 22px;gap:5px;overflow-x:auto;scrollbar-width:none;flex-shrink:0}
nav button{white-space:nowrap;padding:6px 12px;border-radius:14px;font-size:13px;color:#c1d9d5}
nav button[aria-pressed=true]{color:#152e34;background:#f4d79c;font-weight:600}
nav button:hover:not([aria-pressed=true]),#close:hover{background:#ffffff20}
#places{padding:0 12px 10px;overflow:auto;overscroll-behavior:contain;scrollbar-color:#b5d1c263 transparent;scrollbar-width:thin;flex:1;touch-action:pan-y}
#places button{display:grid;width:100%;grid-template-columns:105px minmax(0,1fr) auto 22px;align-items:center;border-radius:10px;text-align:left;gap:10px;padding:11px 14px;min-height:49px}
#places button[aria-selected=true],#places button:hover{background:#d1f6e719}
#places span{color:#a2c8c4;font-size:12px}
#places strong{font-size:15px;font-weight:540}
#places small{font-size:12px;color:#b6ccc9;text-align:right}
#places em{opacity:0;font:19px Georgia;color:#f4d79c}
#places button[aria-selected=true] em,#places button:hover em{opacity:1}
#status{margin:auto;color:#efcf94;font-size:14px;text-align:center;padding:12px}
#status:empty{display:none}
footer{border-top:1px solid #d9eee329;padding:14px 24px;gap:9px;color:#b8d2cb;font-size:12px}
footer span{margin-left:auto}
@media(max-width:560px),(max-height:500px){
 #launch{padding:7px 9px;font-size:12px}
 kbd,#launch kbd,footer{display:none}
 dialog{height:94dvh}
 header{padding:10px 13px 7px;gap:8px}
 header b{display:none}
 h2{font-size:18px;letter-spacing:0}
 #unlock{padding:7px 10px;font-size:12px}
 #tip{padding:0 14px 9px}
 section{margin:0 13px}
 input{padding-block:9px;font-size:14px}
 nav{padding:8px 10px}
 nav button{padding:6px 10px}
 #places{padding-inline:6px}
 #places button{grid-template-columns:70px minmax(0,1fr) auto;gap:6px;padding:10px 9px}
 #places button em{display:none}
 #places small{max-width:28vw;font-size:11px}
 #places strong{font-size:14px}
}
`;

export function mountJumpMenu(ctx) {
  // Only actual gameplay jump presses reach here. Do not register F2 or
  // construct the destination list until the player discovers the shortcut.
  let host;
  const taps = [];
  function show() {
    host ??= createPanel(ctx);
    host.hidden = false;
  }
  if (ctx.walker.p.devReturn) show();
  return {
    show,
    reset() {
      taps.length = 0;
    },
    tap(time) {
      while (taps.length && time - taps[0] > 3000) taps.shift();
      taps.push(time);
      if (taps.length < 10) return;
      taps.length = 0;
      if (host && !host.hidden) host.hidden = true;
      else show();
    },
  };
}

function createPanel(ctx) {
  const host = document.createElement('div');
  host.id = 'dev-travel';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${styles}</style>
 <button id="launch" type="button" aria-haspopup="dialog"><b>DEV</b><span></span><kbd>F2</kbd></button>
 <dialog aria-labelledby="title">
  <header><b>DEV</b><h2 id="title"></h2><button id="unlock" aria-describedby="tip"></button><button id="close">×</button></header>
  <p id="tip"></p>
  <section><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
  <input id="query" type="search" aria-controls="places" spellcheck="false" autocomplete="off" autofocus /></section>
  <nav></nav><div id="places" role="listbox"></div><div id="status" role="status"></div><footer></footer>
 </dialog>`;
  document.querySelector('#hud').append(host);
  const $ = (selector) => root.querySelector(selector);
  const dialog = $('dialog'),
    input = $('#query'),
    list = $('#places'),
    status = $('#status');
  const entries = destinations().map((place) => {
    const aliases = ['en', 'zh', 'ja'].flatMap((code) => [
      translated(place.name, code),
      translated(place.area, code),
    ]);
    return { ...place, match: norm([place.key, ...aliases].join(' ')) };
  });
  let group = 'all',
    last = '',
    filtered = [],
    cursor = 0;
  const label = () => {
    $('#launch span').textContent = word('open');
  };
  label();
  document.querySelector('#language').addEventListener('change', label);
  function choose(i) {
    const place = filtered[i];
    if (!place) return;
    if (!jump(ctx, place)) {
      status.textContent = word('failed');
      return;
    }
    last = place.key;
    close(true);
  }
  function highlight(index, scroll = true) {
    if (!filtered.length) return;
    list.children[cursor]?.setAttribute('aria-selected', 'false');
    cursor = (index + filtered.length) % filtered.length;
    const active = list.children[cursor];
    if (scroll || filtered.length === 1) ctx.preview(filtered[cursor].point(ctx.height, ctx.objects));
    active.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', active.id);
    if (scroll) active.scrollIntoView({ block: 'nearest' });
  }
  function render() {
    ctx.preview(null);
    const search = norm(input.value);
    filtered = entries.filter((e) => (group === 'all' || group === e.group) && e.match.includes(search));
    list.replaceChildren();
    status.textContent = filtered.length ? '' : word('empty');
    input.removeAttribute('aria-activedescendant');
    for (const [i, e] of filtered.entries()) {
      const button = document.createElement('button');
      button.id = 'dest-' + e.key;
      button.setAttribute('role', 'option');
      button.tabIndex = -1;
      button.innerHTML = '<span></span><strong></strong><small></small><em>↗</em>';
      button.children[0].textContent = word(e.group);
      button.children[1].textContent = translated(e.name);
      button.children[2].textContent = e.area
        ? translated(e.area)
        : translated(e.name, language() === 'en' ? 'zh' : 'en');
      button.onpointerenter = () => ctx.preview(e.point(ctx.height, ctx.objects));
      button.onclick = () => choose(i);
      list.append(button);
    }
    list.scrollTop = 0;
    highlight(0, false);
    for (const button of $('nav').children)
      button.setAttribute('aria-pressed', String(button.dataset.group === group));
  }
  function open() {
    if (!ctx.pause()) return;
    group = 'all';
    input.value = '';
    $('#title').textContent = word('title');
    const active = !!ctx.walker.p.devReturn;
    $('#unlock').textContent = word(active ? 'restore' : 'unlock');
    $('#unlock').classList.toggle('restore', active);
    $('#tip').textContent = word(active ? 'restoreTip' : 'unlockTip');
    $('#close').setAttribute('aria-label', word('close'));
    input.placeholder = word('search');
    input.setAttribute('aria-label', word('search'));
    $('footer').innerHTML =
      '<kbd>↑ ↓</kbd>' +
      word('keys') +
      '　<kbd>Enter</kbd>' +
      word('go') +
      '　<kbd>Esc</kbd>' +
      word('close') +
      '<span>' +
      word('save') +
      '</span>';
    const nav = $('nav');
    nav.replaceChildren();
    for (const type of ['all', 'wild', 'ruins', 'valley', 'peaks', 'sea', 'caves']) {
      const button = document.createElement('button');
      button.textContent = word(type);
      button.dataset.group = type;
      button.onclick = () => {
        group = type;
        input.value = '';
        render();
        input.focus({ preventScroll: true });
      };
      nav.append(button);
    }
    render();
    dialog.showModal();
    input.focus({ preventScroll: true });
    if (last)
      highlight(
        Math.max(
          0,
          filtered.findIndex((e) => e.key === last),
        ),
      );
  }
  function close(jumped = false) {
    dialog.close();
    ctx.resume(jumped);
  }
  $('#launch').onclick = open;
  $('#unlock').onclick = () => {
    if (!toggleUnlocks(ctx)) {
      status.textContent = word('unsafe');
      return;
    }
    close(true);
    ctx.say(word(ctx.walker.p.devReturn ? 'unlocked' : 'restored'));
  };
  $('#close').onclick = () => close();
  input.oninput = () => {
    group = 'all';
    render();
  };
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  };
  addEventListener(
    'keydown',
    (e) => {
      if (host.hidden) return;
      if (e.code === 'F2' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) dialog.open ? close() : open();
        return;
      }
      if (!dialog.open) return;
      e.stopImmediatePropagation();
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        highlight(cursor + (e.key === 'ArrowDown' ? 1 : -1));
        return;
      }
      if (e.key === 'Enter' && root.activeElement === input) {
        e.preventDefault();
        if (!e.repeat) choose(cursor);
      }
    },
    true,
  );
  addEventListener(
    'keyup',
    (e) => {
      if (dialog.open) e.stopImmediatePropagation();
    },
    true,
  );
  return host;
}
