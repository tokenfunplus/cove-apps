(() => {
  const levels = ['Classic', 'Ink only', 'Upside down', 'Spotlight', 'Speed round'];
  const seconds = i => i === levels.length - 1 ? 15 : 30;
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function answers(card) {
    // A themed deck can reuse a translated built-in prompt on the other screen.
    const canonical = !card.aliases.length && globalThis.puzzles?.find(item => item.word === card.word);
    return [card.word,...(canonical?.aliases || card.aliases)];
  }
  function correct(card, text) {
    const expected = answers(card).map(normalize);
    return !!normalize(text) && expected.includes(normalize(text));
  }

  // Local vision models sometimes wrap their guess in a short sentence.
  function recognized(card, text) {
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const answer = words.slice(0, 30).join(' ');
    return answers(card).some(item => {
      const token = item.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(' ');
      if (!token) return false;
      return (' ' + answer + ' ').includes(' ' + token + ' ') ||
        (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token) && answer.includes(token));
    });
  }

  function shuffle(items) {
    const deck = items.slice();
    for (let i = deck.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function points(time, hints, streak) {
    return Math.max(10, 50 + Math.ceil(time) * 2 + Math.min(5, streak) * 10 - 25 * hints);
  }

  function canvasContext(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / 900, 0, 0, canvas.height / 600, 0, 0);
    ctx.clearRect(0, 0, 900, 600);
    return ctx;
  }

  function still(strokes, phone = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 600;
    const ctx = canvasContext(canvas);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 900, 600);
    SketchPad.paint(ctx, strokes);
    return canvas.toDataURL(phone ? 'image/jpeg' : 'image/png', 0.88);
  }

  // A single path-length timeline for built-in puzzles and the player's own ink.
  function timeline(strokes, level = 0) {
    let travel = 0;
    const paths = strokes.map(stroke => {
      const distances = stroke.points.map(([x,y], i, pts) => {
        const [a,b] = pts[i-1] || [x,y];
        travel += i === 0 ? 18 : Math.hypot(x-a,y-b);
        return travel;
      });
      return { ...stroke, distances, color: level === 1 && stroke.color !== '#ffffff' ? '#262442' : stroke.color };
    });
    return pct => {
      const drawn = [];
      for (const path of paths) {
        const n = path.distances.findIndex(d => d > travel * pct);
        if (n === 0) break;
        if (n === -1) drawn.push(path);
        else {
          const pts = path.points.slice(0, n);
          const a = path.distances[n-1], b = path.distances[n];
          const fraction = (travel * pct - a) / (b - a);
          pts.push(pts.at(-1).map((c,i) => c + fraction * (path.points[n][i] - c)));
          drawn.push({...path, points:pts});
          break;
        }
      }
      return drawn;
    };
  }

  // Return a disposer so that redraws, swaps and closed previews cancel playback.
  function replay(canvas, strokes, level, animate, onDone) {
    let raf, cursor, lastTime;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at = timeline(strokes,level);
    const paper = canvas.parentElement;
    const light = paper.querySelector('.light');
    if (animate && !reduced) {
      cursor = document.createElement('div');
      cursor.className = 'nib';
      paper.append(cursor);
    }
    const spot = (x, y) => {
      if (!light) return;
      light.style.setProperty('--x', x + '%');
      light.style.setProperty('--y', y + '%');
    };
    function move(e) {
      const rect = canvas.getBoundingClientRect();
      spot((e.clientX - rect.left) * 100 / rect.width, (e.clientY - rect.top) * 100 / rect.height);
    }
    if (light) {
      light.hidden = level !== 3;
      if (level === 3) canvas.addEventListener('pointermove', move);
    }
    canvas.classList.toggle('inverted', level === 2);
    const duration = level === 4 ? 3200 : 6500;
    function render(t) {
      if (lastTime === undefined) lastTime = t;
      const pct = cursor ? Math.min(1, (t - lastTime) / duration) : 1;
      const drawn = at(pct);
      SketchPad.paint(canvasContext(canvas), drawn);
      if (pct < 1) {
        const [x, y] = drawn.at(-1)?.points.at(-1) || strokes[0]?.points[0] || [450, 300];
        const u = level === 2 ? 100 - x / 9 : x / 9;
        const v = level === 2 ? 100 - y / 6 : y / 6;
        cursor.style.left = u + '%';
        cursor.style.top = v + '%';
        spot(u,v);
        raf = requestAnimationFrame(render);
      } else {
        cursor?.remove();
        spot(50, 50);
        onDone?.();
      }
    }
    render(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      cursor?.remove();
      canvas.removeEventListener('pointermove', move);
    };
  }

  globalThis.Play = {levels, seconds, correct, recognized, normalize, shuffle, points, canvasContext, still, replay, timeline};
})();
