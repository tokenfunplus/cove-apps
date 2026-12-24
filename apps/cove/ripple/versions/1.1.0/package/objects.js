// All silhouettes use the same 1000-unit square for the bath guide and the print.
(() => {
  'use strict';
  const circle = (x, y, radius) => {
    const path = new Path2D();
    path.arc(x, y, radius, 0, 2 * Math.PI);
    return path;
  };
  const rect = (x, y, width, height, radius) => {
    const path = new Path2D();
    path.roundRect(x, y, width, height, radius);
    return path;
  };
  function blossom() {
    const joined = new Path2D();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5;
      const pt = (x, y) => [
        x * Math.cos(angle) - y * Math.sin(angle),
        x * Math.sin(angle) + y * Math.cos(angle),
      ];
      if (!i) joined.moveTo(...pt(-217.5, -299.3));
      joined.bezierCurveTo(...pt(-283, -483), ...pt(-76, -572), ...pt(0, -471));
      joined.bezierCurveTo(...pt(76, -572), ...pt(283, -483), ...pt(217.5, -299.3));
    }
    joined.closePath();
    const p = new Path2D();
    p.addPath(joined, new DOMMatrix().scale(0.948));
    return p;
  }
  const shapes = {
    fan: circle(0, 0, 500),
    bookmark: rect(-159, -500, 318, 1000, 16),
    pin: blossom(),
    lantern: new Path2D(
      'M-219 -363 C-395 -329 -500 -189 -500 0 C-500 189 -395 329 -219 363 L219 363 C395 329 500 189 500 0 C500 -189 395 -329 219 -363Z',
    ),
    case: rect(-242, -500, 484, 1000, 62),
  };
  shapes.bookmark.addPath(circle(0, -444, 15));
  shapes.case.addPath(rect(-213, -470, 228, 237, 47));

  // All six terms of a season share the same mounts. The classical mount has no term.
  function petals(count, depth, sharp = false) {
    const path = new Path2D();
    for (let i = 0; i < 240; i++) {
      const a = (i * Math.PI) / 120;
      const u = Math.abs(Math.sin((count * a) / 2));
      const r = 500 - depth * (sharp ? u : u ** 4);
      const x = Math.sin(a) * r,
        y = Math.cos(a) * r;
      if (i === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    path.closePath();
    return path;
  }

  const ginkgo = new Path2D(
    'M0 500 C-62 360 -195 231 -380 158 Q-544 103 -481 -77 ' +
      'Q-512 -224 -362 -307 Q-331 -414 -188 -406 Q-55 -477 0 -290 ' +
      'Q55 -477 188 -406 Q331 -414 362 -307 Q512 -224 481 -77 ' +
      'Q544 103 380 158 C195 231 62 360 0 500Z',
  );
  const editions = [
    {
      motif: 'blossom',
      fan: petals(5, 74),
      pin: petals(5, 164),
      bookmark: rect(-159, -500, 318, 1000, [152, 152, 52, 52]),
      lantern: new Path2D(
        'M-219 -363 C-535 -288 -545 -105 -447 0 C-545 105 -535 288 -219 363 ' +
          'H219 C535 288 545 105 447 0 C545 -105 535 -288 219 -363Z',
      ),
      enamel: ['#491225', '#8d3c50', '#d58e91', '#a5485e', '#57182a'],
      silk: ['#762c4a', '#d88394', '#ffc5bb', '#ce6679', '#aa4057', '#6c1c38', '#eca298'],
      metal: [
        '#864026',
        '#f8bd8a',
        '#b6714d',
        '#ffe9c8',
        '#ad5b35',
        '#70311d',
        '#ffb38b',
        '#fff6db',
        '#934025',
      ],
    },
    {
      motif: 'lotus',
      fan: new Path2D(
        'M0 500 C-105 442 -356 450 -445 262 Q-533 131 -466 30 ' +
          'Q-535 -113 -406 -227 Q-367 -379 -212 -383 Q-102 -492 0 -415 ' +
          'Q102 -492 212 -383 Q367 -379 406 -227 Q535 -113 466 30 ' +
          'Q533 131 445 262 C356 450 105 442 0 500Z',
      ),
      pin: petals(8, 136, true),
      bookmark: new Path2D(
        'M0 -500 Q49 -454 107 -450 Q116 -417 159 -382 V372 ' +
          'Q159 420 101 439 Q24 458 0 500 Q-24 458 -101 439 ' +
          'Q-159 420 -159 372 V-382 Q-116 -417 -107 -450 Q-49 -454 0 -500Z',
      ),
      lantern: new Path2D(
        'M-219 -363 C-334 -239 -498 -241 -498 -48 Q-498 193 -219 363 ' +
          'H219 Q498 193 498 -48 C498 -241 334 -239 219 -363Z',
      ),
      enamel: ['#0a332e', '#227366', '#83bc9e', '#2b8379', '#123a3c'],
      silk: ['#13544a', '#43a999', '#ade9c8', '#549f8c', '#267168', '#133d3d', '#60aa91'],
      metal: [
        '#957138',
        '#ffe8a8',
        '#b39654',
        '#fff4cd',
        '#c5944b',
        '#8b5f35',
        '#eec67d',
        '#fff8da',
        '#a16935',
      ],
    },
    {
      motif: 'ginkgo',
      fan: ginkgo,
      pin: ginkgo,
      bookmark: new Path2D('M-82 -500 H82 L159 -423 V435 L94 500 H-94 L-159 435 V-423Z'),
      lantern: new Path2D(
        'M-219 -363 L-482 -219 L-446 186 L-219 363 H219 L446 186 L482 -219 L219 -363Z',
      ),
      enamel: ['#431c0a', '#aa4b0c', '#edac4d', '#be6927', '#60290e'],
      silk: ['#792812', '#ea7d26', '#ffda80', '#e69f37', '#bd5720', '#8b3312', '#fcc454'],
      metal: [
        '#743611',
        '#ffdb83',
        '#ac641d',
        '#fff5b9',
        '#ad691d',
        '#78300f',
        '#f9b647',
        '#fff2b3',
        '#91491d',
      ],
    },
    {
      motif: 'snow',
      fan: new Path2D(
        'M0 -500 L316 -391 L490 -157 V157 L316 391 L0 500 L-316 391 L-490 157 V-157 L-316 -391Z',
      ),
      pin: petals(6, 112, true),
      bookmark: new Path2D(
        'M-96 -500 H96 V-472 H128 V-443 H159 V443 H128 V472 H96 V500 H-96 ' +
          'V472 H-128 V443 H-159 V-443 H-128 V-472 H-96Z',
      ),
      lantern: new Path2D(
        'M-219 -363 L-374 -287 L-437 -177 V177 L-374 287 L-219 363 ' +
          'H219 L374 287 L437 177 V-177 L374 -287 L219 -363Z',
      ),
      enamel: ['#112136', '#324c66', '#98bccc', '#557b97', '#1c324a'],
      silk: ['#19314d', '#77abba', '#d2edee', '#9ac0d0', '#557d99', '#273d5d', '#94b3c1'],
      metal: [
        '#525a69',
        '#edf6ff',
        '#8f939e',
        '#fffceb',
        '#97a8b3',
        '#47516a',
        '#ccdae6',
        '#fff',
        '#65778d',
      ],
    },
  ];
  for (const edition of editions) edition.bookmark.addPath(circle(0, -444, 15));

  function editionFor(season) {
    return Number.isInteger(season) ? editions[Math.floor(season / 6)] : undefined;
  }

  function silhouette(kind, season) {
    return editionFor(season)?.[kind] ?? shapes[kind];
  }

  function mask(kind, x, y, size, season) {
    const p = new Path2D();
    p.addPath(silhouette(kind, season), new DOMMatrix().translate(x, y).scale(size / 1000));
    return p;
  }
  function clip(ctx, kind, x, y, size, season) {
    ctx.clip(mask(kind, x, y, size, season), 'evenodd');
  }
  function guide(ctx, kind, x, y, size, season, angle) {
    const p = mask(kind, x, y, size, season);
    ctx.save();
    ctx.fillStyle = '#fffaf512';
    ctx.fill(p, 'evenodd');
    ctx.lineWidth = Math.max(size * 0.009, 2);
    ctx.strokeStyle = '#32240f77';
    ctx.stroke(p);
    ctx.lineWidth *= 0.5;
    ctx.strokeStyle = '#fffcf2f5';
    ctx.stroke(p);
    if (Number.isFinite(angle)) {
      // Trace inwards along the turn direction to keep the marker on a shaped rim.
      const ray = angle * 0.48;
      const dx = Math.sin(ray),
        dy = -Math.cos(ray);
      const face = silhouette(kind, season);
      ctx.save();
      ctx.resetTransform();
      let radius = 516;
      while (radius > 0 && !ctx.isPointInPath(face, dx * radius, dy * radius, 'evenodd')) radius -= 8;
      ctx.restore();
      const d = (size * radius) / 1000;
      const marker = circle(x + dx * d, y + dy * d, Math.max(6, size * 0.018));
      ctx.fillStyle = '#a12912';
      ctx.strokeStyle = '#ffe7b1';
      ctx.lineWidth = 2;
      ctx.fill(marker);
      ctx.stroke(marker);
    }
    ctx.restore();
  }

  const weave = new Path2D();
  for (let i = -500; i <= 500; i += 4.15) {
    const warp = Math.sin(i * 23.57) * 0.8;
    const weft = Math.cos(i * 1.7) * 0.72;
    weave.moveTo(-500, i + warp);
    weave.quadraticCurveTo(12, i + weft, 500, i - warp);
    weave.moveTo(i + weft, -500);
    weave.quadraticCurveTo(i - warp, -40, i + weft, 500);
  }

  // The light moves. Keep the weave, grain and individual threads stationary.
  function draw(g, kind, pattern, stamp, light = 0, season) {
    const edition = editionFor(season);
    const face = silhouette(kind, season);
    const L = Math.max(-1, Math.min(1, light));
    const m = g.getTransform(),
      scale = Math.hypot(m.a, m.b);
    let seed = 2837;
    const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
    const stops = (gradient, colors) => {
      colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
      return gradient;
    };
    const grad = (x, y, xx, yy, ...c) => stops(g.createLinearGradient(x, y, xx, yy), c);
    const radial = (x, y, r, ...c) => stops(g.createRadialGradient(x, y, 0, x, y, r), c);
    const gold = (x, y, xx, yy) => {
      const shift = L * Math.min(35, Math.hypot(xx - x, yy - y) * 0.13);
      if (edition) return grad(x + shift, y, xx + shift, yy, ...edition.metal);
      return grad(
        x + shift,
        y,
        xx + shift,
        yy,
        '#8f491b',
        '#ffdf96',
        '#ba783a',
        '#ffeab5',
        '#b27434',
        '#874519',
        '#f4bb61',
        '#fff2c0',
        '#8e511f',
      );
    };
    const bamboo = (r) =>
      grad(-r, 0, r, 0, '#9e5021', '#e9a654', '#ffda8f', '#e8aa5b', '#d78e3a', '#a26022', '#844114');
    const fill = (path, color) => {
      g.fillStyle = color;
      g.fill(path, 'evenodd');
    };
    const line = (path, color, width) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke(path);
    };
    const inset = (path, factor, color, width) => {
      g.save();
      g.scale(factor, factor);
      line(path, color, width);
      g.restore();
    };
    const shade = (dx, dy, blur, color, action) => {
      g.save();
      g.shadowColor = color;
      g.shadowBlur = blur * scale;
      g.shadowOffsetX = dx * scale;
      g.shadowOffsetY = dy * scale;
      action();
      g.restore();
    };
    const cast = (path, color = '#643214', depth = 1) => {
      shade(17 * depth, 30 * depth, 35 * depth, 'rgba(71,39,12,.32)', () => fill(path, color));
      shade(3 * depth, 8 * depth, 9 * depth, 'rgba(49,27,11,.38)', () => fill(path, color));
    };
    const at = (x, y, s, angle, action) => {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.scale(s, s);
      action();
      g.restore();
    };
    const gild = (path, width) => {
      line(path, '#844916', width + 2);
      line(path, gold(-350, -430, 340, 500), width);
      line(path, gold(310, -380, -370, 430), width * 0.52);
      line(path, '#fff8caac', width * 0.18);
    };
    function glaze(strength) {
      const x = L * 420 - 65;
      g.save();
      g.globalAlpha *= strength;
      fill(
        face,
        grad(
          x - 360,
          -160,
          x + 360,
          160,
          '#fff4c600',
          '#ffefba1d',
          '#ffffef24',
          '#fff3c578',
          '#fff8d70e',
          '#fcfdea19',
          '#fff8da00',
        ),
      );
      const streak = g.createLinearGradient(x - 135, -56, x + 135, 56);
      for (const [t, alpha] of [
        [0, 0],
        [0.22, 0.14],
        [0.43, 0.03],
        [0.59, 0.36],
        [0.67, 0.02],
        [1, 0],
      ])
        streak.addColorStop(t, 'rgba(255,255,247,' + alpha + ')');
      fill(face, streak);
      g.restore();
    }
    function print(type, material) {
      g.save();
      g.clip(face, 'evenodd');
      fill(face, '#faf0dc');
      if (pattern) g.drawImage(pattern, -500, -500, 1000, 1000);
      if (type === 'silk') {
        line(weave, '#5731120d', 0.9);
        g.save();
        g.translate(1.9, 1.9);
        line(weave, '#fffbe21a', 1);
        g.restore();
      }
      if (material) material();
      glaze(type === 'glass' ? 0.7 : 0.31);
      g.restore();
    }
    function seal(x, y, side, angle = 0) {
      if (!stamp || !pattern) return;
      const chars = Array.from(String(stamp).trim()).slice(0, 4);
      if (!chars.length) return;
      at(x, y, side / 100, angle - 0.024, () => {
        const square = rect(-50, -50, 100, 100, 9);
        fill(square, '#ae2612');
        line(square, '#ffe5afdb', 2.5);
        line(rect(-43, -43, 86, 86, 5), '#fff1cb', 3.2);
        const size = chars.length === 1 ? 73 : chars.length === 2 ? 46 : 39;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#fff1cb';
        g.font = 'bold ' + size + 'px "Kaiti SC","Songti SC",Georgia,serif';
        chars.forEach((ch, i) => {
          const col = chars.length === 1 ? 0 : i % 2 ? 20 : -20;
          const row = chars.length <= 2 ? 0 : i < 2 ? -20 : 20;
          g.fillText(
            ch,
            chars.length === 3 && i === 2 ? 0 : col,
            row + 2,
            chars.length === 1 ? 74 : 38,
          );
        });
      });
    }
    function bead(x, y, r, jade = false) {
      const colors = jade
        ? ['#fcfff4', '#a3d5bc', '#569775', '#2e624f', '#1e4133', '#80b897']
        : ['#ffffff', '#fff9e7', '#f7e7d0', '#d6b692', '#b49373', '#f3e1c2'];
      fill(circle(x, y, r), radial(x - r * 0.32, y - r * 0.35, r * 1.47, ...colors));
      fill(circle(x - r * 0.41, y - r * 0.42, r * 0.19), '#ffffffe6');
      fill(circle(x - r * 0.1, y - r * 0.51, r * 0.08), '#ffffffaa');
    }
    function cord(x, y, width, length) {
      for (let i = 0; i < length; i += width * 1.7) {
        const loop = new Path2D();
        loop.ellipse(
          x,
          y + i,
          width * (i % (3.4 * width) < width ? 0.55 : 1),
          width * 1.36,
          0.18,
          0,
          Math.PI * 2,
        );
        line(loop, '#864418', width * 0.68);
        line(loop, gold(x - width, 0, x + width, 0), width * 0.57);
      }
    }
    function tassel(x, y, length, color, angle = 0) {
      const threads =
        edition?.silk ??
        {
          silk: ['#99693d', '#ffe5b6', '#fff9ec', '#f3d3ad', '#fff5d4', '#ba8964', '#f2dcb9'],
          red: ['#74251a', '#d4532c', '#fc8852', '#c53922', '#b8351c', '#8c1a12', '#d3471e'],
          jade: ['#14332b', '#579085', '#93b9a2', '#457269', '#1d504a', '#183935', '#558077'],
        }[color];
      at(x, y, length / 200, angle, () => {
        const body = new Path2D('M-10 21 C-32 35 -31 128 -52 191 Q0 201 52 191 C31 128 32 35 10 21Z');
        const silk = grad(-53, 0, 53, 0, ...threads);
        shade(6, 14, 18, '#4d270c57', () => fill(body, silk));
        for (let i = 0; i < 125; i++) {
          const f = random() * 2 - 1;
          const strand = new Path2D();
          strand.moveTo(f * 10, 21);
          strand.bezierCurveTo(
            f * 31,
            37,
            f * 33 + 12 * random() - 6,
            128,
            f * 54,
            195 - f * f * 6 + random() * 6 - 3,
          );
          line(strand, i % 3 ? '#fff2ce58' : '#3916024a', 0.6 + random() * 1.9);
        }
        fill(rect(-14, 0, 28, 25, 6), gold(-14, 0, 14, 0));
        for (let i = 0; i < 5; i++) fill(rect(-15, 2 + i * 4.6, 30, 2.7, 1), silk);
      });
    }

    const enamel = (radius) => grad(-radius, 0, radius, 0, ...edition.enamel);

    // A small cloisonne fitting joins the face, its binding and the hanging cords.
    function emblem(x, y, radius, angle = 0) {
      at(x, y, radius / 50, angle, () => {
        const metal = gold(-40, -30, 34, 40);
        const backing = circle(0, 0, 46);
        cast(backing, '#382317', 0.2);
        fill(backing, edition.motif === 'ginkgo' ? '#833215' : enamel(46));
        line(backing, metal, 6);
        line(circle(0, 0, 40), '#fff8dba8', 1.3);
        const petal = (path, glaze) => {
          fill(path, glaze);
          line(path, metal, 2.7);
        };
        switch (edition.motif) {
          case 'blossom':
            for (let i = 0; i < 5; i++)
              at(0, 0, 1, (i * Math.PI * 2) / 5, () => {
                petal(
                  new Path2D('M0 0 C-25 -14 -17 -45 0 -32 C17 -45 25 -14 0 0Z'),
                  grad(0, -33, 0, 0, '#fff7ef', '#f1a8a1', '#8b123b'),
                );
                line(new Path2D('M0 -25V-7'), '#b23e39', 1.6);
              });
            bead(0, 0, 9);
            break;
          case 'lotus':
            for (const i of [-2, 2, -1, 1, 0])
              at(0, 21, 1, i * 0.58, () => {
                const tip = 52 - Math.abs(i) * 7;
                petal(
                  new Path2D(`M0 0 Q-21 -18 0 -${tip} Q21 -18 0 0Z`),
                  grad(0, -tip, 0, 0, '#f4fff0', '#8fd6bc', '#247b72'),
                );
              });
            bead(0, 20, 6);
            break;
          case 'ginkgo':
            at(0, -3, 0.072, 0.22, () => {
              fill(ginkgo, grad(-382, -186, 380, 260, '#fff1ac', '#ffce64', '#ed9a23'));
              line(ginkgo, '#ffde9a', 20);
              for (let i = -3; i <= 3; i++) {
                const k = 114 * i;
                line(new Path2D(`M0 472 Q${k / 5} 63 ${k} -261`), '#74301a8e', 11);
              }
            });
            break;
          case 'snow':
            for (let i = 0; i < 6; i++)
              at(0, 0, 1, (i * Math.PI) / 3, () => {
                const ray = new Path2D('M0 0V-34 M-10 -26 L0 -16 L10 -26');
                line(ray, metal, 5.4);
                line(ray, '#fffef7', 1.75);
              });
            bead(0, 0, 8);
        }
      });
    }

    function binding(width) {
      // The registration line follows the actual mask, even along lobes and corners.
      line(face, edition.enamel[0], width + 4);
      line(face, gold(-400, -380, 460, 340), width);
      line(face, enamel(340), width * 0.54);
      line(face, '#fff5d591', width * 0.12);
    }

    function fan() {
      at(500, 448, 0.8, 0, () => {
        const handle = rect(-21, 488, 42, 350, 10);
        cast(handle);
        fill(handle, edition ? enamel(21) : bamboo(21));
        for (let i = 0; i < 40; i++) {
          const u = (random() - 0.5) * 38;
          const grain = new Path2D();
          grain.moveTo(u, 507 + random() * 30);
          grain.lineTo(u + random() - 0.5, 730 + random() * 95);
          line(grain, i % 2 ? '#5a2b0722' : '#fff2c641', random() + 0.45);
        }
        for (const v of [532, 600, 810]) {
          fill(rect(-21.8, v, 43.6, 9, 3), gold(-21, 0, 21, 0));
          fill(rect(-20, v, 40, 2, 0.8), '#ffe9b9bb');
          fill(rect(-20, v + 8, 40, 2, 0.8), '#68341199');
        }
        cord(0, 842, 5, 37);
        if (edition) {
          bead(0, 872, 15, true);
          bead(0, 895, 11);
          tassel(0, 904, 190, 'silk', 0.08);
          // Fine wire winding and a second chain with a pearl drop.
          for (let y = 548; y <= 587; y += 6) fill(rect(-22, y, 44, 3.2, 1), gold(-22, 0, 22, 0));
          at(0, 842, 1, -0.41, () => {
            cord(0, 0, 3.6, 126);
            bead(0, 44, 8);
            bead(0, 106, 9);
            bead(0, 130, 15);
          });
        } else {
          bead(0, 883, 18);
          tassel(0, 898, 198, 'silk');
        }
        fill(rect(-23, 485, 46, 51, 6), gold(-23, 0, 23, 0));
        for (let i = 0; i < 4; i++) fill(rect(-24, 507 + 6.5 * i, 48, 2.5, 1.2), '#fff1ad99');
        if (edition) {
          cast(face, edition.enamel[0]);
          print('silk', () => line(face, '#37160832', 43));
          binding(22);
          inset(face, 0.953, gold(-410, -390, 390, 420), 3);
          inset(face, 0.944, '#fff2c091', 1.4);
          emblem(0, 487, 54);
          const autumn = edition.motif === 'ginkgo';
          seal(205, autumn ? 81 : 252, 76);
          return;
        }
        const edge = circle(0, 0, 514);
        cast(edge, '#9f6122');
        print('silk', () => {
          const border = stops(g.createRadialGradient(0, 0, 460, 0, 0, 501), [
            '#6f410b00',
            '#70400b05',
            '#45220912',
            '#3018004d',
          ]);
          fill(face, border);
        });
        line(
          circle(0, 0, 506.5),
          grad(-420, -350, 360, 420, '#efb760', '#b4702d', '#ffd78b', '#da9449', '#a76023', '#efbb6b'),
          13.1,
        );
        line(circle(0, 0, 510), '#ffeca3bd', 2.6);
        line(
          circle(0, 0, 506),
          grad(
            -190 + L * 360,
            -445,
            330 + L * 360,
            455,
            '#fffed5',
            '#ffeaa75c',
            '#fff7be',
            '#ffc97eab',
          ),
          3.2,
        );
        line(face, '#783b14c9', 2.5);
        fill(rect(-37, 493, 74, 25, 6), gold(-37, 0, 37, 0));
        for (let i = -5; i <= 5; i++) {
          const a = i * 6.4;
          line(new Path2D('M' + a + ' 493l4 25'), '#774212ab', 2.5);
          line(new Path2D('M' + (a - 2) + ' 493l4 25'), '#ffe99ac7', 2.5);
        }
        seal(249, 329, 76);
      });
    }

    function bookmark() {
      at(523, 778, 1.02, 0.14, () => {
        if (edition) {
          cast(face, edition.enamel[0]);
          print('silk');
          binding(22);
          gild(circle(0, -444, 24), 9);
          emblem(0, 436, 38);
          seal(68, 303, 81);
        } else {
          const border = rect(-175, -516, 350, 1032, 26);
          border.addPath(circle(0, -444, 15));
          cast(border);
          fill(border, gold(-160, -490, 160, 470));
          line(border, '#75411f', 1.4);
          line(rect(-171, -512, 342, 1024, 22), '#ffebbb', 2);
          print('silk');
          line(face, '#734313b8', 3.6);
          line(rect(-149, -490, 298, 980, 11), '#fff1b9da', 1.7);
          for (const sx of [-1, 1])
            for (const sy of [-1, 1]) {
              g.save();
              g.scale(sx, sy);
              const corner = new Path2D(
                'M149 439 L149 458 L116 458 L116 490 L96 490 M135 472 L135 490 M135 472 L149 472',
              );
              line(corner, '#80501874', 4);
              line(corner, '#fff1b9e6', 2);
              g.restore();
            }
          gild(circle(0, -444, 20), 10);
          seal(76, 399, 81);
        }
        const loop = new Path2D(
          'M-5 -440 C-4 -471 6 -523 -30 -559 C-74 -605 -125 -540 -185 -527 Q-205 -527 -230 -517 Q-208 -517 -174 -520 C-114 -526 -76 -584 -39 -549 C-4 -519 -16 -480 -11 -446 Q-10 -437 -5 -440',
        );
        shade(3, 5, 6, '#41200e66', () => fill(loop, edition?.enamel[1] ?? '#992d1d'));
        line(loop, edition?.silk[1] ?? '#dd6335', 1.8);
        at(-230, -517, 1, 0.32, () => {
          fill(rect(-11, -15, 22, 36, 8), bamboo(11));
          for (let i = 0; i < 4; i++) fill(rect(-13, i * 5 - 10, 26, 3, 1), '#ffd583');
          bead(0, 27, 16);
          bead(0, 65, 26, true);
          fill(rect(-12, 88, 24, 6, 2), gold(-12, 0, 12, 0));
          tassel(0, 93, 273, 'red', -0.14);
        });
      });
    }

    function pin() {
      // A hand-carved stick, cloisonne flower, jade beads and hanging silk charm.
      at(438, 334, 1, -0.185, () => {
        const rod = new Path2D('M-26 195 L26 195 Q17 995 0 1000 Q-17 995 -26 195Z');
        cast(rod, '#5a2d0b', 0.75);
        fill(
          rod,
          grad(
            -26,
            0,
            26,
            0,
            '#391812',
            '#874924',
            '#c28143',
            '#8b4f2d',
            '#632e19',
            '#442217',
            '#28110b',
          ),
        );
        line(new Path2D('M-12 303 Q-11 809 -3 966'), '#ffce7a64', 3.7);
        fill(rect(-28, 204, 56, 129, 12), gold(-28, 0, 28, 0));
        for (let i = 0; i < 6; i++) {
          const v = 290 + i * 9;
          fill(rect(-29, v, 58, 6, 3), bamboo(29));
        }
        for (let i = 0; i < 2; i++) fill(rect(-25, 353 + i * 12, 50, 5, 2), gold(-24, 0, 24, 0));
        const twig = new Path2D('M-8 295 Q123 228 182 155 Q209 133 258 160 M-5 271 Q-125 275 -200 144');
        gild(twig, 9);
        for (const [x, y, a] of [
          [-85, 244, -1],
          [-124, 218, -1.5],
          [72, 257, 2],
          [146, 194, 1.25],
          [184, 160, 1.7],
        ]) {
          at(x, y, 1, a, () => {
            const leaf = new Path2D('M0 0 Q-59 -60 0 -125 Q59 -60 0 0');
            cast(leaf, '#9a541f', 0.42);
            fill(
              leaf,
              edition
                ? gold(-26, -10, 28, -70)
                : grad(-27, 0, 27, 0, '#a25b23', '#edbd64', '#fff0af', '#c27b2e', '#f8c77b'),
            );
            for (let i = 0; i < 8; i++) {
              const y = -14 - i * 11;
              const w = 24 * Math.sin((Math.PI * (i + 1)) / 10);
              line(
                new Path2D('M-' + w + ' ' + (y - 14) + 'L0 ' + y + 'l' + w + ' -14'),
                '#6c36107d',
                1.7,
              );
            }
          });
        }
        if (edition) bead(-200, 144, 12);
        cord(252, 163, 5, 12);
        at(252, 178, 1, 0.17, () => {
          cord(0, 0, 5.3, 251);
          for (let i = 0; i < 3; i++) bead(0, 25 + i * 82, 14, i === 1);
          bead(0, 248, 17);
          bead(0, 285, 26, true);
          tassel(0, 309, 232, 'jade');
        });
        at(0, 0, 0.537, 0, () => {
          cast(face);
          print('glass', () =>
            fill(
              face,
              radial(
                0,
                0,
                505,
                edition?.motif === 'ginkgo' ? '#33210805' : '#33210850',
                '#331b030b',
                '#fff4d402',
                '#fff0b927',
                '#4d2d0930',
              ),
            ),
          );
          gild(face, 23);
          inset(face, 0.942, '#ffdda4dd', 3.5);
          if (edition) {
            const autumn = edition.motif === 'ginkgo';
            if (autumn) {
              g.save();
              g.clip(face);
              for (let i = -5; i <= 5; i++) {
                const ray = new Path2D(`M0 456 Q${i * 32} -126 ${i * 116} -433`);
                line(ray, '#85411457', 6);
                line(ray, '#fff0bca6', 2.8);
              }
              g.restore();
            } else {
              const count = edition.motif === 'snow' ? 6 : edition.motif === 'lotus' ? 8 : 5;
              for (let i = 0; i < count; i++) {
                at(0, 0, 1, ((i + 0.5) * Math.PI * 2) / count, () => {
                  const rib = new Path2D('M0 90 Q46 182 0 320');
                  line(rib, '#55281a63', 8);
                  line(rib, gold(48, 118, -30, 347), 4);
                  bead(0, 319, 12);
                });
              }
            }
            emblem(0, autumn ? 305 : 0, autumn ? 86 : 113);
            seal(196, autumn ? 7 : 145, 106, 0.185);
            return;
          }
          for (let j = 0; j < 5; j++) {
            at(0, 0, 1, j * Math.PI * 0.4, () => {
              const seam = new Path2D('M0 -80 Q-83 -240 -202 -277');
              line(seam, '#56350c85', 9);
              line(seam, '#ffc962', 4.5);
              line(
                new Path2D('M-35 -62 Q-60 -105 -85 -128 M0 -65 V-176 M35 -62 Q60 -105 85 -128'),
                '#ffda7c',
                4,
              );
              for (const [u, v] of [
                [-85, -128],
                [0, -176],
                [85, -128],
              ])
                fill(circle(u, v, 9), gold(u - 7, v - 9, u + 6, v + 8));
            });
          }
          gild(circle(0, 0, 73), 17);
          bead(0, 0, 66);
          seal(225, 154, 108, 0.185);
        });
      });
    }

    function lantern() {
      const cap = (y, dir) => {
        g.save();
        g.translate(0, y);
        g.scale(1, dir);
        const rim = gold(-250, 0, 245, 18);
        fill(
          rect(-232, -52, 464, 55, 11),
          edition
            ? enamel(232)
            : grad(
                -232,
                0,
                232,
                0,
                '#351712',
                '#803927',
                '#ad5937',
                '#7d3a25',
                '#491914',
                '#863d25',
                '#260f09',
              ),
        );
        if (edition) {
          for (let i = -5; i <= 5; i++) {
            at(i * 39, -29, 1, 0, () => {
              line(new Path2D('M-19 0L0 -13L19 0L0 13Z'), rim, 2.7);
              fill(circle(0, 0, 4), rim);
            });
          }
        } else
          for (let i = -9; i <= 9; i++) {
            const fret = new Path2D();
            fret.moveTo(i * 23 - 11.5, -41);
            fret.lineTo(i * 23 - 11.5, -14);
            fret.lineTo(i * 23 + 6, -14);
            fret.lineTo(i * 23 + 6, -32);
            fret.lineTo(i * 23 - 3, -32);
            fret.lineTo(i * 23 - 3, -24);
            line(fret, rim, 3.3);
          }
        for (const v of [-56, -9]) {
          fill(rect(-248, v, 496, 13, 6), rim);
          fill(rect(-246, v + 1, 492, 2.6, 1), '#fff3b8b8');
          fill(rect(-246, v + 10, 492, 3, 1), '#5b2f155e');
        }
        g.restore();
      };
      at(500, 623, 0.84, 0, () => {
        const loop = new Path2D('M-187 -416 Q-202 -505 -27 -633 Q0 -653 27 -633 Q202 -505 187 -416');
        shade(8, 12, 13, '#5f2a1266', () => line(loop, '#6e2317', 14));
        line(loop, edition?.enamel[1] ?? '#c04124', 9);
        line(loop, edition?.silk[1] ?? '#f87747', 2.8);
        const body = new Path2D(face);
        body.rect(-230, -411, 460, 47);
        body.rect(-230, 364, 460, 48);
        cast(body, '#52240b', 1.46);
        print('silk', () => {
          const glow = radial(
            -42 + L * 110,
            -34,
            543,
            '#fff6b79c',
            '#ffce5d53',
            '#ffb13d36',
            '#97460127',
            '#35110094',
          );
          fill(face, glow);
          for (let j = -27; j <= 27; j++) {
            const rib = new Path2D();
            rib.moveTo(-510, j * 13.5);
            rib.quadraticCurveTo(0, j * 12.2 + 16, 510, j * 13.5);
            line(rib, '#5b1f0554', 3);
            line(rib, '#ffebb889', 1.6);
          }
          const extent = edition ? 544 : 592;
          for (let j = -5; j <= 5; j++) {
            const f = Math.sin((j * Math.PI) / 11);
            const frame = new Path2D();
            frame.moveTo(219 * f, -363);
            if (edition?.motif === 'ginkgo') {
              frame.lineTo(482 * f, -219);
              frame.lineTo(446 * f, 186);
              frame.lineTo(219 * f, 363);
            } else if (edition?.motif === 'snow') {
              frame.lineTo(374 * f, -287);
              frame.lineTo(437 * f, -177);
              frame.lineTo(437 * f, 177);
              frame.lineTo(374 * f, 287);
              frame.lineTo(219 * f, 363);
            } else {
              frame.bezierCurveTo(extent * f, -298, extent * f, 298, 219 * f, 363);
            }
            line(frame, '#64330942', 11);
            line(frame, '#d2a46182', 6.5);
            line(frame, '#fff6bf9e', 2.5);
          }
          fill(
            face,
            grad(
              0,
              -364,
              0,
              364,
              '#42230592',
              '#7c330d15',
              '#fff1bc00',
              '#fff1bc00',
              '#cf7d2611',
              '#32130099',
            ),
          );
        });
        line(face, '#86451d94', 4);
        if (edition) binding(12);
        cap(-363, 1);
        cap(363, -1);
        if (edition) {
          emblem(0, -390, 43);
          emblem(0, 391, 43);
          for (const side of [-1, 1]) {
            at(side * 183, 414, 1, -side * 0.05, () => {
              cord(0, 0, 4.5, 90);
              bead(0, 38, 10);
              bead(0, 86, 15, true);
              tassel(0, 99, 151, 'silk');
            });
          }
        }
        cord(0, 423, 6, 47);
        bead(0, 470, 21, true);
        fill(rect(-18, 488, 36, 12, 4), gold(-18, 0, 18, 0));
        tassel(0, 499, 329, 'red');
        seal(201, 202, 78);
      });
    }

    function phoneCase() {
      at(500, 698, 1.205, 0, () => {
        if (edition) {
          const tie = new Path2D('M226 116 Q321 52 320 143 Q277 177 242 137');
          shade(5, 8, 8, '#5c2c2055', () => line(tie, edition.enamel[0], 6.8));
          line(tie, gold(270, 86, 319, 146), 3.5);
          at(320, 139, 1, -0.055, () => {
            cord(0, 0, 4.2, 138);
            bead(0, 17, 11);
            emblem(0, 68, 37);
            bead(0, 123, 13, true);
            tassel(0, 136, 162, 'silk', 0.09);
          });
        }
        const shell = rect(-264, -522, 528, 1044, 84);
        shell.addPath(rect(-196, -453, 194, 203, 31));
        cast(shell, '#453321');
        fill(shell, gold(-240, -510, 260, 500));
        line(shell, '#693d1c', 2);
        line(rect(-260, -518, 520, 1036, 79), '#fff6ca', 2.5);
        for (const [x, y, h] of [
          [-265, -334, 43],
          [-265, -248, 78],
          [-265, -153, 78],
          [265, -237, 139],
        ]) {
          fill(rect(x - 4, y, 8, h, 3), gold(x, y, x, y + h));
        }
        const interior = rect(-256, -514, 512, 1028, 75);
        interior.addPath(rect(-200, -457, 202, 211, 36));
        fill(
          interior,
          edition
            ? enamel(264)
            : grad(-264, 0, 264, 0, '#141817', '#554738', '#252922', '#383a33', '#212624', '#151612'),
        );
        print('glass', () => {
          fill(
            face,
            grad(-242, 0, 242, 0, '#6f5138a1', '#fdd48600', '#fffad600', '#fff2ac00', '#44271084'),
          );
          const band = L * 400;
          fill(
            face,
            grad(-180, band - 300, 210, band + 200, '#fffada00', '#fffff525', '#ffffff04', '#fff8dc00'),
          );
          line(face, '#36170566', 10);
          line(face, '#fffada80', 5);
        });
        gild(face, 4);
        const lens = rect(-206, -463, 214, 223, 41);
        line(lens, '#1c1e1e', 12);
        line(lens, gold(-200, -470, 7, -240), 9);
        line(lens, '#fff2cead', 2.2);
        if (edition) {
          const frame = rect(-225, -482, 450, 964, 44);
          line(frame, gold(-225, -482, 225, 482), 2);
          emblem(-171, 407, 37, -0.15);
        }
        seal(151, 393, 62);
      });
    }

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const render = { fan, bookmark, pin, lantern, case: phoneCase };
    render[kind]();
    g.restore();
  }

  window.RippleArt = { draw, guide, clip };
})();
