import { ticketFrom } from './snapshot.js';
import { bootLanguage, isChinese, tr } from './i18n.js';

bootLanguage();
const $ = (id) => document.getElementById(id);
const sdk = window.cove;
let tickets = [],
  current = 0,
  twelveHour = false;

function showPanelButton() {
  const transfer = tickets.length && sdk.supports?.('ui.openPanelWithDraft');
  $('resume').hidden = !(transfer || sdk.supports?.('ui.openPanel'));
  $('resume').textContent = transfer ? 'Check latest ↗' : 'Open App ↗';
  $('resume').title = transfer
    ? 'Compare this saved ticket with its latest edition'
    : 'Open Rendezvous beside Chat. Find this ticket in History.';
}

function flip(element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate(
    [
      { transform: 'perspective(500px) rotateX(-42deg)', opacity: 0.55 },
      { transform: 'perspective(500px) rotateX(2deg)', offset: 0.84 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 190, easing: 'ease-out' },
  );
}

function clock(value) {
  if (!twelveHour || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return value;
  const hour = Number(value.slice(0, 2));
  const shortened = (hour % 12 || 12) + value.slice(2);
  return isChinese() ? (hour < 12 ? '上午 ' : '下午 ') + shortened : shortened + (hour < 12 ? ' AM' : ' PM');
}

function render() {
  const { version, fields: f } = tickets[current];
  const cancelled = f.status === 'cancelled';
  $('paper').hidden = false;
  const art = ['express', 'live', 'social', 'standard'].indexOf(f.template);
  document.querySelector('.print').style.backgroundPosition =
    (art > 0 && art % 2 ? '100%' : '0%') + ' ' + (art > 1 ? '100%' : '0%');
  $('pager').hidden = tickets.length === 1;
  $('position').textContent = current + 1 + ' / ' + tickets.length;
  $('prev').disabled = !current;
  $('next').disabled = current === tickets.length - 1;
  $('version').textContent = 'Saved v' + version;
  $('cancelled').hidden = !cancelled;
  $('title').textContent = f.title || tr('Rendezvous');
  $('date').textContent = f.date || '';
  $('meet').textContent = !cancelled && f.meet ? clock(f.meet) : '';
  $('meetLabel').hidden = cancelled || !f.meet;
  $('zone').textContent = cancelled ? '' : f.zone || '';
  $('place').textContent = f.place || '';
  $('start').textContent = !cancelled && f.start ? tr('Starts at ', '开始 ') + clock(f.start) : '';
  $('bring').textContent = !cancelled && f.bring ? tr('Bring ', '携带 ') + f.bring : '';
  $('notes').textContent = f.notes || '';
  $('clock').hidden = cancelled || (!f.meet && !f.start);
  $('clock').textContent = twelveHour ? 'Use 24h' : 'Use 12h';
  $('status').textContent = '';
}

$('prev').onclick = () => {
  if (current > 0) {
    current--;
    render();
    flip($('paper'));
  }
};
$('next').onclick = () => {
  if (current + 1 < tickets.length) {
    current++;
    render();
    flip($('paper'));
  }
};
$('clock').onclick = () => {
  twelveHour = !twelveHour;
  render();
  flip($('meet'));
};
$('resume').onclick = async () => {
  $('resume').disabled = true;
  try {
    const selected = tickets[current];
    const transfer = selected && sdk.supports?.('ui.openPanelWithDraft');
    const response = transfer
      ? await sdk.ui.openPanelWithDraft(JSON.stringify({ id: selected.id, version: selected.version }))
      : await sdk.ui.openPanel();
    if (!response.ok) throw new Error();
    $('status').textContent = selected && !transfer ? 'Find this ticket in History in the app panel.' : '';
  } catch {
    $('status').textContent = 'Could not open Rendezvous. Your saved ticket is unchanged.';
  } finally {
    $('resume').disabled = false;
  }
};

async function open() {
  await sdk.ready;
  const snapshot = sdk.ui.getContext().snapshot;
  tickets = Array.isArray(snapshot?.items) ? snapshot.items.map(ticketFrom).filter(Boolean) : [];
  if (tickets.length) render();
  else $('status').textContent = 'No saved ticket in this selection. Choose a ticket under Review App context.';
  showPanelButton();
  if (sdk.supports?.('ui.setInlineHeight')) {
    let last = 0;
    new ResizeObserver(([entry]) => {
      const height = Math.min(600, Math.max(120, Math.ceil(entry.contentRect.height)));
      if (height !== last) {
        last = height;
        sdk.ui.setInlineHeight(height).catch(() => {});
      }
    }).observe(document.body);
  }
}
open().catch(() => {
  $('status').textContent = 'Open this saved ticket in Cove Chat.';
});
