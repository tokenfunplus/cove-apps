import { bootLanguage, tr, isChinese, setLanguage } from './i18n.js';
import { bindTuner, initMusic, musicPanel, refreshMusic, toggleMusic } from './music.js';
import { quickTicket } from './quick-ticket.js';
import { reminderOptions, suggestedReminder, calendarEvent, saveCalendar, revisionWarning } from './calendar.js';
import { parseNotices, validateEvent } from './notices.js';
import { createStore, ticketCard, ticketText } from './store.js';
import { cleanNotice, privateFields } from './privacy.js';
import { paintTicket, ticketThumbnail } from './ticket.js';
import { extractionPrompt, reviewExtraction } from './assist.js';
import { joinScanLines, suggestedArtwork } from './scan.js';
import { registerScanAction } from './scan-action.js';
import { handoffTickets, snapshotText } from './snapshot.js';
import { icon, setupMachine, setSound, sound, row, motion } from './mechanics.js';

bootLanguage();
const $ = (id) => document.getElementById(id);
const sdk = window.cove;
// The return action belongs only to the panel that accepted this scan.
// Reopening a saved or parked draft must never target a different Chat.
const scanSession = crypto.randomUUID();
const canReturn = () => state.scanSession === scanSession && supports('ui.reviewContext');
const supports = (method) => !!sdk?.supports?.(method);
const canPasteImage = () => supports('images.extractPastedText');
const dialog = $('drawer');
const page = $('view');
const fields = {
  title: '',
  date: '',
  meet: '',
  place: '',
  start: '',
  bring: '',
  notes: '',
  zone: '',
  status: 'scheduled',
  template: 'express',
};
const labels = {
  title: 'Event',
  date: 'Date',
  meet: 'Meet at',
  place: 'Meeting point',
  start: 'Starts at',
  bring: 'Bring',
  zone: 'Time zone',
  notes: 'Public note',
  status: 'Status',
  template: 'Artwork',
};
const limits = {
  title: 100,
  date: 10,
  meet: 5,
  place: 220,
  start: 5,
  bring: 200,
  notes: 600,
  zone: 60,
  status: 10,
  template: 10,
};

const empty = () => ({
  fields: { ...fields },
  notices: [],
  proposals: [],
  warnings: [],
  version: 0,
  previous: {},
  issued: false,
});
function sample() {
  const today = new Date();
  const year = Math.max(2027, today.getFullYear() + Number(today >= new Date(today.getFullYear(), 5, 14)));
  const examples = [
    tr('Summer Live, Jun 14 ' + year + ', meet at East Gate at 18:40. Showtime 19:30. Bring Student ID.',
      '夏夜音乐会，' + year + '年6月14日 18:40 东门集合，19:30 开演。记得带学生证。'),
    tr('Meet 20 min later at North Gate.', '集合推迟20分钟，改在北门集合。'),
  ];
  const base = {
    ...fields,
    title: tr('Summer Live', '夏夜音乐会'),
    date: year + '-06-14',
    meet: '18:40',
    place: tr('East Gate', '东门'),
    start: '19:30',
    bring: tr('Student ID', '学生证'),
  };
  return {
    ...empty(),
    ...parseNotices(examples[1], base),
    notices: [...examples],
    previous: base,
    example: true,
  };
}
function saved(record) {
  return { ...empty(), ...structuredClone(record), issued: true };
}
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  );
const pictograms = {
  copy: 'copy',
  save: 'save',
  chat: 'send',
  ocr: 'scan',
  fastScan: 'scan',
  ai: 'spark',
  edit: 'edit',
  apply: 'check',
  parse: 'arrow',
  resolve: 'check',
  blank: 'edit',
  fresh: 'plus',
  add: 'plus',
  issue: 'ticket',
  new: 'plus',
  history: 'history',
  load: 'ticket',
};
const button = (action, title, klass = '', data = '') =>
  '<button type="button" class="action ' +
  klass +
  '" data-act="' +
  action +
  '" ' +
  data +
  '>' +
  (pictograms[action] ? icon(pictograms[action]) : '') +
  '<span>' +
  esc(title) +
  '</span></button>';
const check = (id, title, on) =>
  '<label class="check"><input type="checkbox" id="' +
  id +
  '" ' +
  (on ? 'checked' : '') +
  '>' +
  esc(title) +
  '</label>';
const copy = (value) => structuredClone(value);
let store,
  prefs = {},
  state = sample(),
  screen = '',
  edit,
  working,
  history,
  opened,
  versionList,
  latest,
  draftTimer,
  parked = [],
  freshEditor = false,
  editorOriginal,
  messageNumber = 0;
let printing = false,
  toastTimer,
  canvasRun = 0,
  writes = Promise.resolve(),
  prior = [];
const readOnly = () => {
  const c = sdk?.ui.getContext();
  return !!(c?.readOnly || (c?.phone && (!c.connected || !c.phoneCanEdit)));
};
function toast(text) {
  clearTimeout(toastTimer);
  if (dialog.open) {
    let m = $('feedback');
    if (!m) {
      m = document.createElement('p');
      m.id = 'feedback';
      m.className = 'alert';
      m.role = 'alert';
      page.append(m);
    }
    m.textContent = text;
    m.scrollIntoView({ block: 'nearest' });
    return;
  }
  $('message').textContent = text;
  $('message').hidden = false;
  toastTimer = setTimeout(() => ($('message').hidden = true), 4100);
}
function report(error) {
  toast(
    error.code ? error.message : 'Could not complete this action. Check your Cove permissions or reopen the app.',
  );
}
const attempt =
  (fn) =>
  (...args) =>
    Promise.resolve()
      .then(() => fn(...args))
      .catch(report);
