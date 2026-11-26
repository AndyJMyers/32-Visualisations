window.Temperance = (() => {
  const forms = [['pour', 'The Perfect Pour'], ['supper', "The Alchemist's Supper"], ['worlds', 'Between Two Worlds'], ['whisky', 'Whisky and Rain'], ['mean', 'The Golden Mean']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const palettes = [['#102c43', '#796279', '#efcf91'], ['#251b31', '#61434e', '#f4c88b'], ['#183c59', '#ab9a92', '#b7f5e1'], ['#1b293c', '#755042', '#edbe7a'], ['#101d32', '#314358', '#e4d5a4']];
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const wrap = (x, n) => x - Math.floor(x / n) * n;
  function oval(c, colour, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau); c.fillStyle = colour; c.fill();
  }
  function line(c, colour, pts, width = 2) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function poly(c, colour, pts) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function glow(c, x, y, r, colour, alpha = .3) {
    c.save(); c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, colour + '00');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function cubic(points, t) {
    const s = 1 - t;
    return [0, 1].map(k => s ** 3 * points[0][k] + 3 * s * s * t * points[1][k] + 3 * s * t * t * points[2][k] + t ** 3 * points[3][k]);
  }
  function stream(c, points, t, colour, width, energy = 0) {
    const g = c.createLinearGradient(...points[0], ...points[3]); g.addColorStop(0, colour + '66'); g.addColorStop(.5, '#fff1c9'); g.addColorStop(1, colour + '99');
    c.beginPath(); c.moveTo(...points[0]); c.bezierCurveTo(...points[1], ...points[2], ...points[3]);
    c.strokeStyle = g; c.lineWidth = width; c.stroke();
    for (let i = 0; i < 42; i++) {
      const f = wrap(t * .19 + i / 42, 1), [x, y] = cubic(points, f);
      const spread = Math.sin(i * 7.3 + t) * width * .5;
      oval(c, i % 4 ? colour : '#fff9dd', x + spread, y, .75 + energy * 1.1, 1.5 + energy * 1.8, f * 3);
    }
  }
  function cup(c, x, y, s, angle, level, colour = '#c6a765') {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(angle);
    const g = c.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#695e61'); g.addColorStop(.4, '#e5d2aa'); g.addColorStop(.6, colour); g.addColorStop(1, '#786955');
    c.beginPath(); c.moveTo(-23, -49); c.quadraticCurveTo(-20, -15, 0, -12); c.quadraticCurveTo(20, -15, 23, -49); c.closePath();
    c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.fillStyle = colour; c.fillRect(-30, -15 - 30 * level, 60, 34); c.restore();
    oval(c, '#f1dbb1', 0, -49, 23, 4);
    oval(c, '#668d9366', 0, -49, 19, 2);
    line(c, '#c4b28e', [[0, -13], [0, 10]], 4); oval(c, '#c4b28e', 0, 12, 20, 4);
    for (let i = -1; i <= 1; i++) oval(c, '#f7e5be', i * 9, -32, 1.7, 2.5);
    c.restore();
    return [x + Math.sin(angle) * 49 * s, y - Math.cos(angle) * 49 * s];
  }
  function face(c, t, hair = '#ccb78d', glasses = false) {
    oval(c, hair, 0, -174, 22, 29); oval(c, '#dcc9b4', 0, -172, 17, 24);
    c.beginPath(); c.moveTo(-19, -178); c.quadraticCurveTo(-19, -211, 18, -184); c.quadraticCurveTo(2, -193, -19, -178); c.fillStyle = hair; c.fill();
    const blink = t % 5.3 < .16;
    for (const side of [-1, 1]) {
      line(c, '#6b6370', [[side * 5, -179], [side * 12, -180]], 1.2);
      if (!blink) oval(c, '#485568', side * 8 + Math.sin(t * .3), -173, 1.6, 2);
      else line(c, '#485568', [[side * 5, -172], [side * 11, -172]], 1);
      if (glasses) { c.beginPath(); c.ellipse(side * 8, -174, 7, 5, 0, 0, tau); c.strokeStyle = '#5a6470'; c.lineWidth = 1; c.stroke(); }
    }
    line(c, '#aa8f81', [[0, -173], [3, -165], [0, -164]], 1);
    c.beginPath(); c.moveTo(-5, -158); c.quadraticCurveTo(0, -154, 6, -159); c.strokeStyle = '#9c6d70'; c.lineWidth = 1.5; c.stroke();
  }
  function angel(c, x, y, size, t, bass, hands = [[-88, -108], [88, -108]], wings = true) {
    c.save(); c.translate(x, y); c.scale(size, size);
    if (wings) {
      for (const side of [-1, 1]) for (let i = 0; i < 11; i++) {
        const lift = Math.sin(t * .5) * 10 + bass * 7;
        c.beginPath(); c.moveTo(side * 19, -132);
        c.bezierCurveTo(side * 53, -197 - lift, side * (137 - i * 7), -219 + i * 8 - lift, side * (116 - i * 5), -114 + i * 2);
        c.quadraticCurveTo(side * 56, -90, side * 19, -132); c.fillStyle = i % 2 ? '#93b6c64a' : '#e6ceb350'; c.fill();
      }
    }
    const cloth = c.createLinearGradient(-44, -120, 35, 0); cloth.addColorStop(0, '#b4cbd0'); cloth.addColorStop(.5, '#f0e1ca'); cloth.addColorStop(1, '#637d90');
    const sway = Math.sin(t * .7) * 6;
    c.beginPath(); c.moveTo(-24, -143); c.quadraticCurveTo(-43, -107, -22, -78);
    c.lineTo(-56 + sway, 4); c.quadraticCurveTo(0, 20, 54 + sway, 4); c.lineTo(21, -79); c.quadraticCurveTo(42, -110, 24, -143); c.closePath(); c.fillStyle = cloth; c.fill();
    for (let i = -2; i <= 2; i++) line(c, '#e8cc8e88', [[i * 8, -76], [i * 18 + sway, 3]], 1);
    line(c, '#c3a66e', [[-24, -79], [24, -79]], 3);
    line(c, '#dcc9b4', [[0, -146], [0, -153]], 9); face(c, t);
    for (const [i, side] of [-1, 1].entries()) {
      const target = hands[i];
      line(c, '#e5daca', [[side * 23, -134], [side * 52, -106], target], 8);
      oval(c, '#dcc9b4', ...target, 6, 5);
    }
    oval(c, '#e5ce8a', 0, -209, 26, 2.8);
    c.restore();
  }
  function hill(c, X, Y, base, t, colour, amp = 40) {
    const pts = [[-X, Y]];
    for (let i = 0; i <= 36; i++) pts.push([-X + i * X / 18, base + Math.sin(i * .22 + t) * amp]);
    pts.push([X, Y]); poly(c, colour, pts);
  }
  function pour(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .58, s = Math.min(1.35, X / 145), exchange = .5 + .25 * Math.sin(t * .45);
    oval(c, '#d7c8a3', X * .58, -Y * .48, 44, 44);
    hill(c, X, Y, Y * .32, t * .025, '#344f6399'); hill(c, X, Y, floor, t * .02 + 1, '#324455', 18);
    for (const side of [-1, 1]) {
      c.beginPath(); c.ellipse(side * X * .63, floor - 83, X * .20, Y * .58, side * .14, Math.PI, tau);
      c.strokeStyle = '#d7bd8d44'; c.lineWidth = 2; c.stroke();
    }
    c.save(); c.translate(0, floor); c.scale(s, s);
    const left = [-87, -103 + Math.sin(t * .6) * 14], right = [87, -107 - Math.sin(t * .6) * 14];
    angel(c, 0, 0, 1, t, bass, [left, right]);
    const a = cup(c, ...left, .8, -.34 - Math.sin(t * .45) * .16, exchange, '#e4bd83');
    const b = cup(c, ...right, .8, .22 + Math.sin(t * .45) * .16, 1 - exchange, '#9ddae0');
    stream(c, [a, [-35, -278 - bass * 14], [21, -39], b], t, '#e5c88c', 3 + bass * 4, treble);
    stream(c, [a, [-14, -234], [-35, -50 - mid * 25], b], t + .9, '#abdce2', 1.6 + mid * 2, treble * .7);
    glow(c, 0, -140, 120, '#f1d9a1', .09 + mid * .08);
    c.restore();
    return { exchange, received: 1 - exchange };
  }
  function supper(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .65, table = floor - 44, s = Math.min(1, X / 150);
    for (const side of [-1, 1]) {
      const x = side * X * .66;
      line(c, '#c2a275', [[x, -Y * .75], [x, table]], 3);
      oval(c, '#523f58', x, -Y * .34, X * .17, Y * .27); oval(c, '#e5cfa8', x, -Y * .34, 14, 14);
    }
    const excess = ease((phase - 7) / 3) * (1 - ease((phase - 13) / 4)), correction = ease((phase - 12) / 4);
    angel(c, 0, table - 4, s, t, bass, [[-67, -117], [62, -83 + correction * 16]], false);
    c.fillStyle = '#463647'; c.fillRect(-X * .9, table, X * 1.8, 18);
    line(c, '#d3ad72', [[-X * .9, table], [X * .9, table]], 3);
    for (const side of [-1, 1]) line(c, '#564450', [[side * X * .7, table + 12], [side * X * .78, floor + 41]], 9);
    const cauldron = X * .13;
    oval(c, '#3d585e', cauldron, table - 22, 38 * s, 27 * s);
    oval(c, excess > .5 ? '#f5a47e' : '#abdec3', cauldron, table - 38 * s, 36 * s, 8 * s);
    glow(c, cauldron, table - 40 * s, 60 + excess * 45, excess > .5 ? '#f0a581' : '#b9efd0', .18 + bass * .12);
    for (let i = 0; i < 8; i++) {
      const age = wrap(t * (.18 + excess * .16) + i * .16, 1), rise = age * (50 + excess * 100);
      c.save(); c.globalAlpha = (1 - age) * (.3 + excess * .35);
      oval(c, i % 2 ? '#bde4cc' : '#e6b8c5', cauldron + Math.sin(i * 2 + t) * (10 + age * 35), table - 45 * s - rise, 4 + age * 15, 5 + age * 13); c.restore();
    }
    for (const side of [-1, 1]) {
      const x = side * X * .69;
      c.fillStyle = '#e8cf9e'; c.fillRect(x - 3, table - 42, 6, 42);
      oval(c, '#f7d8a0', x + Math.sin(t * 5) * 1.5, table - 49, 3 + bass, 9);
      glow(c, x, table - 47, 45, '#e7b774', .16);
    }
    for (let i = 0; i < 4; i++) {
      const x = X * (-.6 + i * .2), height = 22 + i % 2 * 13;
      c.fillStyle = ['#718d8377', '#ab776f88', '#b8a36b88', '#7c95b788'][i];
      c.fillRect(x - 9, table - height, 18, height);
      c.fillRect(x - 4, table - height - 12, 8, 12);
      line(c, '#d8c39c', [[x - 5, table - height - 13], [x + 5, table - height - 13]], 3);
    }
    const from = [-67 * s, table - 4 - 154 * s], to = [cauldron, table - 38 * s];
    cup(c, -67 * s, table - 4 - 117 * s, .7 * s, -.2, .6, '#d7ad77');
    line(c, '#e7d2ae', [[62 * s, table - 112 * s], [62 * s, table - 89 * s]], 2);
    stream(c, [from, [-X * .2, table - 177], [X * .1, table - 180], to], t, '#efbc87', 1.6 + bass * 2, treble);
    if (phase > 12 && phase < 18) {
      const drop = wrap(t * .7, 1);
      oval(c, '#fff3c5', 62 * s + (cauldron - 62 * s) * drop, mix(table - 115, table - 40, drop), 2, 4);
    }
    if (phase > 17) for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + t * .4, r = 30 + correction * (20 + i * 4);
      const x = cauldron + Math.cos(a) * r, y = table - 80 - Math.sin(a) * r * .55;
      for (let j = 0; j < 5; j++) oval(c, '#ddc7a9', x + Math.cos(j * tau / 5) * 4, y + Math.sin(j * tau / 5) * 4, 3, 2);
      oval(c, '#eaf6bc', x, y, 2, 2);
    }
    return { excess, correction };
  }
  function creature(c, x, y, bird, t, colour, size = 1) {
    c.save(); c.translate(x, y); c.scale(size, size);
    oval(c, colour, 0, 0, 8, 3);
    poly(c, colour, [[-6, 0], [-14, -5 * (1 - bird)], [-14, 5 * (1 - bird)]]);
    const wing = Math.sin(t * 6) * (7 + bird * 10);
    for (const side of [-1, 1]) line(c, colour, [[0, 0], [side * 9, -bird * wing], [side * 17, -bird * (wing * .7 + 2)]], 1.7);
    oval(c, '#1b3d50', 5, -1, 1, 1); c.restore();
  }
  function worlds(c, X, Y, t, phase, bass, mid, treble) {
    const shore = Y * .12, floor = Y * .57;
    oval(c, '#e8d8ad', X * .58, -Y * .47, 38, 38);
    hill(c, X, Y, shore - 50, .4, '#4b7581', 32);
    c.fillStyle = '#254d67'; c.fillRect(-X, shore, X * 2, Y - shore);
    for (let i = 0; i < 15; i++) {
      const y = shore + i * (Y - shore) / 15;
      c.beginPath(); c.moveTo(-X, y);
      for (let j = 0; j <= 28; j++) c.lineTo(-X + j * X / 14, y + Math.sin(j * .7 + t * .8 + i) * (2 + bass * 4));
      c.strokeStyle = i % 3 ? '#b4ded445' : '#d3c69677'; c.lineWidth = 1 + mid; c.stroke();
    }
    c.beginPath(); c.moveTo(X * .3, shore); c.bezierCurveTo(-X * .12, Y * .33, X * .45, Y * .5, X * .16, Y);
    c.lineTo(X, Y); c.lineTo(X, shore); c.closePath(); c.fillStyle = '#748975'; c.fill();
    const s = Math.min(1.1, X / 150);
    line(c, '#c7c6b2', [[-15, floor - 15], [-30, floor + 29]], 10);
    line(c, '#c7c6b2', [[15, floor - 15], [36, floor + 9]], 10);
    angel(c, 0, floor - 10, s, t, bass, [[-67, -107], [67, -107]], false);
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.ellipse(-30, floor + 34 + i * 2, 13 + i * 6 + bass * 4, 2 + i, 0, 0, tau);
      c.strokeStyle = '#d5e7c677'; c.lineWidth = 1; c.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const f = wrap(t * .025 + i / 14, 1), a = f * tau;
      const x = Math.cos(a) * X * .77, y = shore + Math.sin(a) * Y * .42;
      const bird = ease((shore - y + 14) / 28);
      creature(c, x, y, bird, t + i, bird > .5 ? '#e5debf' : '#a3d5d5', .6 + i % 3 * .15);
    }
    const points = [[-X * .7, floor + 65], [-X * .8, -Y * .25], [X * .7, Y * .2], [X * .65, -Y * .32]];
    stream(c, points, t, '#aad9ce', 2 + bass * 2.5, treble);
    for (let i = 0; i < 11; i++) {
      const x = X * (.44 + i % 3 * .17), y = shore + i * 7;
      line(c, '#a8b79e', [[x, y + 45], [x, y - 32], [x + Math.sin(i) * 19, y - 61]], 2);
      for (const side of [-1, 1]) line(c, '#9eb99d', [[x, y - 11], [x + side * 14, y - 34]], 1);
    }
    return { crossings: 14, balance: .5 + Math.sin(t * .2) * .12 };
  }
  function whisky(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .62, wx = -X * .47, wy = -Y * .08, ww = X * .75, wh = Y * 1.19;
    c.fillStyle = '#493b3c'; c.fillRect(-X, floor, X * 2, Y);
    c.save(); c.beginPath(); c.rect(wx - ww / 2, wy - wh / 2, ww, wh); c.clip();
    c.fillStyle = '#34495d'; c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh);
    hill(c, X, Y, wy + wh * .14, .3, '#2d4552', 22);
    const storm = .5 + .5 * Math.sin(t * .16);
    for (let i = 0; i < 130; i++) {
      const x = wx - ww / 2 + wrap(i * 21.37 + t * (18 + storm * 25), ww);
      const y = wy - wh / 2 + wrap(i * 37.3 + t * (90 + storm * 70), wh);
      line(c, '#b8ced04b', [[x, y], [x - 3 - storm * 5, y - 10 - treble * 7]], .8);
    }
    const flash = t % 23;
    if (flash > 16 && flash < 16.15) line(c, '#e4e4cf', [[wx, wy - wh / 2], [wx + 13, wy - 45], [wx - 8, wy - 40], [wx + 20, wy + 18]], 2);
    c.restore();
    c.strokeStyle = '#9d7d5c'; c.lineWidth = 7; c.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh);
    line(c, '#9d7d5c', [[wx, wy - wh / 2], [wx, wy + wh / 2]], 4);
    line(c, '#9d7d5c', [[wx - ww / 2, wy], [wx + ww / 2, wy]], 4);
    const shelfY = -Y * .32;
    for (let row = 0; row < 2; row++) {
      const y = shelfY + row * 57;
      line(c, '#9c7a58', [[X * .1, y + 35], [X * .89, y + 35]], 4);
      for (let i = 0; i < 12; i++) {
        const x = X * (.12 + i * .063), width = Math.max(4, X * .038), height = 22 + (i * 7 + row * 13) % 16;
        c.fillStyle = ['#705764', '#768273', '#9b815e', '#4b6576'][i % 4]; c.fillRect(x, y + 34 - height, width, height);
        line(c, '#c7b38a88', [[x + 1, y + 38 - height], [x + width - 1, y + 38 - height]], 1);
      }
    }
    oval(c, '#744e4a', X * .35, floor + 30, X * .42, 22);
    c.beginPath(); c.ellipse(X * .35, floor + 30, X * .39, 17, 0, 0, tau); c.strokeStyle = '#c4a37666'; c.lineWidth = 1; c.stroke();
    const chairX = X * .3, s = Math.min(1, X / 200);
    c.save(); c.translate(chairX, floor); c.scale(s, s);
    c.fillStyle = '#393f4e'; c.beginPath(); c.roundRect(-53, -178, 106, 166, 17); c.fill();
    for (const side of [-1, 1]) line(c, '#675650', [[side * 47, -12], [side * 55, 11]], 7);
    poly(c, '#6c6b68', [[-26, -131], [26, -131], [34, -17], [-32, -17]]);
    for (const side of [-1, 1]) line(c, '#4a5361', [[side * 14, -18], [side * 26, -2], [side * 39, 2]], 13);
    face(c, t, '#8d9291', true);
    line(c, '#8b8177', [[-5, -164], [5, -164]], 2);
    for (const side of [-1, 1]) line(c, '#6c6b68', [[side * 25, -125], [side * 40, -87], [side * 18, -78]], 10);
    poly(c, '#d0bb98', [[-41, -95], [0, -87], [41, -95], [36, -66], [0, -60], [-36, -66]]);
    line(c, '#8b795f', [[0, -87], [0, -60]], 1.3);
    for (let i = 0; i < 3; i++) line(c, '#9d8b7277', [[-33, -86 + i * 6], [-7, -81 + i * 6]], 1);
    c.restore();
    const fx = X * .75, fy = floor - 25, fw = Math.min(56, X * .2);
    c.fillStyle = '#a48768'; c.fillRect(fx - fw, fy - 92, fw * 2, 100);
    c.fillStyle = '#1c2028'; c.fillRect(fx - fw + 9, fy - 80, fw * 2 - 18, 80);
    for (let i = 0; i < 7; i++) {
      const flame = .5 + Math.sin(t * 3.3 + i * 2) ** 2 * .5;
      oval(c, i % 2 ? '#e3ad62' : '#b9674d', fx + (i - 3) * fw * .17, fy - 10 - flame * 17, 5 + bass * 2, 10 + flame * 19, Math.sin(t * 2 + i) * .18);
    }
    glow(c, fx, fy - 20, 90, '#edb36b', .12 + bass * .04);
    const tx = chairX - X * .19, ty = floor - 37, fill = .3 + ease((phase - 3) / 6) * .28;
    line(c, '#9c8060', [[tx - 22, ty + 8], [tx + 22, ty + 8]], 4); line(c, '#9c8060', [[tx, ty + 8], [tx, floor + 10]], 3);
    c.fillStyle = '#c1cfc43b'; c.fillRect(tx - 10, ty - 22, 20, 27);
    c.fillStyle = '#dcaa657f'; c.fillRect(tx - 8, ty + 3 - fill * 26, 16, fill * 26);
    line(c, '#e0d6b5', [[tx - 10, ty - 22], [tx + 10, ty - 22]], 1);
    if (phase > 3 && phase < 9) {
      c.save(); c.translate(tx - 33, ty - 66); c.rotate(-.6);
      c.fillStyle = '#918b6688'; c.fillRect(-27, -7, 21, 30); c.fillRect(-9, -7, 9, 9);
      c.fillStyle = '#dfbf8e'; c.fillRect(-25, 1, 17, 12); c.restore();
      stream(c, [[tx - 32, ty - 67], [tx - 13, ty - 66], [tx - 10, ty - 29], [tx, ty - 17]], t, '#e9c080', 1.6, treble);
    }
    stream(c, [[tx + 3, ty - 24], [tx + 31, ty - 64], [tx - 22, ty - 98], [tx + 17, ty - 126]], t * .3, '#d6c7ae', .6, mid * .4);
    return { storm, glass: fill };
  }
  function gear(c, x, y, radius, t, colour, spokes = 8) {
    c.save(); c.translate(x, y); c.rotate(t);
    c.beginPath(); c.arc(0, 0, radius, 0, tau); c.strokeStyle = colour; c.lineWidth = 6; c.stroke();
    for (let i = 0; i < spokes; i++) {
      const a = i * tau / spokes;
      line(c, colour, [[Math.cos(a) * 13, Math.sin(a) * 13], [Math.cos(a) * radius, Math.sin(a) * radius]], 3);
      line(c, colour, [[Math.cos(a) * radius, Math.sin(a) * radius], [Math.cos(a) * (radius + 8), Math.sin(a) * (radius + 8)]], 5);
    }
    oval(c, '#e4d3ad', 0, 0, 8, 8); c.restore();
  }
  function mean(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .66, imbalance = Math.sin(t * .31) * (.55 + bass * .18), span = X * .67;
    for (const side of [-1, 1]) {
      const x = side * span, warm = side === -1, colour = warm ? '#dda473' : '#a5e1ed';
      glow(c, x, 0, X * .47, colour, .12 + bass * .06);
      c.fillStyle = '#192b3d'; c.fillRect(x - 25, -Y * .5, 50, Y * 1.1);
      c.strokeStyle = colour + '77'; c.lineWidth = 2; c.strokeRect(x - 25, -Y * .5, 50, Y * 1.1);
      const piston = Math.sin(t * .8 + side) * 24 + imbalance * side * 12;
      c.fillStyle = colour + '88'; c.fillRect(x - 21, Y * .35 - piston, 42, Y * .25 + piston);
      line(c, colour, [[x - 23, Y * .35 - piston], [x + 23, Y * .35 - piston]], 4);
      gear(c, x, -Y * .22, Math.min(55, X * .23), t * side * .18, colour);
      for (let i = 0; i < 20; i++) {
        const age = wrap(t * .17 + i * .14, 1), px = x + Math.sin(i * 3.2 + t * .3) * 23, py = floor - age * Y * .9;
        if (warm) oval(c, '#e9b580', px, py, 1 + bass, 2 + bass * 2);
        else poly(c, '#bce4ed99', [[px, py - 5], [px + 3, py], [px, py + 5], [px - 3, py]]);
      }
    }
    const axis = -Y * .05;
    c.save(); c.translate(0, axis); c.rotate(imbalance * .15);
    line(c, '#bfaa81', [[-span, 0], [span, 0]], 7);
    for (const side of [-1, 1]) line(c, '#c6bea4', [[side * span, 0], [side * span, 33]], 2);
    oval(c, '#eedcaf', 0, 0, 10, 10); c.restore();
    const s = Math.min(.9, X / 180);
    angel(c, 0, floor - 48, s, t, bass, [[-70, -188 - imbalance * 20], [70, -188 + imbalance * 20]], false);
    stream(c, [[-span, -Y * .37], [-span * .6, -Y * .55], [-X * .15, -Y * .18], [0, -Y * .23]], t, '#e9b578', 2.5 + bass * 2, treble);
    stream(c, [[span, -Y * .37], [span * .6, -Y * .55], [X * .15, -Y * .18], [0, -Y * .23]], t, '#a8e8ee', 2.5 + mid * 2, treble);
    glow(c, 0, -Y * .23, 55 + mid * 15, '#e5efc8', .3);
    for (let i = 0; i < 8; i++) {
      const a = i * tau / 8 + t * .13;
      oval(c, i % 2 ? '#c8ebce' : '#e9d1a3', Math.cos(a) * (16 + bass * 3), -Y * .23 + Math.sin(a) * (16 + bass * 3), 6, 3, a);
    }
    return { imbalance, equilibrium: 1 - Math.abs(imbalance) };
  }
  function draw(c, w, h, time, { form = 'pour', bass = 0, mid = 0, treble = 0 } = {}) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)), t = Math.max(0, time / 1000), phase = t % 32;
    const s = Math.max(w / 1200, h / 800), X = w / (2 * s), Y = h / (2 * s), p = palettes[id];
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    const sky = c.createLinearGradient(0, -Y, 0, Y); sky.addColorStop(0, p[0]); sky.addColorStop(1, p[1]);
    c.fillStyle = sky; c.fillRect(-X, -Y, X * 2, Y * 2);
    for (let i = 0; i < 54; i++) {
      const x = Math.sin(i * 67.89) * X, y = Math.cos(i * 47.91) * Y;
      c.save(); c.globalAlpha = .08 + Math.sin(t * .3 + i) ** 2 * .16;
      oval(c, p[2], x, y, .6 + treble * .5, .6 + treble * .5); c.restore();
    }
    const state = [pour, supper, worlds, whisky, mean][id](c, X, Y, t, phase, clamp(bass), clamp(mid), clamp(treble));
    const shade = c.createRadialGradient(0, 0, Y * .2, 0, 0, Math.max(X, Y) * 1.3); shade.addColorStop(0, '#09142300'); shade.addColorStop(1, '#091423a0');
    c.fillStyle = shade; c.fillRect(-X, -Y, X * 2, Y * 2);
    c.strokeStyle = p[2] + '40'; c.lineWidth = 1; c.strokeRect(-X + 12, -Y + 12, X * 2 - 24, Y * 2 - 24);
    c.fillStyle = p[2]; c.textAlign = 'center'; c.font = `bold ${Math.min(22, X * .095)}px Georgia`;
    c.fillText('XIV  /  TEMPERANCE', 0, -Y * .81);
    c.restore(); return { scene: forms[id][0], phase, ...state };
  }
  return { forms, recipes, draw };
})();
