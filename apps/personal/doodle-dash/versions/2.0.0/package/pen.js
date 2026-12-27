(() => {
  const WIDTH = 900, HEIGHT = 600, LIMIT = 48000;
  const clamp = (value, max) => Math.max(0, Math.min(max, Math.round(value)));
  const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

  // Keep a short straight run as two points without losing pressure changes.
  function straight([ax, ay, ap], [bx, by, bp], [cx, cy, cp]) {
    if (bp && (Math.abs(bp - ap) > 4 || Math.abs(cp - bp) > 4)) return false;
    const dx = cx - ax, dy = cy - ay;
    const length = Math.hypot(dx, dy);
    return length <= 24 && (bx - ax) * (cx - bx) + (by - ay) * (cy - by) >= 0
      && Math.abs((bx - ax) * dy - (by - ay) * dx) < 0.8 * length;
  }

  // The same seeded tile is used for live ink, a paired screen and replay.
  // Crayon skips in streaks while chalk leaves scattered powder.
  const textures = new Map();
  function texture(ctx, color, brush) {
    const key = color + brush;
    if (textures.has(key)) return textures.get(key);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 80;
    const g = tile.getContext('2d');
    g.fillStyle = color;
    g.fillRect(0, 0, 80, 80);
    let seed = 41;
    const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 2300; i++) {
      g.globalAlpha = noise() ** 0.6;
      const x = noise() * 80, y = noise() * 80;
      if (brush === 'crayon') g.fillRect(x, y, 1 + noise() * 5, 0.4 + noise());
      else g.fillRect(x, y, 2.3 * noise(), 1 + noise() * 2);
    }
    const pattern = ctx.createPattern(tile, 'repeat');
    if (textures.size > 20) textures.clear();
    textures.set(key, pattern);
    return pattern;
  }

  function line(ctx, points, width) {
    const [x, y, pressure] = points[0];
    const weight = p => p ? width * (0.35 + p * 0.0125) : width;
    if (points.length === 1) {
      ctx.beginPath();
      ctx.arc(x, y, weight(pressure) / 2, 0, 2 * Math.PI);
      ctx.fill();
      return;
    }
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 1; i < points.length; ++i) {
      const [px, py, p] = points[i];
      const [nx, ny] = points[i + 1] || points[i];
      const mx = (px + nx) / 2, my = (py + ny) / 2;
      if (i + 1 === points.length) ctx.lineTo(px, py);
      else ctx.quadraticCurveTo(px, py, mx, my);
      // Ordinary paths, including the puzzle deck, remain one smooth stroke.
      if (pressure) {
        ctx.lineWidth = weight((p + points[i-1][2]) / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(mx, my);
      }
    }
    if (!pressure) ctx.stroke();
  }

  function paintStroke(ctx, {color, width, points, brush}) {
    const draw = (ink, size, opacity) => {
      ctx.globalAlpha = opacity;
      ctx.fillStyle = ctx.strokeStyle = ink;
      line(ctx, points, size);
    };
    if (brush === 'neon') {
      draw(color, width * 2.5, 0.10);
      draw(color, width * 1.55, 0.26);
      draw(color, width, 1);
      draw('#ffffff', width * 0.36, 0.95);
    } else if (brush === 'chalk' || brush === 'crayon') {
      const wax = brush === 'crayon';
      draw(texture(ctx, color, brush), width * (wax ? 1.25 : 1.65), wax ? 1 : 0.85);
      draw(color, width * (wax ? 0.96 : 1.17), wax ? 0.24 : 0.13);
    } else draw(color, width, 1);
  }

  globalThis.SketchPad = class SketchPad {
    static paint(ctx, strokes) {
      ctx.save();
      ctx.lineJoin = ctx.lineCap = 'round';
      for (const stroke of strokes) {
        if (!stroke.points.length) continue;
        paintStroke(ctx, stroke);
        if (stroke.mirror) {
          // Reflect at paint time so a mirror costs one undo step and no extra coordinates.
          ctx.save();
          ctx.translate(WIDTH, 0);
          ctx.scale(-1, 1);
          paintStroke(ctx, stroke);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    constructor(canvas, onChange) {
      this.canvas = canvas;
      this.onChange = onChange;
      const scale = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1));
      canvas.width = Math.round(WIDTH * scale);
      canvas.height = Math.round(HEIGHT * scale);
      this.ctx = canvas.getContext('2d');
      this.ctx.scale(canvas.width / WIDTH, canvas.height / HEIGHT);
      this.previousTouchAction = canvas.style.touchAction;
      canvas.style.touchAction = 'none';
      this.tool('#202336', 10);
      this.load([]);

      this.events = new AbortController();
      const listen = (type, handler) => canvas.addEventListener(type, handler, {signal:this.events.signal});
      listen('contextmenu', event => event.preventDefault());
      listen('pointerdown', event => this.start(event));
      listen('pointermove', event => this.move(event));
      listen('pointerup', event => this.end(event));
      listen('pointercancel', event => this.end(event));
      listen('lostpointercapture', event => this.end(event));
    }

    get canUndo() { return this.past.length > 0; }
    get canRedo() { return this.future.length > 0; }
    // Includes the mirror, texture, pressure and first coordinates of a new stroke.
    get full() { return this.bytes + 96 >= LIMIT; }

    tool(color, width, mirror = false, brush = 'marker', pressure = true) {
      if (typeof color !== 'string' || !/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(color) || !Number.isFinite(width)) {
        throw new TypeError('Choose a hex color and a numeric brush size.');
      }
      this.pressure = pressure;
      this.marker = {color, width:Math.max(1, clamp(width, 100)), ...(mirror && {mirror:true})};
      if (['crayon','chalk','neon'].includes(brush)) this.marker.brush = brush;
    }

    position(event, rect, pressure) {
      const point = [
        clamp((event.clientX - rect.left) * WIDTH / rect.width, WIDTH),
        clamp((event.clientY - rect.top) * HEIGHT / rect.height, HEIGHT),
      ];
      if (pressure) point.push(event.pressure > 0 ? Math.max(1, clamp(event.pressure * 100, 100)) : pressure);
      return point;
    }

    start(event) {
      const touch = event.pointerType === 'touch';
      if (this.pair) {
        this.pair.cancel = true;
        return;
      }
      if (touch && this.pending?.pointerType === 'touch' && this.pointer !== event.pointerId && !this.sampling) {
        // Neither finger has painted yet. Retire both contacts before changing history.
        this.canvas.setPointerCapture(event.pointerId);
        this.pair = new Map([[this.pointer,this.pending],[event.pointerId,event]]);
        this.pair.start = this.pending.timeStamp;
        this.pointer = this.pending = null;
        clearTimeout(this.hold);
        return;
      }
      if (this.pointer != null || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      this.canvas.setPointerCapture(event.pointerId);
      this.pointer = event.pointerId;
      if (!touch && !this.sample) return this.begin(event);
      // Delay just the stationary dot. Movement starts the line at its original position.
      this.pending = event;
      if (this.sample) this.hold = setTimeout(() => {
        this.sampling = true;
        this.sample(event);
      }, 440);
    }

    begin(event) {
      clearTimeout(this.hold);
      this.pending = null;
      if (this.full) return;
      const force = this.pressure && event.pointerType === 'pen' ? 50 : 0;
      const point = this.position(event, this.canvas.getBoundingClientRect(), force);
      this.commit([...this.strokes, {...this.marker, points:[point]}]);
    }

    move(event) {
      if (this.pair?.has(event.pointerId)) {
        if (distance(event, this.pair.get(event.pointerId)) > 12) this.pair.cancel = true;
        return;
      }
      if (event.pointerId !== this.pointer) return;
      if (this.sampling) return this.sample(event);
      if (this.pending) {
        if (distance(this.pending, event) < 4 && event.type !== 'pointerup') return;
        this.begin(this.pending);
      }
      if (this.full) return;
      const samples = event.getCoalescedEvents?.();
      const rect = this.canvas.getBoundingClientRect();
      const points = this.strokes.at(-1).points;
      let changed = false;
      for (const sample of samples?.length ? samples : [event]) {
        if (this.full) break;
        const last = points.at(-1);
        const point = this.position(sample, rect, last[2]);
        const span = Math.hypot(point[0] - last[0], point[1] - last[1]);
        if (span === 0 || (span < 3 && event.type !== 'pointerup')) continue;
        if (points.length >= 2 && straight(points.at(-2), last, point)) {
          this.bytes -= JSON.stringify(points.pop()).length + 1;
        }
        points.push(point);
        this.bytes += JSON.stringify(point).length + 1;
        changed = true;
      }
      if (changed) {
        if (!this.frame) this.frame = requestAnimationFrame(() => this.render());
        this.onChange();
      }
    }

    end(event) {
      const id = event.pointerId;
      if (this.pair?.has(id)) {
        if (event.type !== 'pointerup' || distance(event, this.pair.get(id)) > 12) this.pair.cancel = true;
        this.pair.delete(id);
        if (!this.pair.size) {
          const undo = !this.pair.cancel && event.timeStamp - this.pair.start < 450;
          this.pair = null;
          if (undo) this.undo();
        }
        return;
      }
      if (this.pointer !== id) return;
      if (event.type === 'pointerup') this.move(event);
      this.finish();
    }

    finish() {
      clearTimeout(this.hold);
      const ids = this.pair ? [...this.pair.keys()] : [this.pointer];
      this.pointer = this.pair = this.pending = null;
      if (this.sampling) this.sample(null);
      this.sampling = false;
      for (const id of ids) {
        if (id != null && this.canvas.hasPointerCapture(id)) this.canvas.releasePointerCapture(id);
      }
    }

    render() {
      this.frame = null;
      this.ctx.clearRect(0, 0, WIDTH, HEIGHT);
      SketchPad.paint(this.ctx, this.strokes);
    }

    replace(strokes, notify = true) {
      const data = JSON.stringify(strokes);
      if (!Array.isArray(strokes) || data.length >= LIMIT || /[^\x00-\x7f]/.test(data)) {
        throw new RangeError('Drawing exceeds the sketch pad limit.');
      }
      this.strokes = strokes;
      this.bytes = data.length;
      if (this.frame) cancelAnimationFrame(this.frame);
      this.render();
      if (notify) this.onChange();
    }

    // Each action shares the previous, now finished strokes by reference.
    commit(strokes) {
      const previous = this.strokes;
      this.replace(strokes, false);
      this.past.push(previous);
      if (this.past.length > 64) this.past.shift();
      this.future = [];
      this.onChange();
    }

    load(strokes) {
      this.finish();
      this.past = [];
      this.future = [];
      this.replace(strokes, false);
    }

    clear() {
      this.finish();
      if (this.strokes.length) this.commit([]);
    }

    undo() {
      this.finish();
      if (!this.canUndo) return;
      this.future.push(this.strokes);
      this.replace(this.past.pop());
    }

    redo() {
      this.finish();
      if (!this.canRedo) return;
      this.past.push(this.strokes);
      this.replace(this.future.pop());
    }

    destroy() {
      this.finish();
      this.events.abort();
      if (this.frame) cancelAnimationFrame(this.frame);
      this.canvas.style.touchAction = this.previousTouchAction;
    }
  };
})();