function persist(now = false) {
  clearTimeout(draftTimer);
  if (!store || readOnly()) return;
  const save = () => {
    draftTimer = undefined;
    const data = copy(state);
    if (working) {
      data.recovery = copy(working);
      data.recoveryNew = freshEditor;
    }
    // An offline page may close before a queued Web Lock or microtask runs.
    writes = (sdk ? writes.then(() => store.saveDraft(data)) : store.saveDraft(data)).catch(report);
  };
  if (now) save();
  else draftTimer = setTimeout(save, 160);
}
function preferences() {
  document.documentElement.classList.toggle('still', !!prefs.still);
  setSound(prefs.sound !== false);
  if (store && !readOnly()) store.savePrefs(prefs).catch(report);
}
async function dismiss() {
  if (screen === 'editor' && working && !matches(working.fields, editorOriginal)) {
    const currentEdit = edit;
    await park({
      ...empty(),
      id: working.id,
      recovery: { ...copy(working), raw: '', rawUpdate: false },
      standaloneEdit: true,
    });
    if (currentEdit !== edit) return;
    close();
    toast('Unfinished edits saved in History.');
    return;
  }
  close();
}
function close() {
  if (screen === 'notice' && $('raw')) saveNotice(true);
  if (screen === 'editor') {
    working = null;
    persist(true);
    paint(state);
  }
  if (dialog.open && motion()) sound('latch');
  dialog.close();
  screen = '';
  edit = null;
  refreshCalendar();
}
function show(mode, title, body, buttons = '', focus = '') {
  $('message').hidden = true;
  const moving = mode !== screen;
  screen = mode;
  refreshCalendar();
  messageNumber++;
  dialog.dataset.mode = mode;
  page.onclick = null;
  $('stationLabel').textContent =
    {
      history: 'Ticket archive',
      versions: 'Ticket archive',
      notice: 'Message intake',
      editor: 'Manual controls',
      review: 'Check before printing',
      share: 'Dispatch',
      settings: 'System',
      demo: 'Practice run',
      zoom: 'Print studio',
      new: 'Ticket desk',
    }[mode] || 'Rendezvous';
  if (moving && motion() && navigator.userActivation?.isActive) {
    sound('drawer');
    page.animate(
      [
        { transform: 'translateY(-14px)', opacity: 0.3 },
        { transform: 'translateY(2px)', opacity: 1, offset: 0.8 },
        { transform: 'translateY(0)' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
  }
  $('heading').textContent = title;
  page.innerHTML = body;
  $('actions').innerHTML = buttons;
  if (!dialog.open) dialog.showModal();
  page.scrollTop = 0;
  if (!focus) $('heading').focus({ preventScroll: true });
  if (focus && navigator.userActivation?.isActive !== false) $(focus)?.focus({ preventScroll: true });
  if (focus && mode === 'editor') $(focus)?.closest('label,.timeControl')?.scrollIntoView({ block: 'nearest' });
}
function pending(data) {
  return data.proposals.filter((p) => p.pending);
}
function changed(data) {
  if (!data.previous || !Object.keys(data.previous).length) return [];
  return Object.keys(fields).filter((k) => k !== 'template' && data.previous[k] !== data.fields[k]);
}
function baseline(source) {
  if (source.issued) return copy(source.fields);
  if (Object.keys(source.previous || {}).length) return copy(source.previous);
  return source.fields.title ? copy(source.fields) : {};
}
function needsReview(data) {
  return data.requiresReview || pending(data).length > 0 || data.warnings.length > 0;
}
function errors(f) {
  const list = validateEvent(f);
  const sensitive = privateFields(f);
  if (sensitive.length)
    list.unshift(
      'Remove private details from ' + sensitive.map((k) => labels[k]).join(', ') + ' before printing.',
    );
  if (f.status === 'cancelled' && !f.title.trim()) list.push('Name the cancelled event.');
  for (const k of Object.keys(limits)) {
    if ((f[k] || '').length > limits[k])
      list.push(labels[k] + ' is too long. Use up to ' + limits[k] + ' characters.');
  }
  return list;
}
function printable(data) {
  const fields = { ...data.fields };
  for (const k of privateFields(fields)) fields[k] = '';
  return { ...data, fields };
}
function preview(data) {
  return { ...printable(data), version: data.issued ? data.version : data.version + 1 };
}
async function paint(data) {
  const id = ++canvasRun;
  const canvas = document.createElement('canvas');
  try {
    await paintTicket(canvas, preview(data), { preview: !data.issued, width: 900 });
    if (id !== canvasRun) return;
    canvas.id = 'ticket';
    $('ticket').replaceWith(canvas);
    $('proof').style.aspectRatio = canvas.width + '/' + canvas.height;
    $('proof').setAttribute('aria-label', 'View ticket. ' + ticketText(printable(data)));
  } catch {
    if (id === canvasRun) toast('The print preview could not load. Reopen the app to try again.');
  }
}
// The host displays the action. Publishing a snapshot never writes to Calendar.
let calendarRequest = 0;
let lastCalendar = '';
function publishCalendar(content) {
  if (lastCalendar === content) return;
  lastCalendar = content;
  sdk.ui.calendarTicket(content).catch(() => {
    if (lastCalendar === content) lastCalendar = undefined;
  });
}
function refreshCalendar() {
  if (!supports('ui.calendarTicket')) return;
  const token = ++calendarRequest;
  const archive = screen === 'versions';
  const record = archive ? opened : state;
  if (
    !record?.id || (!archive && !record.issued) || record.example || record.fields.status === 'cancelled' ||
    (screen && screen !== 'share' && !archive) || privateFields(record.fields).length
  ) return publishCalendar('');
  const content = snapshotText({ ...record, fields: { ...record.fields, notes: '' } });
  if (lastCalendar !== content) publishCalendar('');
  store.versions(record.id).then(([latest]) => {
    if (calendarRequest !== token || record !== (archive ? opened : state)) return;
    publishCalendar(latest?.version === record.version && matches(latest.fields, record.fields) ? content : '');
  }).catch(() => {
    if (calendarRequest === token) publishCalendar('');
  });
}
function panel(data, animate = true, replay = false) {
  refreshCalendar();
  const f = printable(data).fields,
    before = printable({ fields: data.previous || {} }).fields,
    queued = pending(data).length;
  const issues = errors(f).length,
    changes = changed(data).length;
  $('machine').classList.toggle('issued', !!data.issued);
  $('machine').classList.toggle('sample', !!data.example);
  $('update').hidden = !!data.example || !f.title;
  $('update').disabled = readOnly() || printing;
  $('machine').classList.toggle('hasUpdate', !$('update').hidden);
  $('status').className = issues || needsReview(data) ? 'danger' : data.issued ? 'success' : '';
  $('status').querySelector('b').textContent = data.example
    ? 'Example'
    : data.issued
      ? 'Issued · V' + data.version
      : queued
        ? queued + ' pending'
        : issues
          ? 'Check details'
          : needsReview(data)
            ? 'Review'
            : changes
              ? changes + (changes === 1 ? ' change' : ' changes')
              : 'Preview';
  const quote = cleanNotice(data.notices.at(-1) || '').text;
  $('notice').firstElementChild.translate = false;
  $('notice').firstElementChild.textContent = data.issued
    ? f.title + ' · ' + f.date
    : quote
      ? '“' + quote.slice(0, 120) + (quote.length > 120 ? '…' : '') + '”'
      : f.title || tr('Add a notice or enter details', '粘贴通知或手动填写');
  if (data.issued && data.fields.status === 'cancelled')
    $('notice').firstElementChild.textContent = tr('Cancelled · ', '已取消 · ') + f.title;
  $('notice').title = quote ? 'Review notices and changes' : 'Edit details';
  const a = row($('timeRow'), before.meet, f.meet || '--:--', animate, replay);
  const b = row($('placeRow'), before.place, f.place || tr('Meeting point', '集合地点'), animate, replay);
  if (motion() && animate && (a || b) && navigator.userActivation?.hasBeenActive !== false) sound('flap');
  const action = data.example
    ? 'Print example'
    : data.issued
      ? 'Share ticket'
      : needsReview(data)
        ? 'Review changes'
        : issues
          ? 'Edit details'
          : f.status === 'cancelled'
            ? 'Confirm cancellation'
            : 'Issue ticket';
  $('issue').firstElementChild.innerHTML = icon(data.issued ? 'share' : 'ticket') + action;
  $('issue').classList.toggle('long', action.length >= 13);
  $('undo').title = prior.length
    ? 'Undo last edit'
    : data.example
      ? 'Enter details manually'
      : 'Start a new ticket';
  $('undo').setAttribute('aria-label', $('undo').title);
  $('undo').firstElementChild.innerHTML = icon(prior.length ? 'undo' : data.example ? 'edit' : 'plus');
  $('issue').disabled = printing || (!data.issued && readOnly());
  for (const k of ['add', 'edit', 'new', 'undo']) $(k).disabled = readOnly() || printing;
  shortcuts(data);
  paint(data);
}
function push(next, remember = true) {
  if (remember) {
    prior.push(state);
    if (prior.length > 12) prior.shift();
  } else prior = [];
  state = next;
  working = null;
  if (dialog.open) {
    screen = '';
    close();
  }
  panel(state, !needsReview(state));
  persist(true);
}
function saveNotice(now = false) {
  state.raw = $('raw').value;
  state.rawUpdate = $('append')?.checked === true;
  persist(now);
}
function hasWork(d) {
  return !!(
    d.raw?.trim() ||
    d.recovery ||
    (!d.example && !d.issued && (d.notices.length || Object.keys(fields).some((k) => d.fields[k] !== fields[k])))
  );
}
async function park(data) {
  if (readOnly() || !hasWork(data)) return false;
  await writes;
  await store.parkDraft(copy(data));
  return true;
}
async function switchTo(next, consumeNotice = false) {
  const outgoing = consumeNotice ? { ...state, raw: '', rawUpdate: false } : state;
  const kept = await park(outgoing);
  push(next, false);
  if (kept) toast('Previous draft saved in History.');
}
async function replaceInput() {
  if (!state.raw?.trim()) return;
  const backup = state.rawUpdate ? copy(state) : { ...empty(), raw: state.raw };
  await park(backup);
  state.raw = '';
  state.rawUpdate = false;
  persist(true);
}
async function startNotice(update = false, text = '') {
  if (readOnly()) return toast('Open an editable copy to add a notice.');
  if (state.raw?.trim() && !text && update === !!state.rawUpdate) return rawEditor(state.raw, update);
  await replaceInput();
  rawEditor(text, update);
  if (text) saveNotice(true);
}
function rawEditor(text = state.raw || '', update = state.rawUpdate === true) {
  const existing = state.fields.title && !state.example;
  show(
    'notice',
    update ? 'Update ticket' : 'Paste notice',
    (existing
      ? '<div class="modeSwitch">' + check('append', 'Update ' + state.fields.title, update) + '</div>'
      : '') +
      '<div class="intake"><div class="rail"></div><label class="slip"><span class="paperLabel">Incoming message <small id="counter"></small></span>' +
      '<textarea id="raw" rows="6" maxlength="12000" spellcheck="false" placeholder="Paste an invitation or a group chat here…&#10;&#10;Friday concert, Jun 14. Meet at the lobby at 18:40. Starts at 19:30.">' +
      esc(text) +
      '</textarea></label></div>' +
      '<p id="noticeHelp" class="hint"></p><div class="tools">' +
      (supports('images.extractText') ? button('ocr', 'Scan image or PDF') : '') +
      (supports('ai.generateLocal') ? button('ai', 'Use local AI') : '') +
      '</div>' + help(false),
    button('manual', 'Enter manually') + button('parse', 'Review ticket', 'primary'),
    'raw',
  );
  const explain = () => {
    $('heading').textContent = $('append')?.checked ? 'Update ticket' : 'Paste notice';
    $('noticeHelp').textContent =
      ($('append')?.checked ? 'Changes will be compared with this ticket. ' : 'A new ticket starts here. ') +
      (canPasteImage() ? 'Paste a screenshot or messages in order. Relative dates use today.' :
        'Paste messages in order. Relative dates use today.');
  };
  const count = () => {
    $('counter').textContent = $('raw').value.length + ' / 12,000';
  };
  count();
  explain();
  $('raw').oninput = () => {
    $('feedback')?.remove();
    count();
    saveNotice();
  };
  if ($('append'))
    $('append').onchange = () => {
      explain();
      saveNotice(true);
      sound('flap');
    };
}
function forInput() {
  return $('append')?.checked ? { ...copy(state), raw: '', rawUpdate: false } : empty();
}
function wrongEvent() {
  $('append').checked = false;
  $('append').onchange();
  toast('This looks like another event. Switched to a new ticket. Review it again to continue.');
}
async function processNotice(reply, scan = false) {
  const raw = $('raw').value.trim();
  if (raw.length > 12000) return toast('Split this notice into sections of 12,000 characters or fewer.');
  const { text, removed } = cleanNotice(raw);
  const original = text.trim();
  if (!original)
    return toast(
      removed
        ? 'Only private details found. Enter the public event details manually.'
        : 'Paste a notice first or choose Enter manually.',
    );
  const source = forInput();
  if (source.notices.includes(original)) return toast('This notice is already on the ticket.');
  const result = parseNotices(original, source.fields);
  if (!source.fields.title) result.fields.template = suggestedArtwork(result.fields.title) || source.fields.template;
  if (source.fields.title && result.differentEvent) return wrongEvent();
  const next = {
    ...source,
    ...(scan ? { scanSession } : {}),
    assistance: reply === undefined ? '' : reviewExtraction(result, original, reply, !!source.fields.title),
    ...result,
    previous: baseline(source),
    requiresReview: true,
    notices: [...source.notices, original],
    issued: false,
    raw: '',
    example: false,
  };
  next.proposals = [...pending(source), ...result.proposals];
  next.warnings = [...new Set([...source.warnings, ...result.warnings])];
  if (removed) next.warnings.unshift('Private details were excluded. Check the public fields below.');
  if (!result.proposals.length && !next.warnings.length)
    next.warnings.push('No clear change found. Check the original message or edit the ticket.');
  if (source.fields.title) {
    state.raw = '';
    push(next);
  } else await switchTo(next, true);
  review();
}
async function assist(kind, image) {
  const input = $('raw');
  const trigger = dialog.querySelector('[data-act="' + kind + '"]');
  if (!input || !trigger || trigger.disabled || readOnly()) return;
  const original = input.value;
  const { text } = cleanNotice(original);
  if (text.length > 12000) return toast('Split this notice into sections of 12,000 characters or fewer.');
  if (kind === 'ai' && !text.trim()) return toast('Paste a notice first.');
  if (kind === 'ai' && $('append')?.checked && state.notices.includes(text.trim()))
    return toast('This notice is already on the ticket.');
  trigger.disabled = true;
  delete input.dataset.cancelled;
  $('feedback')?.remove();
  const base = forInput();
  const updating = !!$('append')?.checked;
  if (kind === 'ai' && updating && parseNotices(text, base.fields).differentEvent) {
    trigger.disabled = false;
    return wrongEvent();
  }
  $('noticeHelp').textContent =
    kind === 'ai'
      ? 'Reading with your on-device model…'
      : 'Review the scan in Cove. You can cancel and keep this notice.';
  if (kind === 'ai') $('noticeHelp').insertAdjacentHTML('beforeend', button('cancelAI', 'Cancel'));
  try {
    if (kind === 'ocr') {
      const current = () => screen === 'notice' && input.isConnected && input.value === original &&
        !!$('append')?.checked === updating && !readOnly();
      const result = await extractScan(image, current);
      if (!result || !current()) return;
      if (!result.text?.trim())
        return toast('No readable text found. Try a clearer image or enter the details manually.');
      if (input.value.length + result.text.length + 1 > 12000)
        return toast('The scan is too long. Use a shorter passage.');
      input.value = [input.value, joinScanLines(result.text)].filter(Boolean).join('\n');
      input.oninput();
      input.focus();
      return;
    }
    const reply = await sdk.ai.generateLocal(extractionPrompt(text));
    if (
      screen !== 'notice' ||
      readOnly() ||
      !input.isConnected ||
      input.dataset.cancelled ||
      original !== input.value ||
      !!$('append')?.checked !== updating
    )
      return;
    return await processNotice(reply);
  } catch (err) {
    if (screen !== 'notice' || readOnly() || !input.isConnected || input.dataset.cancelled) return;
    page.querySelector('.tripInfo')?.setAttribute('open', '');
    if (kind === 'ai' && err.code && !/grant|allow|permission|model/i.test(err.message)) return report(err);
    toast(
      kind === 'ocr'
        ? 'Scan unavailable. Allow image text extraction and install the OCR model in Cove. You can still paste text.'
        : 'Local AI unavailable. In App settings, allow AI and choose an on-device model. Review ticket works without AI.',
    );
  } finally {
    if (screen === 'notice' && input.isConnected) {
      trigger.disabled = false;
      $('noticeHelp').textContent = 'Check the public ticket fields before printing.';
    }
  }
}
function inputField(key, value, type = 'text', wide = false) {
  return (
    '<label class="' +
    (wide ? 'wide' : '') +
    '">' +
    labels[key] +
    '<input id="f-' +
    key +
    '" data-key="' +
    key +
    '" type="' +
    type +
    '" maxlength="' +
    limits[key] +
    '" value="' +
    esc(value) +
    '"></label>'
  );
}
function artworkPicker() {
  const art = ['Express', 'Live', 'Social', 'Standard']
    .map(
      (t, i) =>
        '<button data-act="template" data-template="' +
        t.toLowerCase() +
        '" class="choice"><i style="--offset:' +
        (i % 2 ? '100%' : '0%') +
        ' ' +
        (i > 1 ? '100%' : '0%') +
        '"></i>' +
        t +
        '</button>',
    )
    .join('');
  return '<div class="templates" role="group" aria-label="Ticket artwork">' + art + '</div>';
}
function highlightChoice(f) {
  for (const b of page.querySelectorAll('.choice')) {
    const on = f.template === b.dataset.template;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', String(on));
  }
}
function timeControl(key, value) {
  return (
    '<div class="timeControl"><label for="f-' +
    key +
    '">' +
    labels[key] +
    '</label><div class="stepper">' +
    '<button type="button" aria-label="Subtract five minutes from ' +
    labels[key] +
    '" data-clock="' +
    key +
    '" data-step="-5">' +
    icon('minus') +
    '</button>' +
    '<input id="f-' +
    key +
    '" type="time" data-key="' +
    key +
    '" value="' +
    esc(value) +
    '">' +
    '<button type="button" aria-label="Add five minutes to ' +
    labels[key] +
    '" data-clock="' +
    key +
    '" data-step="5">' +
    icon('plus') +
    '</button></div></div>'
  );
}
function editor(data, focus = '', fresh = false) {
  if (readOnly()) return toast('Open an editable copy to make changes.');
  freshEditor = fresh;
  edit = copy(data);
  if (edit.example) {
    edit.example = false;
    edit.notices = [];
    edit.previous = {};
    edit.proposals = [];
  }
  const f = edit.fields;
  editorOriginal = copy(f);
  if (edit.issued) {
    edit.previous = copy(f);
    edit.issued = false;
  }
  show(
    'editor',
    data.id ? 'Edit ticket' : 'Ticket details',
    '<div class="fields">' +
      inputField('title', f.title, 'text', true) +
      inputField('date', f.date, 'date') +
      inputField('zone', f.zone) +
      timeControl('meet', f.meet) +
      timeControl('start', f.start) +
      inputField('place', f.place, 'text', true) +
      inputField('bring', f.bring, 'text', true) +
      '<label class="wide">Public note<textarea rows="2" id="f-notes" data-key="notes" maxlength="600" placeholder="Printed on the ticket">' +
      esc(f.notes) +
      '</textarea></label></div>' +
      artworkPicker() +
      check('cancelled', 'Mark this event as cancelled', f.status === 'cancelled') +
      (edit.notices.length
        ? '<details><summary>Original notices (' +
          edit.notices.length +
          ')</summary>' +
          edit.notices.map((n) => '<blockquote>' + esc(n) + '</blockquote>').join('') +
          '</details>'
        : '') +
      '<p>Use local event times. The time zone is printed as entered. Leave private details off the ticket.</p>',
    button('close', 'Cancel') + button('apply', 'Apply details', 'primary'),
    focus ? 'f-' + focus : '',
  );
  function previewEdit() {
    working = copy(edit);
    persist();
    highlightChoice(f);
    clearTimeout(previewEdit.timer);
    previewEdit.timer = setTimeout(() => {
      if (edit?.fields === f) paint(edit);
    }, 120);
  }
  for (const i of page.querySelectorAll('[data-key]'))
    i.oninput = () => {
      f[i.dataset.key] = i.value;
      previewEdit();
    };
  for (const b of page.querySelectorAll('[data-clock]')) {
    b.onclick = () => {
      const input = $('f-' + b.dataset.clock);
      const [h, m] = (input.value || f.meet || '12:00').split(':').map(Number);
      const n = h * 60 + m + Number(b.dataset.step);
      if (n < 0 || n >= 1440) return toast('This crosses midnight. Check the date and enter the time manually.');
      input.value = [Math.floor(n / 60), n % 60].map((n) => String(n).padStart(2, '0')).join(':');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      if (motion())
        (input.parentElement.querySelector('.cv-choice') || input).animate(
          [{ transform: 'rotateX(-70deg)' }, { transform: 'rotateX(6deg)', offset: 0.8 }, { transform: 'none' }],
          { duration: 185 },
        );
      sound('flap');
    };
  }
  $('cancelled').onchange = () => {
    f.status = $('cancelled').checked ? 'cancelled' : 'scheduled';
    previewEdit();
  };
  page.querySelectorAll('.choice').forEach(
    (b) =>
      (b.onclick = () => {
        f.template = b.dataset.template;
        previewEdit();
        sound('flap');
      }),
  );
  previewEdit();
}
function matches(a, b) {
  return Object.keys(fields).every((k) => a?.[k] === b?.[k]);
}
function sameEdition(data) {
  return !!data.version && !data.issued && matches(data.fields, data.previous);
}
async function applyEdit() {
  const next = edit;
  for (const k of Object.keys(fields)) next.fields[k] = next.fields[k].trim();
  const err = errors(next.fields);
  if (err.length) return toast(err.join(' '));
  if (sameEdition(next) && state.issued && next.id === state.id) {
    close();
    toast('No changes. The current ticket is still V' + state.version + '.');
    return;
  }
  next.example = false;
  next.warnings = [];
  next.requiresReview = false;
  next.raw = '';
  next.rawUpdate = false;
  if (!freshEditor && state.raw?.trim()) await replaceInput();
  next.proposals = next.proposals.filter((p) => !p.pending || p.value !== next.fields[p.key]);
  if (freshEditor) await switchTo(next);
  else push(next);
  if (pending(state).length || canReturn()) review();
}
function review() {
  const f = printable(state).fields,
    before = printable({ fields: state.previous || {} }).fields;
  const awaiting = pending(state),
    keys = changed(state);
  const proposals = awaiting
    .map(
      (p, i) =>
        '<div class="query"><span class="caption">' +
        esc(labels[p.key]) +
        '</span><h3>' +
        esc((p.key === 'status' ? tr(p.value) : p.value) || tr('Remove')) +
        '</h3><p>' +
        esc(p.reason) +
        '</p><blockquote>' +
        esc(cleanNotice(p.source).text) +
        '</blockquote><div class="tools">' +
        button('keep', 'Dismiss', '', 'data-index="' + i + '"') +
        button('accept', 'Use this', 'primary', 'data-index="' + i + '"') +
        '</div></div>',
    )
    .join('');
  const changes = keys.filter((k) => k !== 'template');
  const summary = ['title', 'date', 'meet', 'place', 'start', 'zone', 'bring', 'notes', 'status'].filter(
    (k) =>
      !changes.includes(k) &&
      (f[k] || ['title', 'date', 'meet', 'place'].includes(k)) &&
      (k !== 'status' || f.status === 'cancelled'),
  );
  function line(k) {
    const changed = changes.includes(k);
    const value = esc(k === 'status' ? tr(f[k]) : f[k]) || tr(changed ? 'Removed' : 'Missing');
    return (
      '<div class="compare ' +
      (changed ? 'revised' : '') +
      '"><span class="caption">' +
      esc(labels[k]) +
      '</span>' +
      (changed ? '<div class="flipValue old">' + (esc(k === 'status' ? tr(before[k]) : before[k]) || '—') + '</div>' + icon('arrow') : '') +
      '<div class="flipValue ' +
      (!f[k] ? 'muted' : '') +
      '">' +
      value +
      '</div>' +
      (changed && !state.issued
        ? button('revert', 'Revert', '', 'data-field="' + k + '" aria-label="Revert ' + labels[k] + '"')
        : '') +
      '</div>'
    );
  }
  const noChanges = sameEdition(state);
  const problems = errors(state.fields);
  const notes = state.notices.map((n) => cleanNotice(n).text).filter(Boolean);
  const warnings = [
    ...new Set([
      ...state.warnings.filter((w) => !awaiting.some((p) => p.reason === w)),
      ...(awaiting.length ? [] : problems),
    ]),
  ];
  if (noChanges && !awaiting.length) warnings.unshift('No details changed. Your issued ticket is still current.');
  const title = awaiting.length
    ? 'Check suggestions'
    : !state.issued && changes.length
      ? 'Review changes'
      : state.issued
        ? 'Ticket details'
        : 'Review ticket';
  const lead =
    f.status === 'cancelled'
      ? 'Cancellation'
      : awaiting.length
        ? 'Needs your input'
        : state.issued
          ? 'Issued · V' + state.version
          : changes.length
            ? changes.length + ' changed'
            : 'Public fields';
  const action =
    state.issued || state.example
      ? 'Done'
      : noChanges
        ? 'Keep original'
        : problems.length
          ? 'Complete details'
          : canReturn()
            ? 'Issue & review card'
            : changes.length
              ? 'Confirm changes'
              : 'Confirm details';
  show(
    'review',
    title,
    '<div class="readout"><span class="lamp ' +
      (warnings.length || awaiting.length || f.status === 'cancelled' ? 'warn' : '') +
      '"></span><strong>' +
      lead +
      '</strong><small>' +
      (state.issued ? 'Saved ticket' : canReturn() ? 'From Chat' : 'Check before sharing') +
      '</small></div>' +
      (state.assistance && !state.issued && state.requiresReview
        ? '<p class="hint">' + esc(state.assistance) + '</p>'
        : '') +
      warnings.map((w) => '<p class="alert">' + esc(w) + '</p>').join('') +
      proposals +
      '<div class="compareBoard">' +
      changes.map(line).join('') +
      summary.map(line).join('') +
      '</div>' +
      (notes.length
        ? '<details class="paper"><summary>Source messages (' +
          notes.length +
          ')</summary>' +
          notes.map((n) => '<blockquote>' + esc(n) + '</blockquote>').join('') +
          '</details>'
        : ''),
    button('edit', 'Edit details') + (awaiting.length ? '' : button('resolve', action, 'primary')),
  );
}
async function resolve() {
  if (pending(state).length) return review();
  if (state.issued || state.example) {
    close();
    return;
  }
  if (sameEdition(state)) {
    const editions = await store.versions(state.id);
    if (!editions.length) return stale();
    push({ ...saved(editions[0]), previous: copy(editions[1]?.fields || {}) }, false);
    return;
  }
  if (errors(state.fields).length) return editor(state);
  const replay = needsReview(state);
  state.requiresReview = false;
  state.warnings = [];
  close();
  panel(state, true, replay);
  persist(true);
  if (canReturn()) await issue(true);
}
function decide(index, accept) {
  const next = copy(state);
  const p = pending(next)[index];
  if (accept) next.fields[p.key] = p.value;
  if (accept) {
    p.pending = false;
    next.proposals = next.proposals.filter((q) => q.key !== p.key || !q.pending);
  } else next.proposals.splice(next.proposals.indexOf(p), 1);
  const unresolved = pending(next);
  const priorReasons = new Set(pending(state).map((q) => q.reason));
  next.warnings = next.warnings.filter((w) => !priorReasons.has(w) || unresolved.some((q) => q.reason === w));
  prior.push(state);
  state = next;
  panel(state);
  persist(true);
  sound('flap');
  review();
}

function languageSwitch(id = 'language') {
  return '<button type="button" id="' + id + '" translate="no" aria-label="' + tr('Switch to Chinese','切换到英文') + '">' +
    (isChinese() ? 'English' : '中文') + '</button>';
}
function changeLanguage(fromSettings) {
  prefs.language = isChinese() ? 'en' : 'zh';
  setLanguage(prefs.language);
  refreshMusic();
  preferences();
  if (state.example && !state.raw && !working) state = sample();
  panel(state, false);
  if (fromSettings) setup();
}
function shortcuts(record) {
  const first = record.example && !prefs.guided;
  const showScan = supports('images.extractText') && !readOnly();
  const calendar = record.issued && record.fields.status !== 'cancelled' && !supports('ui.calendarTicket');
  const strip = $('arrival');
  strip.hidden = !first;
  if (first) {
    strip.innerHTML = '<b>' + tr('QUICK START','新手提示') + '</b><p>' + (showScan && canPasteImage()
      ? tr('Paste a screenshot with ⌘V or choose Scan &amp; issue. Printing the example saves nothing.',
        '按 ⌘V 粘贴截图，或点「识图出票」选文件。试印样票不会保存。')
      : showScan
      ? tr('Scan a screenshot or paste a notice. Print the example to try it without saving.',
        '截图识别需授权。也可直接粘贴通知，试印样票不会保存。')
      : tr('Paste a notice or enter the details. Print the example to try it without saving.',
        '粘贴通知或手动填写。先试试打印示例，不会保存到票夹。')) +
      '</p>' + languageSwitch('introLanguage') + '<button type="button" class="skipIntro" aria-label="' +
      tr('Dismiss tip','关闭提示') + '">×</button>';
    strip.querySelector('#introLanguage').onclick = () => changeLanguage(false);
    strip.querySelector('.skipIntro').onclick = () => {
      prefs.guided = true;
      preferences();
      strip.hidden = true;
    };
  } else strip.replaceChildren();
  $('scan').hidden = !showScan;
  $('scan').disabled = printing || scanning;
  $('scan').firstElementChild.innerHTML = icon('scan') + tr('Scan &amp; issue','识图出票') +
    (canPasteImage() ? '<kbd aria-hidden="true">⌘V</kbd>' : '');
  $('scan').title = canPasteImage()
    ? tr('Paste a screenshot (⌘V) or choose an image or PDF for a new ticket.', '按 ⌘V 粘贴截图，或选择图片或 PDF 新建一张票。')
    : tr('Choose an image or PDF in Cove for a new ticket.', '在 Cove 中选择图片或 PDF 新建一张票。');
  $('schedule').hidden = !calendar;
  $('schedule').disabled = printing;
  $('schedule').firstElementChild.textContent = tr('Calendar','日历');
  $('machine').classList.toggle('hasShortcut', !!(showScan || calendar));
  $('machine').classList.toggle('hasScan', showScan);
}
function help(expanded) {
  const textOnly = tr('No model is needed for pasted text, manual entry or the example.',
    '粘贴文字、手动填写和打印示例都不需要安装模型。');
  if (!sdk) return '<p class="hint" translate="no">' + tr('Offline edition. Paste text to start. Screenshot scanning and Chat require Cove.',
    '离线版支持粘贴文字。识别截图和发送票卡请在 Cove 中使用。') + '</p>';
  return '<details class="tripInfo" translate="no"' + (expanded ? ' open' : '') + '><summary>' +
    tr('First ticket · OCR and model setup','快速入门 · 截图识别与模型设置') + '</summary><p>' + textOnly + '</p>' +
    '<p><b>' + tr('Screenshot','群聊截图') + '</b>　' +
    (canPasteImage() ? tr('Paste a screenshot on the main screen with ⌘V, or choose a file. ',
      '在首页按 ⌘V 粘贴截图，或选择文件。') : '') +
    tr('Scan &amp; issue → Choose file → Extract text. Check the details and select Share with Rendezvous. Use Update to change an existing ticket.',
      '点「识图出票」→ Choose file → Extract text。核对文字后点 Share with Rendezvous。要改旧票，请从「更新」进入。') + '</p>' +
    (expanded && supports('images.extractText') && !readOnly()
      ? button('fastScan', tr('Scan & issue', '识图出票'), 'primary') : '') +
    '<p><b>' + tr('OCR setup', '识图设置') + '</b>　' +
    tr('From the Chat panel, open the app in a new tab first. ', '在 Chat 侧栏中，先点右上方的 ↗ 在新标签页打开应用。') +
    tr('In App settings, enable “Receive text I approve…” and select Save settings. Install PP-OCRv6 Small if prompted.',
      '在 App settings 中勾选「Receive text I approve…」，点 Save settings。若提示缺少模型，请下载 PP-OCRv6 Small。') + '</p>' +
    '<p><b>' + tr('Chat','聊天') + '</b>　' +
    tr('Enable “Add reference text” in App settings. Open @Rendezvous beside a chat to scan. Choose Attach card after printing. Check the ticket in Cove and the selected model before sending.',
    '开启「Add reference text…」。在 Chat 中用 @Rendezvous 打开侧栏识图。出票后点「附加票卡」，核对公开票面和发送时选用的模型。') + '</p>' +
    '<p><b>' + tr('Files','文件') + '</b>　' +
    tr('Enable “Offer text files…” to save a ticket image or calendar file.',
      '开启「Offer text files…」后可保存票面图片或导出日历文件。') + '</p>' +
    '<p><b>' + tr('Local AI','本地 AI') + '</b>　' +
    tr('For optional suggestions, allow AI and select an installed on-device chat model for this App. Check the suggested fields before printing.',
    '如需辅助提取，允许 AI 并为集合站选择已安装的本地聊天模型。打印前请核对提取结果。') + '</p></details>';
}
function chatInstructions() {
  if (supports('ui.calendarTicket') || !supports('ui.reviewContext')) return '';
  return '<p class="hint" translate="no">' +
    tr('Attach card → Load records for review → select this ticket. Only the fields you approve go into the draft.',
      '附加票卡 → Load records for review → 勾选这张票。只有你确认的票面内容会进入聊天草稿。') + '</p>';
}
// Read only the image supplied by this paste event. Never persist the file,
// its original name or its bytes in the draft or ticket.
async function extractScan(image, current) {
  if (!image) return sdk.images.extractText();
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    reader.onabort = reader.onerror = () => reject(new Error('Could not read screenshot.'));
    reader.readAsDataURL(image);
  });
  if (!current()) return;
  const name = image.type === 'image/png' ? 'screenshot.png' : 'screenshot.jpg';
  return sdk.images.extractPastedText({ name, data });
}
function pasteImage(images) {
  if (!supports('images.extractText'))
    return toast(tr('Open Rendezvous in Cove to scan a screenshot, or paste the text.',
      '请在 Cove 中打开集合站识别截图，或直接粘贴文字。'));
  const image = images[0];
  if (images.length !== 1 || !['image/png', 'image/jpeg'].includes(image.type) ||
      !image.size || image.size > 4 * 1024 * 1024)
    return toast(tr('Paste one PNG or JPEG up to 4 MiB. Crop the screenshot if needed.',
      '请粘贴一张不超过 4 MiB 的 PNG 或 JPEG 图片。图片太大时请裁剪后重试。'));
  const direct = canPasteImage();
  if (!direct) toast(tr('This Cove version needs a saved screenshot. Select Choose file in Cove.',
    '此版本的 Cove 需先保存截图，请点 Choose file 选择文件。'));
  const file = direct ? image : undefined;
  const request = screen === 'notice' ? assist('ocr', file) : scanNow(file);
  request.catch(report);
}
let scanning = false;
async function scanNow(image) {
  if (scanning || printing || readOnly()) return;
  if (!supports('images.extractText')) return startNotice(false);
  if (dialog.open) close();
  scanning = true;
  const before = state;
  $('machine').inert = true;
  $('scan').disabled = true;
  try {
    const current = () => state === before && !screen && !readOnly();
    const result = await extractScan(image, current);
    if (!result || !current()) return;
    const text = result.text?.trim() || '';
    if (!text || text.length > 12000) {
      await startNotice(false);
      return toast(text ? tr('This scan is too long. Choose a shorter passage.','内容太长，请截取关键消息重试。')
        : tr('Nothing readable. Try a clearer image or paste the text.','没有识别出文字，请换一张更清晰的截图或粘贴文字。'));
    }
    const ready = quickTicket(text);
    if (!ready.fields || errors(ready.fields).length) {
      await startNotice(false, joinScanLines(text));
      if (screen === 'notice' && $('raw')?.value.trim()) {
        await processNotice();
        if (screen === 'review' && ready.reason) {
          state.warnings = [...new Set([tr(ready.reason), ...state.warnings])];
          persist(true);
          review();
        }
      }
      return;
    }
    const last = (await store.list()).find(t => matches(t.fields, ready.fields));
    if (state !== before || screen || readOnly()) return;
    if (last) {
      await switchTo(saved(last));
      await share();
      return toast(tr('This ticket already exists. Opened the saved copy.', '这张票已经出过，已打开原票。'));
    }
    await switchTo({ ...empty(), fields: ready.fields });
    await issue();
  } catch {
    if (state !== before || screen) return;
    await startNotice(false);
    page.querySelector('.tripInfo')?.setAttribute('open','');
    toast(tr('Check “Receive text I approve” under App settings, or paste a notice here.',
      '请在 Cove 的 App settings 中开启「Receive text I approve…」，也可直接粘贴通知。'));
  } finally {
    scanning = false;
    $('machine').inert = false;
    $('scan').disabled = false;
  }
}
function calendarButton(record) {
  if (record.fields.status === 'cancelled' || supports('ui.calendarTicket')) return '';
  return button('calendar', tr('Export calendar', '导出日历'));
}
function changedAlert(record) {
  if (record.fields.status === 'cancelled') return '<p class="tripAlert">' +
    tr('Cancelled. Remove the earlier event from Calendar if you added it.', '活动已取消。若已添加到日历，请手动删除原日程。') + '</p>';
  return record.version > 1 ? '<p class="tripAlert">' + tr(revisionWarning) + '</p>' : '';
}
let calendarView;
function backFromCalendar() {
  const { origin, record } = calendarView;
  if (origin === 'versions') return versions(record.id, record.version);
  if (origin === 'share') return share();
  close();
}
async function openCalendar(record, origin) {
  if (supports('ui.calendarTicket') || !record?.id) return;
  calendarView = {record, origin};
  let minutes, problem;
  try {
    minutes = suggestedReminder(record);
    if (sdk && !supports('files.save')) problem = tr('Allow file saving in Cove to export a calendar file.');
  } catch (error) { problem = tr(error.message); }
  const f = record.fields;
  if (privateFields(f).length) return toast(tr('Remove private details from the ticket before exporting.'));
  const zone = f.zone || tr('Device time', '本机时间');
  show('calendar', tr('Add to Calendar', '添加到日历'),
    '<section class="calendarFace" translate="no"><h3>' + esc(f.title) + ' · V' + record.version + '</h3>' +
    '<div class="when">' + esc(f.date + ' · ' + f.meet) + '</div>' +
    '<div>' + esc(zone + ' · ' + f.place) + '</div><hr>' +
    (problem ? '<strong>' + esc(problem) + '</strong>' :
      '<label>' + tr('Reminder','提前提醒') + '<select id="reminder">' +
      reminderOptions.map(opt => '<option value="' + opt.minutes + '"' + (opt.minutes === minutes ? ' selected' : '') +
        (opt.minutes > 0 && opt.minutes !== minutes && !validReminder(record, opt.minutes) ? ' disabled' : '') +
        '>' + esc(tr(opt.label)) + '</option>').join('') + '</select></label>') + '</section>' +
    changedAlert(record) + '<div class="tripInfo" translate="no">' +
    '<p>' + tr('The event lasts one hour from the meeting time. Only the ticket details, show time and items to bring are included.',
      '日程从集合时间开始，默认持续一小时。仅导出活动、时间、地点、开场时间和携带物品。') + '</p>' +
    (!problem && sdk ? '<p>' + tr('Cove saves text files. In Finder, remove the final .txt from the downloaded .ics.txt name, then open the .ics file in Calendar.',
      'Cove 仅支持文本导出。下载后在访达中把文件名末尾的 .ics.txt 改为 .ics，再双击导入日历。') + '</p>' : '') +
    '<p role="status" id="calendarResult"></p></div>',
    button('calendarBack', tr('Back','返回')) +
    (problem ? '' : button('exportEvent', tr('Save calendar file','保存日历文件'), 'primary')));
}
function validReminder(record, minutes) {
  try { calendarEvent(record, minutes); return true; } catch { return false; }
}
async function exportEvent(trigger) {
  const { record } = calendarView;
  const feedback = $('calendarResult');
  const minutes = Number($('reminder').value);
  if (trigger.disabled) return;
  trigger.disabled = true;
  try {
    const [latest] = await store.versions(record.id);
    if (!feedback.isConnected) return;
    if (latest?.version !== record.version || !matches(latest.fields, record.fields)) return stale();
    const result = await saveCalendar(sdk, record, minutes);
    if (!feedback.isConnected) return;
    feedback.textContent = tr(result.message);
    if (result.downloaded) sound('feed');
  } catch (error) {
    feedback.textContent = tr(error.message);
  } finally {
    trigger.disabled = false;
    if (feedback.isConnected) feedback.scrollIntoView({block:'nearest'});
  }
}
function setup() {
  show(
    'settings',
    'Settings',
    '<div class="languageRow" translate="no"><strong>' + tr('Language', '语言') + '</strong>' +
      languageSwitch() + '</div>' +
      musicPanel() +
      check('motion', 'Reduce motion', prefs.still) +
      check('audio', 'Mechanical sounds', prefs.sound !== false) +
      check('private', 'Discard original notices after issuing', prefs.discard) +
      '<p>Tickets and drafts stay in this copy. Each issued revision has its own snapshot. Old images never update automatically.</p>' +
      help(true) + '<p>App edition 0.6.3 · ' +
      (sdk ? 'Cove ' + esc(sdk.version) : 'Offline browser edition') +
      '</p>',
    button('sample', 'Try example') + button('close', 'Done', 'primary'),
  );
  $('language').onclick = () => changeLanguage(true);
  bindTuner(volume => {
    prefs.musicVolume = volume;
    preferences();
  });
  for (const [id, key] of [
    ['motion', 'still'],
    ['audio', 'sound'],
    ['private', 'discard'],
  ]) {
    $(id).onchange = () => {
      prefs[key] = $(id).checked;
      preferences();
      if (key === 'sound') sound('key');
    };
  }
}

function stale() {
  show(
    'stale',
    'Ticket out of date',
    '<p class="alert">A newer edition exists or this ticket was deleted. Check History before sharing.</p>',
    button('close', 'Close') + button('history', 'History', 'primary'),
  );
  return false;
}
async function current(record = state) {
  if (!record.issued || !record.id) return false;
  if (privateFields(record.fields).length) {
    show(
      'blocked',
      'Privacy check',
      '<p class="alert">This older ticket contains private details. Remove them in Edit details before sharing.</p>',
      button('close', 'Close') + button('edit', 'Edit details', 'primary'),
    );
    return false;
  }
  const [now] = await store.versions(record.id);
  if (state !== record) return false;
  return (now?.version === record.version && matches(now.fields, record.fields)) || stale();
}
async function feed() {
  if (motion()) {
    $('machine').classList.add('printing');
    sound('feed');
    await new Promise((r) => setTimeout(r, 240));
  }
  panel(state, false);
  if (motion()) await new Promise((r) => setTimeout(r, 1020));
  $('machine').classList.remove('printing');
}
async function issue(returnCard = false) {
  if (printing) return;
  if (state.issued) return share();
  if (readOnly()) return toast('Open an editable copy to issue a ticket.');
  if (needsReview(state) || sameEdition(state)) return review();
  if (errors(state.fields).length) return editor(state);
  printing = true;
  $('machine').inert = true;
  try {
    if (state.example) {
      await feed();
      show(
        'demo',
        'Example printed',
        '<div class="dispatch"><div class="dispenser"><canvas id="large" class="tallProof"></canvas></div><div class="demoGuide"><div class="readout"><span class="lamp"></span><strong>Example only</strong></div><h3>Make your own ticket</h3><p>Paste an invitation. Check the time, place and public details. Print a ticket to share.</p><p class="hint">This practice ticket stays out of History.</p></div></div>',
        button('blank', 'Enter manually') + button('fresh', 'Paste notice', 'primary'),
      );
      await paintTicket($('large'), preview(state), { preview: true });
      return;
    }
    if (state.raw?.trim()) await replaceInput();
    const result = await store.issue({
      ...state,
      notices: prefs.discard ? [] : state.notices.map((n) => cleanNotice(n).text),
    });
    const previous = state.version > 0 ? state.previous : {};
    state = saved(result);
    state.previous = previous;
    prior = [];
    persist(true);
    await feed();
    if (returnCard === true) {
      try {
        await reviewCard(state);
        return;
      } catch {
        await share();
        toast('Ticket saved. Choose Attach card to retry.');
        return;
      }
    }
    await share();
  } catch (err) {
    if (err.code === 'conflict') {
      show(
        'conflict',
        'Newer version available',
        '<p class="alert">Another window updated or deleted this ticket. Your draft is still here. Open History to compare editions.</p>',
        button('duplicate', 'Make a copy') + button('history', 'History', 'primary'),
      );
    } else report(err);
  } finally {
    printing = false;
    $('machine').inert = false;
    $('machine').classList.remove('printing');
    panel(state, false);
  }
}
async function zoom() {
  if (state.issued && !(await current())) return;
  const pick = !state.issued && !readOnly();
  show(
    'zoom',
    state.issued ? 'Ticket · V' + state.version : 'Print preview',
    '<div class="proofBench">' +
      (pick ? artworkPicker() : '') +
      '<div class="loupe"><button class="inspect" aria-pressed="false" aria-label="Enlarge ticket"><canvas class="tallProof" id="large"></canvas></button></div></div>',
    button('edit', 'Edit') +
      button(
        'issue',
        state.issued
          ? 'Share ticket'
          : state.example
            ? 'Print example'
            : needsReview(state)
              ? 'Review changes'
              : 'Issue ticket',
        'primary',
      ),
  );
  const canvas = $('large');
  const inspect = canvas.parentElement;
  inspect.onclick = () => {
    const enlarged = inspect.classList.toggle('enlarged');
    inspect.setAttribute('aria-pressed', String(enlarged));
    inspect.setAttribute('aria-label', enlarged ? 'Fit ticket' : 'Enlarge ticket');
    if (!enlarged) inspect.parentElement.scrollTo(0, 0);
    sound('flap');
  };
  const draw = async () => {
    await paintTicket(canvas, preview(state), { preview: !state.issued });
    canvas.setAttribute('aria-label', ticketText(printable(state)));
    if (motion() && canvas.isConnected)
      canvas.animate(
        [
          { transform: 'translateY(-16px)', opacity: 0.5 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 220 },
      );
  };
  if (pick) {
    highlightChoice(state.fields);
    for (const choice of page.querySelectorAll('.choice')) {
      choice.onclick = attempt(async () => {
        if (readOnly() || state.issued || state.fields.template === choice.dataset.template) return;
        prior.push(state);
        if (prior.length > 12) prior.shift();
        state = { ...state, fields: { ...state.fields, template: choice.dataset.template } };
        highlightChoice(state.fields);
        panel(state, false);
        persist(true);
        await draw();
      });
    }
  }
  await draw();
}
async function share() {
  if (!(await current())) return;
  const record = state,
    o = record.fields;
  const keys = record.version < 2 ? [] : changed(record);
  const stamp = 'V' + record.version + ' · ' + new Date(record.issuedAt).toLocaleString();
  const messages = [
    ticketText(record) + '\n' + stamp,
    [
      (o.status === 'cancelled' ? tr('CANCELLED','已取消') : tr('Update','变更')) + ' · ' + o.title,
      !keys.includes('date') && o.date,
      ...keys.map((k) => tr(labels[k]) + (isChinese() ? '：' : ': ') + ((k === 'status' ? tr(o[k]) : o[k]) || tr('removed','已移除'))),
      stamp,
    ]
      .filter(Boolean)
      .join('\n'),
  ];
  const draft = (record.dispatch ??= { short: false, custom: {} });
  if (!keys.length) draft.short = false;
  const png = !sdk || supports('media.export');
  show(
    'share',
    'Ticket issued · V' + record.version,
    '<div class="dispatch"><div class="dispenser"><button data-act="zoom" class="enlarge" aria-label="View full-size ticket"><canvas class="tallProof" id="large"></canvas></button></div>' +
      '<div class="outgoing"><div class="readout"><i class="lamp green"></i><strong id="format">Ready to share</strong></div>' +
      '<label for="shareText">Forwarding text</label><textarea id="shareText" maxlength="6000" rows="7" spellcheck="false"></textarea>' +
      '<p class="hint" id="sendHint"></p><div class="tools">' +
      (keys.length ? button('updates', 'Changes only') : '') +
      button('full', 'Reset text', '', 'hidden') +
      button('edit', 'Edit ticket') +
      (supports('ui.reviewContext')
        ? button('context', 'Attach card')
        : supports('chat.addToDraft')
          ? button('cardHelp', 'Card guide')
          : '') +
      '</div>' +
      '<div class="tools ticketNext">' +
      calendarButton(record) + button('new', 'New ticket') +
      button('add', 'Update') +
      '</div>' + chatInstructions() + changedAlert(record) + '</div></div>',
    (png ? button('save', 'Save PNG', '', 'disabled') : button('zoom', 'Full size')) +
      (supports('chat.addToDraft') ? button('chat', 'Add to Chat') : '') +
      button('copy', 'Copy text', 'primary'),
  );
  const canvas = $('large'),
    text = $('shareText');
  const pick = (act) => dialog.querySelector('[data-act="' + act + '"]');
  const index = () => Number(draft.short);
  let ready = false;
  function refresh() {
    const custom = text.value !== messages[index()];
    const limited = draft.short || custom;
    const blocked = !text.value.trim() || cleanNotice(text.value).removed;
    $('format').textContent = blocked ? 'Check message' : limited ? 'Text only' : 'Ready to share';
    $('sendHint').textContent = blocked
      ? 'Remove private details or enter a message.'
      : custom
        ? 'Your edits apply to text only. Reset text or edit the ticket to share an image.'
        : draft.short
          ? 'Changes only. Switch to the full ticket to share an image.'
          : png
            ? 'Edit the ticket to change both the image and the message.'
            : 'This copy supports text sharing. PNG needs Cove beta.28+ or the offline edition.';
    pick('full').hidden = !custom;
    if (pick('updates'))
      pick('updates').querySelector('span').textContent = draft.short ? 'Full text' : 'Changes only';
    if (pick('calendar')) pick('calendar').disabled = limited || blocked;
    if (pick('save')) pick('save').disabled = limited || blocked || !ready;
    if (pick('context')) pick('context').disabled = limited || blocked;
    if (pick('cardHelp')) pick('cardHelp').disabled = limited || blocked;
    pick('copy').disabled = blocked;
    if (pick('chat')) pick('chat').disabled = blocked;
    page.querySelector('.dispenser').classList.toggle('textOnly', limited);
    draft.limited = limited;
  }
  function display() {
    text.value = draft.custom[index()] ?? messages[index()];
    refresh();
  }
  text.oninput = () => {
    if (text.value === messages[index()]) delete draft.custom[index()];
    else draft.custom[index()] = text.value;
    refresh();
    persist(true);
  };
  if (pick('updates'))
    pick('updates').onclick = () => {
      draft.short = !draft.short;
      display();
      persist(true);
      sound('flap');
    };
  pick('full').onclick = () => {
    delete draft.custom[index()];
    display();
    persist(true);
  };
  display();
  canvas.setAttribute('aria-label', ticketText(record));
  await paintTicket(canvas, record);
  if (!canvas.isConnected) return;
  ready = true;
  refresh();
}
async function reviewCard(record) {
  if (!supports('ui.calendarTicket') || sdk.ui.getContext().surface !== 'panel') {
    const release = store.focusNextReview(record);
    try {
      return await sdk.ui.reviewContext();
    } catch (error) {
      release();
      throw error;
    }
  }
  const item = await ticketCard(record, sdk.actions.thumbnailLimits);
  if (record !== state || !(await current())) return;
  return sdk.ui.reviewContext({ item });
}
async function outgoing(action) {
  const target = $('shareText'),
    version = messageNumber;
  if (!target || screen !== 'share' || !(await current()) || version !== messageNumber) return;
  if (!target.value.trim() || cleanNotice(target.value).removed)
    return toast('Check the message for private information.');
  if (['context', 'save'].includes(action) && state.dispatch?.limited)
    return toast('Only the text can be shared with these edits.');
  if (action === 'copy') return copyText();
  if (action === 'save') return savePNG();
  if (action === 'context') {
    try {
      await reviewCard(state);
    } catch {
      toast(tr('Enable “Add reference text” in App settings, or copy the text instead.',
        '请在 App settings 中开启「Add reference text…」，或直接复制文案。'));
    }
    return;
  }
  if (new TextEncoder().encode(target.value).length > 16384)
    return toast('This message is too long for Chat. Shorten it or choose Copy text.');
  try {
    await sdk.chat.addToDraft(target.value);
    toast(
      sdk.ui.getContext().surface === 'panel'
        ? 'Added to your Chat draft. Review it before sending.'
        : 'Added to the New chat draft. Review it before sending.',
    );
  } catch (err) {
    if (/destination changed|reopen.*chat/i.test(err.message))
      return toast('This panel belongs to another draft. Reopen @Rendezvous in this chat and try again.');
    if (/busy|generat.*progress/i.test(err.message))
      return toast('Chat is busy. Wait for the reply to finish and try again.');
    toast('Could not add to Chat. Check Chat permissions in Cove or choose Copy text.');
  }
}
async function savePNG() {
  const canvas = $('large');
  const name = 'Rendezvous-' + (state.fields.date || 'cancelled') + '-v' + state.version + '.png';
  const dataUrl = canvas.toDataURL('image/png');
  if (!dataUrl.startsWith('data:image/png'))
    return toast('This ticket exceeds the image limit. Shorten the note and try again.');
  if (sdk) {
    try {
      const result = await sdk.media.export({ name, dataUrl });
      if (result?.downloaded) toast('PNG export started.');
    } catch {
      toast('Could not save this image. Check file saving permissions in Cove or open the full-size ticket.');
    }
  } else {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = name;
    link.click();
  }
}
async function copyText() {
  const text = $('shareText');
  text.focus();
  text.select();
  let ok = false;
  try {
    await navigator.clipboard.writeText(text.value);
    ok = true;
  } catch {
    try {
      ok = document.execCommand('copy');
    } catch {}
  }
  toast(ok ? 'Text copied.' : 'Text selected. Use Command–C or Control–C to copy.');
}
function today() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
function draftRack() {
  if (!parked.length) return '';
  return (
    '<section class="draftRack"><span class="caption">Saved drafts · ' +
    parked.length +
    '</span>' +
    parked
      .map(({ value: d, updatedAt }, i) => {
        const title =
          d.raw && !d.rawUpdate ? tr('Unsent notice') : printable(d.recovery || d).fields.title || tr('Untitled draft');
        return (
          '<div class="savedDraft"><button data-act="resumeDraft" data-index="' +
          i +
          '">' +
          icon('edit') +
          '<span><strong>' +
          esc(title) +
          '</strong><small>' +
          esc(new Date(updatedAt).toLocaleString()) +
          '</small></span></button>' +
          button('dropDraft', 'Delete', '', 'data-index="' + i + '"') +
          '</div>'
        );
      })
      .join('') +
    '</section>'
  );
}
async function resumeDraft(i) {
  const draft = parked[i];
  if (!draft || readOnly()) return;
  const next = { ...copy(draft.value), draftKey: crypto.randomUUID() },
    recovery = next.recovery;
  delete next.recovery;
  if (next.standaloneEdit && recovery) {
    editor({ ...recovery, draftKey: next.draftKey }, '', true);
    editorOriginal = null;
  } else {
    await switchTo(next);
    if (recovery) {
      editor(recovery, '', !!next.recoveryNew);
      editorOriginal = null;
    } else if (next.raw) rawEditor();
  }
  persist(true);
  await writes;
  const active = await store.getDraft();
  if ((next.standaloneEdit ? active?.recovery : active)?.draftKey === next.draftKey)
    await store.deleteDraft(draft.id);
}
async function list() {
  [history, parked] = await Promise.all([store.list(), store.parkedDrafts()]);
  const tabs = ['All', 'Today', 'Upcoming', 'Past', 'Cancelled', 'Favorites'];
  show(
    'history',
    'Ticket wallet',
    draftRack() +
      '<input id="search" aria-label="Search tickets" placeholder="Search by event or place"><div class="filters">' +
      tabs.map((k) => '<button data-filter="' + k + '">' + k + '</button>').join('') +
      '</div><div id="list"></div>',
    button('close', 'Back') + button('new', 'New ticket', 'primary'),
  );
  let filter = 'All';
  const draw = () => {
    const q = $('search').value.trim().toLowerCase();
    for (const tab of page.querySelectorAll('[data-filter]')) {
      tab.classList.toggle('active', tab.dataset.filter === filter);
      tab.setAttribute('aria-pressed', String(tab.dataset.filter === filter));
    }
    $('list').innerHTML =
      history
        .map((ticket, i) => {
          const { fields: f, favorite, version } = printable(ticket);
          const cancelled = f.status === 'cancelled';
          if (![f.title, f.place, f.date].join(' ').toLowerCase().includes(q)) return '';
          if (
            !{
              All: true,
              Today: !cancelled && f.date === today(),
              Upcoming: !cancelled && f.date > today(),
              Past: !cancelled && f.date < today(),
              Cancelled: cancelled,
              Favorites: favorite,
            }[filter]
          )
            return '';
          return (
            '<div class="item"><button class="openRecord" data-act="open" data-index="' +
            i +
            '"><i class="stubArt" data-art="' +
            esc(f.template) +
            '"></i><span><strong>' +
            esc(f.title || tr('Private ticket')) +
            '</strong><small>' +
            esc(f.date + ' · ' + f.place + ' · V' + version) +
            '</small></span><b class="' +
            (cancelled ? 'cancelled' : '') +
            '">' +
            esc(cancelled ? 'Cancelled' : f.meet) +
            '</b></button><button class="star" aria-label="Favorite ' +
            esc(f.title) +
            '" aria-pressed="' +
            favorite +
            '" data-favorite="' +
            i +
            '">' +
            (favorite ? '★' : '☆') +
            '</button></div>'
          );
        })
        .join('') ||
      '<p>' + (history.length ? 'No matching tickets.' : 'Your first issued ticket will appear here.') + '</p>';
  };
  $('search').oninput = draw;
  page.onclick = attempt(async (e) => {
    const b = e.target.closest('button');
    if (!b || screen !== 'history') return;
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      draw();
    }
    if (b.dataset.favorite !== undefined) {
      const r = history[Number(b.dataset.favorite)];
      await store.favorite(r.id, !r.favorite);
      history[Number(b.dataset.favorite)] = { ...r, favorite: !r.favorite };
      sound('flap');
      if (screen === 'history') draw();
    }
  });
  draw();
}
async function versions(id, version) {
  versionList = await store.versions(id);
  latest = versionList[0];
  opened = versionList.find((r) => r.version === version) || latest;
  if (!opened) return toast('This ticket is no longer in this copy.');
  const stale = opened.version !== latest.version;
  show(
    'versions',
    printable(opened).fields.title || tr('Private ticket'),
    (stale
      ? '<p class="alert">Viewing V' + opened.version + '. The latest ticket is V' + latest.version + '.</p>'
      : '') +
      '<div class="archive"><div class="dispenser"><canvas id="large" class="tallProof"></canvas></div><div class="editions"><h3>Editions</h3>' +
      versionList
        .map(
          (r, i) =>
            '<button class="item" data-act="version" aria-pressed="' +
            (r.version === opened.version) +
            '" data-index="' +
            i +
            '"><span><strong>V' +
            r.version +
            ' · ' +
            esc(r.fields.date + ' ' + r.fields.meet + ' ' + printable(r).fields.place) +
            '</strong><small>' +
            esc(new Date(r.issuedAt).toLocaleString()) +
            '</small></span><b>' +
            (opened.version === r.version ? '✓' : '›') +
            '</b></button>',
        )
        .join('') +
      '<div class="tools">' +
      (stale ? '' : calendarButton(opened)) + button('reuse', 'Use as template') +
      (opened.notices.length ? button('forget', 'Forget notices') : '') +
      button('remove', 'Delete ticket', 'danger') +
      '</div></div></div>',
    button('history', 'Back') +
      (stale ? button('restore', 'Restore as draft', 'primary') : button('load', 'Open ticket', 'primary')),
  );
  await paintTicket($('large'), printable(opened));
}
async function newTicket() {
  parked = await store.parkedDrafts();
  show(
    'new',
    'New ticket',
    draftRack() +
      '<p>Turn an invitation into a meeting ticket.</p>' +
      '<button class="item" data-act="fresh"><span><strong>Add notice</strong><small>Extract a meeting time and place</small></span><b>→</b></button>' +
      '<button class="item" data-act="blank"><span><strong>Create manually</strong><small>Choose your details and artwork</small></span><b>→</b></button>' +
      (state.raw ? button('resume', 'Continue unsent notice') : ''),
    (supports('images.extractText') ? button('fastScan', tr('Scan & issue', '识图出票')) : '') +
      button('sample', 'Try example') + button('close', 'Cancel'),
  );
}
async function forget(remove) {
  const id = opened.id;
  const pending = state.id === id && draftTimer ? state : null;
  if (pending) {
    clearTimeout(draftTimer);
    draftTimer = undefined;
  }
  try {
    // Finish queued saves before the store clears the matching draft. A
    // different window may now own the active draft, so never save over it.
    await writes;
    if (remove) await store.remove(id);
    else await store.forgetSources(id);
  } catch (error) {
    if (pending === state && !draftTimer) persist();
    throw error;
  }
  prior = [];
  if (state.id === id) {
    if (remove) state = empty();
    else {
      state.raw = '';
      state.rawUpdate = false;
      state.notices = [];
      state.proposals = [];
      state.warnings = [];
    }
    panel(state);
  }
  await list();
}
const actions = {
  close: (b) => (b.closest('.lid') ? dismiss() : close()),
  new: newTicket,
  add: () => startNotice(true),
  fresh: () => startNotice(false),
  fastScan: () => scanNow(),
  calendar: () => openCalendar(screen === 'versions' ? opened : state, screen),
  exportEvent,
  calendarBack: backFromCalendar,
  blank: () => editor(empty(), 'title', true),
  resume: () => rawEditor(),
  manual: () => editor(forInput(), 'title', !$('append')?.checked),
  sample: () => switchTo(sample()),
  resumeDraft: (b) => resumeDraft(+b.dataset.index),
  dropDraft: (b) =>
    show(
      'confirm',
      'Delete draft?',
      '<p>This removes the saved draft. Issued tickets stay in your wallet.</p>',
      button('history', 'Back') +
        button('confirmDrop', 'Delete draft', 'danger', 'data-index="' + b.dataset.index + '"'),
    ),
  confirmDrop: async (b) => {
    await store.deleteDraft(parked[+b.dataset.index].id);
    await list();
  },
  parse: () => processNotice(),
  ocr: () => assist('ocr'),
  ai: () => assist('ai'),
  cancelAI: () => {
    $('raw').dataset.cancelled = 'true';
    return sdk.ai.cancel();
  },
  edit: () => editor(state),
  apply: applyEdit,
  resolve,
  keep: (b) => decide(+b.dataset.index, false),
  accept: (b) => decide(+b.dataset.index, true),
  revert: (b) => {
    const next = copy(state),
      k = b.dataset.field;
    next.fields[k] = next.previous[k];
    push(next);
    review();
  },
  issue: () => {
    close();
    return issue();
  },
  save: () => outgoing('save'),
  zoom,
  copy: () => outgoing('copy'),
  chat: () => outgoing('chat'),
  context: () => outgoing('context'),
  cardHelp: () => {
    const panel = sdk?.ui.getContext().surface === 'panel';
    show(
      'cardGuide',
      'Ticket in Chat',
      '<div class="readout"><i class="lamp green"></i><strong>Share a saved ticket</strong></div>' +
        '<p>' +
        (panel
          ? 'Open Review App context at the top of the panel.'
          : 'In a chat, type @Rendezvous and select the app to review its records.') +
        '</p>' +
        '<p>Choose Load records for review. Check the ticket thumbnail and version, then attach the selected record.</p>' +
        '<p class="hint">You can ask Chat to write an invitation or check your packing list. Only the public ticket goes into your draft. Nothing is sent automatically.</p>',
      button('returnShare', 'Back to ticket', 'primary'),
    );
  },
  returnShare: share,
  openShared: (b) => {
    const entry = sharedTickets[Number(b.dataset.index)];
    return versions(entry.id, entry.version);
  },
  history: list,
  open: (b) => versions(history[+b.dataset.index].id),
  version: (b) => versions(opened.id, versionList[+b.dataset.index].version),
  load: async () => {
    const versions = await store.versions(latest.id);
    if (!versions.length) return stale();
    await switchTo({ ...saved(versions[0]), previous: copy(versions[1]?.fields || {}) });
  },
  reuse: () =>
    editor({ ...empty(), fields: { ...printable(opened).fields, status: 'scheduled' } }, 'title', true),
  restore: () =>
    switchTo(
      {
        ...saved(latest),
        issued: false,
        fields: { ...opened.fields },
        previous: { ...latest.fields },
        notices: [...opened.notices],
      },
      false,
    ),
  remove: () =>
    show(
      'confirm',
      'Delete all editions?',
      '<p>This removes every local edition of ' +
        esc(opened.fields.title) +
        ', its drafts and original notices. Images and saved Chat cards are unaffected.</p>',
      button('back', 'Cancel') + button('deleteConfirm', 'Delete', 'danger'),
    ),
  forget: () =>
    show(
      'confirm',
      'Forget original notices?',
      '<p>Erase source messages for every edition. The printed fields and shared copies will remain.</p>',
      button('back', 'Cancel') + button('forgetConfirm', 'Forget', 'danger'),
    ),
  back: () => versions(opened.id, opened.version),
  deleteConfirm: () => forget(true),
  forgetConfirm: () => forget(false),
  duplicate: () => push({ ...state, id: undefined, version: 0, issued: false }, false),
};
function bind() {
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss().catch(report);
  });
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    try {
      const result = actions[b.dataset.act]?.(b);
      if (result?.catch) result.catch(report);
    } catch (err) {
      report(err);
    }
  });
  const handlers = {
    add: () => startNotice(false),
    update: actions.add,
    issue,
    new: newTicket,
    history: list,
    options: setup,
    scan: () => scanNow(),
    schedule: () => openCalendar(state, 'main'),
    proof: zoom,
    notice: () => (state.notices.length ? review() : editor(state, 'title')),
    status: review,
    edit: actions.edit,
    timeRow: () => editor(state, 'meet'),
    placeRow: () => editor(state, 'place'),
    music: toggleMusic,
    sound: () => {
      prefs.sound = !(prefs.sound !== false);
      preferences();
      sound('key');
    },
    undo: () => {
      if (prior.length) {
        const next = prior.pop();
        state = next;
        panel(state);
        persist(true);
      } else if (state.example) {
        editor(empty(), 'title', true);
      } else newTicket();
    },
  };
  for (const [id, fn] of Object.entries(handlers)) $(id).addEventListener('click', attempt(fn));
  document.addEventListener('keydown', (e) => {
    if (scanning) return;
    if (!(e.metaKey || e.ctrlKey)) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!dialog.open) issue().catch(report);
      else if (screen === 'editor') applyEdit().catch(report);
      else if (screen === 'notice') processNotice().catch(report);
    } else if (e.key === 'z' && !dialog.open && !printing) {
      e.preventDefault();
      $('undo').click();
    }
  });
  document.addEventListener('paste', (e) => {
    if (!e.clipboardData || e.defaultPrevented || printing || readOnly() || scanning) return;
    const images = Array.from(e.clipboardData.files).filter(file => file.type.startsWith('image/'));
    if (images.length && (!dialog.open || screen === 'notice' || screen === 'new')) {
      e.preventDefault();
      return pasteImage(images);
    }
    if (!dialog.open) {
      const text = e.clipboardData.getData('text/plain');
      if (text) {
        e.preventDefault();
        if (text.length > 12000) return toast('Split this notice into sections of 12,000 characters or fewer.');
        startNotice(false, text).catch(report);
      }
    }
  });
  window.addEventListener('pagehide', () => {
    if (draftTimer) persist(true);
  });
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('paused', document.hidden);
    if (document.hidden && draftTimer) persist(true);
  });
}
let sharedTickets = [];
const delivered = new Set();
async function receive(c) {
  if (!c || c.surface !== 'panel') return;
  const handoff = c.handoff;
  if (handoff && !delivered.has(handoff.id)) {
    delivered.add(handoff.id);
    sharedTickets = handoffTickets(handoff);
    if (!sharedTickets.length) return toast('No matching ticket in this selection. Check History.');
    if (working) {
      await park({ ...state, recovery: copy(working), recoveryNew: freshEditor });
      working = null;
      persist(true);
    }
    if (sharedTickets.length === 1) await versions(sharedTickets[0].id, sharedTickets[0].version);
    else
      show(
        'shared',
        'Tickets from Chat',
        sharedTickets
          .map((t, i) => {
            const f = printable(t).fields;
            return (
              '<button class="item" data-act="openShared" data-index="' +
              i +
              '"><span><strong>' +
              esc(f.title) +
              '</strong><small>' +
              esc([f.date, f.meet, f.place].filter(Boolean).join(' · ')) +
              '</small></span><b>V' +
              t.version +
              '</b></button>'
            );
          })
          .join(''),
        button('close', 'Close'),
      );
    return;
  }
  const delivery = c.browserSelection;
  if (
    delivery?.format === 'cove.browser-selection/1' &&
    supports('ui.acceptBrowserSelection') &&
    !delivered.has(delivery.id)
  ) {
    delivered.add(delivery.id);
    try {
      if (working || state.raw) await park({ ...state, recovery: working || undefined });
      const next = { ...state, raw: delivery.text, rawUpdate: false };
      await writes;
      if (await store.receive(delivery, next)) {
        state = next;
        working = null;
        rawEditor(delivery.text, false);
      }
      await sdk.ui.acceptBrowserSelection(delivery.id);
    } catch (err) {
      delivered.delete(delivery.id);
      throw err;
    }
  } else if (c.suggestedText?.text && !delivered.has('suggested')) {
    delivered.add('suggested');
    if (working) {
      await park({ ...state, recovery: working });
      working = null;
    }
    const scan = c.suggestedText.input === 'screenshot';
    await startNotice(false, scan ? joinScanLines(c.suggestedText.text) : c.suggestedText.text);
    if (scan && screen === 'notice' && !readOnly()) await processNotice(undefined, true);
  }
}
async function init() {
  $('machine').inert = true;
  if (!sdk && !document.documentElement.hasAttribute('data-offline'))
    throw new Error('The Cove SDK did not load.');
  if (sdk) await sdk.ready;
  if (sdk?.ui.getContext().composerAction === 'tickets.scan') {
    // This short-lived document must never restore, display or edit a saved draft.
    const machine = $('machine');
    machine.style.position = 'relative';
    machine.innerHTML = `
      <div class="sky" aria-hidden="true"><div class="signals"></div></div>
      <svg viewBox="0 0 230 60" aria-hidden="true">
        <path fill="#111719" d="M0 9h230v42H0z"/>
        <path fill="#db261a" d="M0 9h7v42H0z"/>
        <text x="21" y="37" fill="#fff0d1" font-family="Anton, Impact, sans-serif" font-size="18" letter-spacing="1">RENDEZVOUS</text>
        <g id="slip">
          <path fill="#fff0d1" d="M148 14h63v12a4 4 0 0 0 0 8v12h-63V34a4 4 0 0 0 0-8z"/>
          <path stroke="#171612" stroke-dasharray="2 2" d="M190 14v32"/>
          <path stroke="#db261a" stroke-width="4" d="M156 23h26"/>
          <path stroke="#171612" stroke-width="2" d="M156 30h26m-26 6h15m25-15v18m4-18v18m4-18v18"/>
        </g>
        <path stroke="#111719" stroke-width="10" d="M140 9h80M140 51h80"/>
      </svg>`;
    machine.querySelector('svg').style.cssText = 'position:relative;width:100%;height:100svh';
    if (motion()) $('slip').animate([{ transform: 'translateY(-24px)' }, { transform: 'none' }],
      { duration: 660, easing: 'steps(6, end)' });
    const scanStore = await createStore(sdk);
    setLanguage((await scanStore.getPrefs()).language);
    registerScanAction(sdk, scanStore);
    return;
  }
  setupMachine();
  panel(state, false);
  store = await createStore(sdk, ticketThumbnail);
  const draft = await store.getDraft();
  prefs = await store.getPrefs();
  setLanguage(prefs.language);
  initMusic(prefs.musicVolume, toast);
  state = draft?.fields && !draft.example ? draft : { ...sample(), raw: draft?.raw || '' };
  if (draft?.recovery) Object.assign(state, { recovery: draft.recovery, recoveryNew: draft.recoveryNew });
  const recovery = state.recovery;
  delete state.recovery;
  preferences();
  bind();
  $('machine').inert = false;
  panel(state, true, !!state.example);
  if (recovery?.fields && !readOnly()) {
    editor(recovery, '', !!state.recoveryNew);
    editorOriginal = null;
  } else if (state.raw && !readOnly()) rawEditor(state.raw);
  window.addEventListener('storage', () => {
    refreshCalendar();
    if (screen === 'share') current().catch(report);
  });
  window.addEventListener('focus', () => {
    refreshCalendar();
    if (screen === 'share') current().catch(report);
  });
  if (sdk) {
    await receive(sdk.ui.getContext());
    sdk.ui.onContextChange((c) => {
      receive(c).catch(report);
      if (!!c.phone) panel(state, false);
    });
  }
}
init().catch(() => {
  $('machine').inert = true;
  $('message').hidden = false;
  $('message').textContent = 'Rendezvous could not open its local storage. Reopen the app with storage enabled.';
});
