import { readPair, comparison } from './reports.js';
import { simulate } from './climate.js';
import { languages, translator } from './words.js';

const words = {
  gauges: ['Readings', '观测值', '観測値', '관측값'],
  inputs: ['Conditions', '实验条件', '実験条件', '실험 조건'],
  trial: ['Trial B', '试调 B', 'B を試す', 'B 실험'],

  reverse: ['Reverse wind', '反转风向', '風向きを逆に', '바람 뒤집기'],
  reset: ['Reset B', '还原 B', 'B を戻す', 'B 초기화'],
  restore: ['Open saved pair', '打开原始对照', '元の実験を開く', '원본 열기'],
  continue: ['Continue trial', '继续试调', '試行を続ける', '실험 이어서 하기'],
  open: ['Open app', '打开应用', 'アプリを開く', '앱 열기'],

  invalid: [
    'This comparison could not be read. Review the original numbers in the Chat attachment.',
    '无法读取这组对照。你仍可在聊天附件里查看原始读数。',
    '比較データを読み込めません。チャットの添付資料で元の数値をご確認ください。',
    '비교 데이터를 읽을 수 없어요. 채팅 첨부 자료에서 원래 수치를 확인하세요.',
  ],
  failed: [
    'The panel did not open. Your trial is still here. Try opening the pair again.',
    '未能打开侧栏。试调设置还在，可以重试。',
    'パネルを開けませんでした。試した値は残っています。もう一度開いてください。',
    '패널을 열지 못했어요. 실험 값은 그대로예요. 다시 열어 보세요.',
  ],
};
const codes = Object.keys(languages);
const card = document.getElementById('card');
let saved,
  trial,
  lang = 'en',
  mode = 'gauges',
  busy = false;
let lastSnapshot,
  lastHeight = 0;
const t = (key) => words[key]?.[codes.indexOf(lang)] ?? translator(lang)(key);
const button = (key, extra = '') =>
  `<button type="button" class="report-btn" data-act="${key}" ${extra}>${t(key)}</button>`;
const $ = (id) => document.getElementById(id);
const modified = () => trial.wind !== saved.b.wind || trial.height !== saved.b.height;

function display() {
  const changed = modified();
  const view = { ...saved, lang, b: trial, rb: changed ? simulate(trial) : saved.rb };
  $('card-report').innerHTML = comparison(view);
  $('trial-reading').textContent = trial.height + ' m';
  $('trial-height').value = trial.height;
  $('card-action').dataset.changed = String(changed);
  card.querySelector('[data-act="reset"]').disabled = !changed;
  const next = card.querySelector('[data-act="continue"]');
  if (next) next.disabled = !changed;
  selectMode();
}

// Switch only the visible data layer. The two diagrams and controls stay mounted.
function selectMode() {
  $('card-report').dataset.mode = mode;
  for (const key of ['gauges', 'inputs']) {
    card.querySelector('[data-act="' + key + '"]').setAttribute('aria-pressed', String(mode === key));
  }
}

function render() {
  document.documentElement.lang = lang;
  const transfer = cove.supports('ui.openPanelWithDraft');
  card.innerHTML = `
    <div class="report-card-head">
      ${saved ? button('gauges') + button('inputs') : ''}
      <button type="button" class="report-btn report-language" data-act="language"
        aria-expanded="false" aria-label="${t('language')}" aria-controls="card-languages">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
        ${lang.toUpperCase()}
      </button>
    </div>
    <div id="card-languages" hidden>${codes
      .map(
        (code) =>
          `<button class="report-btn" type="button" lang="${code}" data-lang="${code}" aria-pressed="${code === lang}">${languages[code]}</button>`,
      )
      .join('')}</div>
    ${
      saved
        ? `
      <div id="card-report" aria-live="polite"></div>
      <div id="card-action">
        <div class="report-trial">
          <b>${t('trial')}</b>
          <label for="trial-height">${t('height')}</label>
          <input type="range" id="trial-height" min="100" max="700" step="5">
          <output for="trial-height" id="trial-reading"></output>
        </div>
        <div class="report-btns">${button('reverse')}${button('reset')}</div>
        <div class="report-btns">
          ${transfer ? button('restore') + button('continue', 'disabled') : cove.supports('ui.openPanel') ? button('open') : ''}
        </div>
      </div>`
        : '<p>' + t('invalid') + '</p>'
    }
    <div id="card-alert" role="status"></div>`;
  if (saved) display();
  document.body.dataset.ready = 'yes';
}

