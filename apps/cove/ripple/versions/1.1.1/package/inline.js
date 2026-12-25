(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const select = $('#select'),
    use = $('#use');
  let previous = '',
    height = 0;
  function show(item) {
    const zh = item.detail?.endsWith(' · zh');
    document.documentElement.lang = zh ? 'zh-Hans' : 'en';
    $('h1').textContent = item.label;
    const data = item.content.split('\n');
    const colors =
      data.find((row) => /^(#[0-9a-f]{6} ){2,4}#[0-9a-f]{6}$/i.test(row))?.split(' ') || [];
    const list =
      item.previews ?? (item.thumbnail ? [{ image: item.thumbnail, label: item.label }] : []);
    const images = list.filter((p) => /^data:image\/(webp|png);base64,/.test(p.image)).slice(0, 2);
    function draw(which) {
      $('#art').replaceChildren();
      images.forEach(({ image, label }, i) => {
        if (which !== -1 && i !== which) return;
        const img = document.createElement('img');
        img.src = image;
        img.alt = label;
        $('#art').append(img);
      });
      $('nav').replaceChildren();
      if (images.length > 1)
        for (const [i, text] of [zh ? '合裱' : 'Pair', ...images.map((p) => p.label)].entries()) {
          const b = document.createElement('button');
          b.textContent = text;
          b.setAttribute('aria-pressed', i - 1 === which);
          b.onclick = () => draw(i - 1);
          $('nav').append(b);
        }
    }
    draw(-1);
    $('#pigments').replaceChildren(
      ...colors.map((c) => {
        const dot = document.createElement('i');
        dot.style.backgroundColor = c;
        dot.title = c;
        return dot;
      }),
    );
    $('p').textContent = images.length ? '' : data[0];
    use.hidden = true;
    const last = data.at(-1);
    if (last.startsWith('Ripple/1 ') && cove.supports('ui.openPanelWithDraft')) {
      const text = last.slice(9);
      try {
        Recipe.parseBase(JSON.parse(text));
      } catch {
        return;
      }
      use.textContent = zh ? '从这池开始' : 'Use this bath';
      use.hidden = false;
      use.onclick = async () => {
        try {
          if (!(await cove.ui.openPanelWithDraft(text)).ok) throw Error();
        } catch {
          $('p').textContent = zh ? '暂时无法打开工作台。' : 'Could not open the studio.';
        }
      };
    }
  }
  function refresh(ctx) {
    const rows = ctx.snapshot?.items || [],
      key = JSON.stringify(rows);
    if (key === previous) return;
    previous = key;
    select.hidden = rows.length < 2;
    if (!rows.length) {
      $('#art').replaceChildren();
      $('nav').replaceChildren();
      $('#pigments').replaceChildren();
      use.hidden = true;
      use.onclick = null;
      select.replaceChildren();
      $('h1').textContent = 'Ripple';
      $('p').textContent = ctx.snapshot?.text || '';
      return;
    }
    select.replaceChildren(...rows.map(({ label }, i) => new Option(label, i)));
    select.onchange = () => show(rows[select.selectedIndex]);
    show(rows[0]);
  }
  cove.ready
    .then(() => {
      refresh(cove.ui.getContext());
      cove.ui.onContextChange(refresh);
      if (cove.supports('ui.setInlineHeight'))
        new ResizeObserver(() => {
          const h = Math.ceil($('main').getBoundingClientRect().height);
          if (height !== h) {
            height = h;
            cove.ui.setInlineHeight(h).catch(() => {});
          }
        }).observe($('main'));
    })
    .catch(() => {
      $('p').textContent = 'Could not open this print.';
    });
})();
