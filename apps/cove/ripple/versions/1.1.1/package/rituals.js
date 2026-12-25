(() => {
  'use strict';
  const { t, icon } = Labels;
  const { canvas, object } = RipplePrint;
  const { day, base, daily } = Recipe;
  const { personal, couple, clean, term, edition } = RippleCalendar;
  const db = RippleStore;
  const { describe } = RippleImpressions;

  function create({ ui, content, pop, swatches, getWork, apply, notify, phone, poster }) {
    const { make, button, row, modal } = ui;
    const colors = (values, cls = 'swatches') => {
      const strip = make('div', null, cls);
      swatches(strip, values);
      return strip;
    };
    function mix(palette) {
      const { w, h } = getWork().bath;
      return { ...base(-2, w, h, false, palette.colors), seed: palette.seed };
    }
    function start(bath, meta = {}) {
      pop.close();
      apply(bath, meta);
    }
    // Compose actual transfers for the seasonal and two-name previews.
    function sample(bath, season, pair = false) {
      const c = canvas(760, 342);
      c.className = 'edition-preview';
      const g = c.getContext('2d');
      const sim = new Lacquer(520, 354, bath.colors, bath.seed);
      const size = 310;
      RipplePrint.paper(g, c.width, c.height);
      const wash = g.createLinearGradient(0, 0, c.width, 0);
      wash.addColorStop(0, bath.colors[0] + '24');
      wash.addColorStop(0.6, '#fff8de11');
      wash.addColorStop(1, bath.colors.at(-2) + '18');
      g.fillStyle = wash;
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#b88a4d51';
      g.lineWidth = 1.2;
      for (const r of [273, 280]) {
        g.beginPath();
        g.arc(400, 300, r, 0, Math.PI * 2);
        g.stroke();
      }
      for (const k of pair ? [0, 1] : [0, 1, 2]) {
        const tex = canvas(318, 318);
        tex.getContext('2d').drawImage(sim.canvas, 36 + k * 72, 20, size, size, 0, 0, 318, 318);
        const kind = pair ? 'fan' : ['bookmark', 'fan', 'lantern'][k];
        const x = pair ? [279, 486][k] : [143, 370, 607][k];
        g.save();
        g.shadowColor = '#241004aa';
        g.shadowBlur = 25;
        g.shadowOffsetY = 12;
        object(
          g,
          x,
          173,
          kind === 'fan' ? 0.258 : 0.212,
          pair ? (k ? -0.27 : 0.27) : [0.12, -0.12, 0.04][k],
          kind,
          tex,
          '',
          0,
          season,
        );
        g.restore();
      }
      return c;
    }
    function seasonal() {
      const now = term(day());
      const pick = edition(now, Labels.lang);
      const bath = base(-2, getWork().bath.w, getWork().bath.h, false, pick.colors);
      const season = t(['spring', 'summer', 'autumn', 'winter'][Math.floor(now / 6)]);
      const cap = make('div', null, 'edition-caption');
      cap.append(make('small', season + '  ·  ' + pick.label), make('strong', pick.title));
      modal('seasons', sample(bath, now), cap, colors(pick.colors), make('p', t('seasonalHint')));
      row(
        'trySeason',
        () => {
          if (term(day()) !== now) return seasonal();
          start(bath, { season: now });
        },
        'button',
      );
      row('palette', ui.back);
    }
    function romance() {
      const pair = make('div', null, 'names');
      const fields = ['nameA', 'nameB'].map((k) => {
        const label = make('label', t(k)),
          field = make('input');
        field.id = k;
        field.maxLength = 30;
        field.autocomplete = 'off';
        field.spellcheck = false;
        label.append(field);
        pair.append(label);
        return field;
      });
      const mark = make('label', t('addSeals')),
        box = make('input');
      box.type = 'checkbox';
      box.id = 'use-names';
      mark.prepend(box);
      const preview = make('div', null, 'duo-preview');
      const pigments = colors([]);
      const current = getWork().bath;
      preview.append(sample(current, undefined, true));
      modal('romance', preview, pair, pigments, make('p', t('duetEnter')), mark);
      const confirm = row(
        'duetStart',
        () => {
          const names = fields.map((f) => clean(f.value));
          const palette = couple(...names);
          if (!palette) return;
          const stamps = names.map((n) => (box.checked ? [...n].slice(0, 4).join('') : ''));
          start(mix(palette), { pair: true, kind: 'fan', stamps, duet: true });
          fields.forEach((f) => (f.value = ''));
        },
        'button',
      );
      let timer;
      function refresh() {
        const palette = couple(...fields.map((f) => f.value));
        confirm.disabled = !palette;
        clearTimeout(timer);
        swatches(pigments, palette?.colors ?? current.colors);
        timer = setTimeout(() => {
          if (preview.isConnected && pop.open)
            preview.replaceChildren(sample(palette ? mix(palette) : current, undefined, true));
        }, 110);
      }
      for (const f of fields) {
        f.oninput = refresh;
        f.onkeydown = (e) => {
          if (!e.isComposing && e.key === 'Enter') {
            e.preventDefault();
            if (f === fields[0]) fields[1].focus();
            else confirm.click();
          }
        };
      }
      confirm.disabled = true;
      swatches(pigments, current.colors);
      content.append(make('p', t('duetHint')));
    }
    function card(title, info, pigments, heading) {
      const slip = make('div', null, 'verse-card');
      const rule = make('div', null, 'between');
      rule.append(make('span', heading), make('span', info.serial));
      slip.append(rule, make('strong', title), make('p', info.verse));
      if (info.bond) slip.append(make('em', info.bond));
      slip.append(colors(pigments), make('small', info.motif));
      return slip;
    }
    function story(work, patterns) {
      const info = describe(work, patterns, Labels.lang);
      const heading =
        work.season !== undefined
          ? edition(work.season, Labels.lang).label
          : work.fortune
            ? t('personal')
            : t(work.pair ? 'pair' : work.kind);
      const date = work.fortune || day(work.created);
      modal('story', card(work.title, info, work.bath.colors, heading + ' · ' + date));
      if (work.pair) {
        const pair = make('div', null, 'names motifs');
        for (let k = 0; k < 2; k++) {
          const one = describe({ ...work, pair: false }, [patterns[k]], Labels.lang);
          const side = make('div');
          side.append(make('small', t(k ? 'right' : 'left')), make('strong', one.motif));
          pair.append(side);
        }
        content.append(pair);
      }
      row(work.pair ? 'pairPhoto' : 'poster', poster, 'button');
      if (work.fortune) row('history', () => history(() => story(work, patterns)));
    }
    async function history(back = today) {
      const list = make('div', null, 'journal');
      modal('history', list);
      row('back', back);
      try {
        const date = day();
        for (let i = 0; i < 7; i++) {
          if (!pop.open || !list.isConnected) return;
          const d = new Date(Date.parse(date) - 86400000 * i).toISOString().slice(0, 10);
          const entry = await db.journal(d);
          if (!entry?.slip) continue;
          const info = entry.slip.lines[Labels.lang];
          list.append(card(info.title, info, personal(d, entry.seed).colors, d));
        }
        if (!list.children.length) list.append(make('p', t('noHistory')));
      } catch {
        list.append(make('p', t('galleryError')));
      }
    }
    async function today() {
      const date = day();
      const section = make('div', null, 'day-panel');
      modal('luck', section);
      const launch = row(
        'startLuck',
        async () => {
          if (day() !== date) return today();
          launch.disabled = true;
          try {
            const saved = await db.journal(date, base().seed);
            if (!section.isConnected || !pop.open) return;
            if (day() !== date) return today();
            const bath = mix(personal(date, saved.seed));
            if (getWork().fortune === date && saved.seed === getWork().bath.seed && !saved.slip) {
              pop.close();
              return;
            }
            start(bath, saved.slip ? {} : { fortune: date });
          } catch {
            launch.disabled = false;
            notify('storeError');
            pop.close();
          }
        },
        'button',
      );
      launch.disabled = true;
      row('history', () => history());
      const shared = row('startDaily', () => start(base(-1, getWork().bath.w, getWork().bath.h)));
      shared.append(colors(daily(date)));
      content.append(make('p', t('dateHint')));
      try {
        const saved = await db.journal(date);
        if (!section.isConnected || !pop.open) return;
        const selected = saved && personal(date, saved.seed);
        if (saved?.slip) {
          const info = saved.slip.lines[Labels.lang];
          section.append(card(info.title, info, selected.colors, date));
          launch.textContent = t('returnLuck');
        } else {
          const hint = make('div', null, 'day-front');
          const title = make('strong', date);
          const flower = make('span');
          flower.innerHTML = icon('petal');
          hint.append(flower, title, make('small', edition(term(date), Labels.lang).label));
          section.append(hint);
          if (selected) section.append(colors(selected.colors));
          section.append(make('p', t(selected ? 'dailyLater' : 'dailyHint')));
          if (selected) launch.textContent = t('pendingLuck');
        }
        const writable = !db.readOnly;
        if (!writable) section.append(make('p', t('readOnly')));
        else if (phone()) section.append(make('p', t('dailyPhone')));
        launch.disabled = !writable;
      } catch {
        section.append(make('p', t('galleryError')));
      }
    }
    async function seal(work, patterns) {
      if (!work.fortune) return;
      if (day() !== work.fortune) {
        notify('luckPast');
        return;
      }
      try {
        const lines = [0, 1].map((lang) => describe(work, patterns, lang));
        const entry = await db.journal(work.fortune, work.bath.seed, { lines });
        if (!entry?.slip) notify('slipFailed');
        else if (entry.slip.lines[0].serial === lines[0].serial) notify('dailySaved', 3200);
      } catch {
        notify('slipFailed');
      }
    }
    return { seasonal, romance, today, story, seal };
  }
  window.RippleRituals = { create };
})();