function context({ snapshot }) {
  const fingerprint = JSON.stringify(snapshot || null);
  if (fingerprint === lastSnapshot) return;
  lastSnapshot = fingerprint;
  saved = readPair(snapshot);
  trial = { ...saved?.b };
  if (saved) lang = saved.lang;
  mode = 'gauges';
  render();
}

card.addEventListener('input', (event) => {
  if (event.target.id !== 'trial-height') return;
  trial.height = event.target.valueAsNumber;
  display();
});

function dismissLanguages() {
  $('card-languages').hidden = true;
  card.querySelector('[data-act="language"]').setAttribute('aria-expanded', 'false');
}

for (const event of ['pointerdown', 'focusin']) {
  card.addEventListener(event, ({ target }) => {
    if (!target.closest('#card-languages, [data-act="language"]')) dismissLanguages();
  });
}

card.addEventListener('keydown', (event) => {
  if ($('card-languages').hidden) return;
  if (
    event.target.dataset.lang &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
  ) {
    event.preventDefault();
    const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? codes.length - 1
          : (codes.indexOf(event.target.dataset.lang) + step + codes.length) % codes.length;
    card.querySelector('[data-lang="' + codes[next] + '"]').focus();
    return;
  }
  if (event.key !== 'Escape') return;
  event.preventDefault();
  dismissLanguages();
  card.querySelector('[data-act="language"]').focus();
});

card.addEventListener('click', async (event) => {
  const target = event.target.closest('button');
  if (!target || busy) return;
  const { act, lang: code } = target.dataset;
  if (act === 'language') {
    const menu = $('card-languages');
    menu.hidden = !menu.hidden;
    target.setAttribute('aria-expanded', String(!menu.hidden));
    if (!menu.hidden) menu.querySelector('[aria-pressed=true]').focus();
  } else if (codes.includes(code)) {
    lang = code;
    render();
    card.querySelector('[data-act="language"]').focus();
  } else if (act === 'gauges' || act === 'inputs') {
    mode = act;
    selectMode();
  } else if (act === 'reverse' || act === 'reset') {
    if (act === 'reverse') trial.wind *= -1;
    else trial = { ...saved.b };
    display();
    if (target.disabled) card.querySelector('[data-act="reverse"]').focus();
  } else if (act === 'restore' || act === 'continue' || act === 'open') {
    $('card-alert').textContent = '';
    busy = true;
    target.setAttribute('aria-busy', 'true');
    try {
      const result =
        act === 'open'
          ? await cove.ui.openPanel()
          : await cove.ui.openPanelWithDraft(act === 'restore' ? 'original' : JSON.stringify(trial));
      if (!result?.ok) $('card-alert').textContent = t('failed');
    } catch {
      $('card-alert').textContent = t('failed');
    } finally {
      busy = false;
      target.removeAttribute('aria-busy');
    }
  }
});

await cove.ready;
context(cove.ui.getContext());
cove.ui.onContextChange(context);
if (cove.supports('ui.setInlineHeight')) {
  new ResizeObserver(() => {
    const height = Math.min(600, Math.max(120, Math.ceil(card.getBoundingClientRect().height)));
    if (lastHeight !== height) {
      lastHeight = height;
      cove.ui.setInlineHeight(height).catch(() => {});
    }
  }).observe(card);
}
