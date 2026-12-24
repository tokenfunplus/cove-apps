(() => {
  'use strict';
  const { t } = Labels;
  const { canvas, compose } = RipplePrint;
  // Build the editor with the actual bath seed. Repainting the small sample
  // never touches the live simulation or the undo stack.
  function mix({ bath, ink, apply, ui }) {
    const { make, button, modal, row } = ui;
    const next = Recipe.base(
      -2,
      bath.w,
      bath.h,
      false,
      bath.colors.length === 5
        ? [...bath.colors]
        : [bath.colors[0], bath.colors[1], '#fff0d2', '#bf4623', bath.colors[2]],
    );
    next.seed = bath.seed;
    const colors = next.colors;
    let selected = ink;
    const preview = canvas(480, Math.round((480 * next.h) / next.w));
    preview.className = 'sample';
    const pigments = make('div', null, 'custom-wells');
    const field = make('div', null, 'color-field');
    const hex = make('input');
    hex.id = 'hex';
    hex.setAttribute('aria-label', t('hex'));
    hex.maxLength = 7;
    hex.spellcheck = false;
    hex.autocomplete = 'off';
    const picker = make('input');
    picker.type = 'color';
    picker.id = 'picker';
    picker.setAttribute('aria-label', t('colour'));
    const invalid = make('p', t('invalidHex'));
    invalid.setAttribute('role', 'alert');
    field.append(picker, hex);
    modal('custom', preview, make('p', t('mixHint')), pigments, field, invalid);
    const confirm = row('mixApply', () => apply(next), 'button');
    row('back', ui.back);
    const repaint = () => {
      if (!preview.isConnected) return;
      // The initial marbling is evaluated in normalized space.
      const sim = new Lacquer(preview.width, preview.height, colors, next.seed);
      preview.getContext('2d').drawImage(sim.canvas, 0, 0);
    };
    function choose(index) {
      selected = index;
      hex.value = picker.value = colors[index];
      invalid.hidden = true;
      confirm.disabled = false;
      [...pigments.children].forEach((el, i) => el.setAttribute('aria-pressed', i === index));
    }
    function well(index) {
      const b = pigments.children[index];
      b.style.setProperty('--paint', colors[index]);
      b.title = b.ariaLabel = t('ink') + ' ' + (index + 1) + ' ' + colors[index];
    }
    colors.forEach((_, i) => {
      pigments.append(button('', () => choose(i), 'well'));
      well(i);
    });
    let timeout;
    function update() {
      const color = hex.value.trim().replace(/^#/, '').toLowerCase();
      const valid = /^[\da-f]{6}$/.test(color);
      invalid.hidden = valid;
      confirm.disabled = !valid;
      if (!valid) return;
      picker.value = colors[selected] = '#' + color;
      well(selected);
      clearTimeout(timeout);
      timeout = setTimeout(repaint, 85);
    }
    hex.oninput = update;
    picker.oninput = () => {
      hex.value = picker.value;
      update();
    };
    choose(next.colors.length === bath.colors.length ? selected : 0);
    repaint();
  }
  function poster({ work, patterns, save, ui }) {
    const { make, modal, button, row } = ui;
    const c = canvas(540, 720);
    c.className = 'player';
    const bar = make('div', null, 'seg themes');
    let selected = 'paper';
    function redraw(theme) {
      selected = theme;
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === theme));
      RipplePoster.draw(c, work, patterns, theme, Labels.lang);
    }
    for (const theme of ['paper', 'ink']) {
      const b = button(t(theme === 'paper' ? 'paper' : 'inkPaper'), () => redraw(theme), '');
      b.dataset.theme = theme;
      bar.append(b);
    }
    modal('poster', c, bar);
    row(
      'exportPoster',
      () => {
        const out = canvas(1440, 1920);
        RipplePoster.draw(out, work, patterns, selected, Labels.lang);
        save(out, 'poster-' + selected);
      },
      'button',
    );
    redraw(selected);
  }
  function remount({ work, patterns, apply, ui }) {
    const { make, button, modal } = ui;
    const grid = make('div', null, 'grid');
    for (const kind of Recipe.kinds) {
      const b = button(t(kind), () => apply(kind), 'pick');
      const c = canvas(240, 336);
      compose(c, { ...work, kind }, patterns, 'one');
      b.dataset.kind = kind;
      b.setAttribute('aria-pressed', kind === work.kind);
      b.prepend(c);
      grid.append(b);
    }
    modal('remount', grid, make('p', t('remountHint')));
  }
  window.RippleStudio = { mix, poster, remount };
})();
