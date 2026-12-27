(() => {
  const { $, game, tool, toast, esc } = Dash;
  const colors = {Ink:'#202336',Red:'#ff5d56',Orange:'#ffad27',Green:'#18b987',
    Blue:'#4285f4',Violet:'#8650e6',Pink:'#ff78b9'};
  const brushes = ['Marker','Crayon','Chalk','Neon'];
  let color = colors.Ink, size = 10, brush = 'marker', pressure = true;
  const corners = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/></svg>';
  const tools = () => `<div class="palette">
    <div class="colors">${Object.entries(colors).map(([name,hex]) =>
      `<button title="${name}" aria-label="${name}" data-color="${hex}" style="--swatch:${hex}"></button>`).join('')}
      <button class="spectrum" title="More colors" aria-label="More colors" aria-expanded="false">+</button>
    </div>
    <div class="brushes">
      <button class="brush-menu" title="Brush settings" aria-label="Brush settings" aria-expanded="false">${icon('pen')}</button>
      <button class="size" aria-label="Change brush size" title="Change brush size"><i></i></button>
      ${tool('mirror','Mirror ink','mirror')}${tool('erase','Eraser','erase')}${tool('undo','Undo','undo')}${tool('redo','Redo','redo')}${tool('clear','Clear','clear')}
      <button class="expand-pad" title="Full screen" aria-label="Full screen" aria-pressed="false">${corners}</button>
    </div>
    <div class="studio-menu" hidden>
      <div class="brush-samples">${brushes.map(name =>
        `<button data-brush="${name.toLowerCase()}"><canvas width="160" height="64"></canvas>${name}</button>`).join('')}
      </div>
      <label class="line-width">Size <input type="range" min="2" max="44" aria-label="Brush width"><output></output></label>
      <div class="studio-extras">
        <label><input type="checkbox">Pen pressure</label>
        <button class="picker" aria-label="Choose custom ink color">Color</button>
        <button class="apply-ink gold">Done</button>
      </div>
    </div>
  </div>`;

  function attach(strokes, onChange, prompt = '') {
    const canvas = $('.paper canvas');
    const surface = canvas.closest('.pad');
    const paper = canvas.parentElement;
    const tip = document.createElement('span');
    tip.className = 'studio-tip';
    tip.textContent = 'Two-finger tap to undo · Hold to pick color';
    paper.append(tip);
    const overlay = paper.querySelector('.overlay');
    const palette = surface.querySelector('.palette');
    const menu = palette.querySelector('.studio-menu');
    const sizeInput = menu.querySelector('input[type=range]');
    const force = menu.querySelector('input[type=checkbox]');
    const expand = palette.querySelector('.expand-pad');
    const header = document.createElement('div');
    const timer = surface.querySelector('#time');
    const labels = {vision:'Cove',pass:'Pass',skip:'Reveal'};
    const actions = Object.keys(labels).filter(key => game.querySelector('aside [data-act='+key+']'));
    header.className = 'studio-header';
    header.innerHTML = `<button class="back-pad" title="Exit full screen" aria-label="Exit full screen">${icon('close')}</button>
      <b data-word>${esc(prompt || $('aside .word')?.textContent || 'Sketch pad')}</b>
      ${actions.map(key => `<button data-forward="${key}" class="gold">${labels[key]}</button>`).join('')}`;
    surface.prepend(header);
    const loupe = document.createElement('span');
    loupe.className = 'ink-loupe';
    loupe.hidden = true;
    surface.append(loupe);

    let mirror = false, erasing = false, full = false;
    const pad = new SketchPad(canvas, () => {
      update();
      onChange(pad.strokes);
    });
    pad.load(strokes);
    const {signal} = pad.events;
    force.checked = pressure;
    function update() {
      palette.querySelector('[data-act=undo]').disabled = !pad.canUndo;
      palette.querySelector('[data-act=redo]').disabled = !pad.canRedo;
      palette.querySelector('[data-act=clear]').disabled = !pad.strokes.length;
      for (const btn of header.querySelectorAll('[data-forward]')) {
        btn.disabled = !pad.strokes.length && btn.dataset.forward !== 'skip';
      }
      overlay.textContent = pad.full ? 'Pad full! Undo or clear to keep drawing.' : 'Draw here';
      overlay.hidden = !!pad.strokes.length && !pad.full;
    }
    function select() {
      pad.tool(erasing ? '#ffffff' : color, erasing ? Math.max(35,size*2) : size, mirror,
        erasing ? 'marker' : brush, pressure);
      paper.classList.toggle('mirror',mirror);
      palette.style.setProperty('--paint',color);
      palette.querySelector('[data-act=mirror]').setAttribute('aria-pressed',mirror);
      palette.querySelector('[data-act=erase]').setAttribute('aria-pressed',erasing);
      for (const btn of palette.querySelectorAll('[data-color],[data-brush]')) {
        btn.setAttribute('aria-pressed',!erasing && (color === btn.dataset.color || brush === btn.dataset.brush));
      }
      const custom = !Object.values(colors).includes(color);
      palette.querySelector('.spectrum').setAttribute('aria-pressed',!erasing && custom);
      palette.querySelector('.size i').style.width = size + 'px';
      sizeInput.value = size;
      menu.querySelector('output').textContent = size;
      canvas.style.cursor = erasing ? 'cell' : 'crosshair';
      if (menu.hidden || menu.dataset.preview === color) return;
      menu.dataset.preview = color;
      for (const swatch of menu.querySelectorAll('canvas')) {
        const ctx = swatch.getContext('2d');
        ctx.clearRect(0,0,160,64);
        SketchPad.paint(ctx,[{color,brush:swatch.parentElement.dataset.brush,width:18,
          points:[[17,41],[57,5],[100,58],[143,19]]}]);
      }
    }
    function settings(open) {
      menu.hidden = !open;
      for (const btn of palette.querySelectorAll('[aria-expanded]')) btn.setAttribute('aria-expanded',open);
      if (open) select();
    }
    function focusBoard(open) {
      if (open === full) return;
      pad.finish();
      settings(false);
      full = open;
      document.documentElement.classList.toggle('studio-open',open);
      surface.classList.toggle('studio-full',open);
      expand.setAttribute('aria-pressed',open);
      const label = open ? 'Exit full screen' : 'Full screen';
      expand.title = label;
      expand.setAttribute('aria-label',label);
      if (timer) {
        if (open) header.querySelector('b').after(timer);
        else surface.querySelector('.bar').append(timer);
      }
      (open ? header.querySelector('.back-pad') : expand).focus({preventScroll:true});
    }

    // A hue grid works inside the phone sandbox without a native color window.
    const tints = ['#613b29','#98472b','#d48047','#f2bf86','#fedfb2','#fff1d3','#f7f3e6','#c7c6c3',
      '#94283c','#ec3746','#ee7542','#efab16','#feed36','#a3de40','#46c755','#198157',
      '#004d72','#167fb7','#05b7d0','#44e7cf','#7aabff','#5964d6','#392379','#6228b8',
      '#6a223b','#b43191','#da42da','#f4aaf0','#fca0aa','#a39dcc','#737c92','#414352'];
    function toggleTints() {
      let shades = menu.querySelector('.tints');
      if (!shades) {
        shades = document.createElement('div');
        shades.className = 'tints';
        shades.innerHTML = tints.map(hex => `<button data-color="${hex}" style="--swatch:${hex}" aria-label="Ink ${hex}"></button>`).join('');
        menu.prepend(shades);
      } else shades.remove();
      menu.classList.toggle('show-tints',!!menu.querySelector('.tints'));
      menu.querySelector('.picker').textContent = menu.classList.contains('show-tints') ? 'Brushes' : 'Color';
    }
    function toggleMenu(tints) {
      const same = menu.classList.contains('show-tints') === tints;
      if (!same) toggleTints();
      settings(menu.hidden || !same);
    }

    // A stationary contact becomes an eyedropper. It never enters drawing history.
    pad.sample = event => {
      if (!event) { loupe.hidden = true; return; }
      const rect = canvas.getBoundingClientRect();
      const [x,y] = pad.position(event,rect);
      const px = Math.min(canvas.width-1,Math.floor(x*canvas.width/900));
      const py = Math.min(canvas.height-1,Math.floor(y*canvas.height/600));
      const [r,g,b,a] = pad.ctx.getImageData(px,py,1,1).data;
      const blank = a < 12 || (r === 255 && g === 255 && b === 255);
      loupe.style.left = Math.max(28,Math.min(innerWidth-28,event.clientX)) + 'px';
      loupe.style.top = Math.max(72,event.clientY) + 'px';
      loupe.hidden = false;
      loupe.style.background = blank ? '#fff' : `rgb(${r} ${g} ${b})`;
      loupe.textContent = blank ? '+' : '';
      if (event.type !== 'pointerup') return;
      if (blank) toggleMenu(true);
      else {
        color = '#' + [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('');
        erasing = false;
        select();
      }
    };
    sizeInput.oninput = () => { size = Number(sizeInput.value); select(); };
    force.onchange = () => { pressure = force.checked; select(); };
    header.onclick = e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      focusBoard(false);
      if (btn.dataset.forward) game.querySelector('aside [data-act='+btn.dataset.forward+']')?.click();
    };
    palette.onclick = e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn === expand) return focusBoard(!full);
      if (btn.matches('.brush-menu,.spectrum')) return toggleMenu(btn.matches('.spectrum'));
      if (btn.matches('.picker')) return toggleTints();
      if (btn.matches('.apply-ink')) return settings(false);
      if (btn.dataset.color) {
        erasing = false;
        color = btn.dataset.color;
        settings(false);
      }
      if (btn.dataset.brush) { brush = btn.dataset.brush; erasing = false; }
      if (btn.matches('.size')) size = size === 10 ? 21 : size === 21 ? 5 : 10;
      if (btn.dataset.act === 'erase') erasing = !erasing;
      if (btn.dataset.act === 'mirror') {
        mirror = !mirror;
        toast(mirror ? 'Mirror ink! Draw both sides at once.' : 'Mirror ink off');
      }
      if (['undo','redo','clear'].includes(btn.dataset.act)) pad[btn.dataset.act]();
      select();
    };
    document.addEventListener('pointerdown', e => {
      if (!palette.contains(e.target)) settings(false);
    },{signal,capture:true});
    document.addEventListener('keydown', e => {
      if (Dash.dialog.open || e.isComposing) return;
      if (e.key === 'Escape') {
        if (!menu.hidden) settings(false);
        else focusBoard(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input,textarea')) {
        e.preventDefault();
        e.shiftKey ? pad.redo() : pad.undo();
      }
    },{signal});
    signal.addEventListener('abort',()=> {
      focusBoard(false);
      palette.onclick = header.onclick = null;
    });
    update(); select();
    return pad;
  }
  Dash.paint = {tools, attach};
})();
