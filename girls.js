window.Girls = (() => {
  const forms = [['fans', 'The Language of Fans'], ['silk', 'Silk in Motion'], ['petals', 'Petal Promises'], ['midnight', 'After Midnight']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .5 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const palettes = {
    fans: ['#21152e', '#6c394e', '#dfb794', '#bc536d', '#d6a76c'],
    silk: ['#102f41', '#326d75', '#e5bda2', '#64bdc1', '#e5d5a7'],
    petals: ['#303e34', '#8b6d6b', '#b97e61', '#c97787', '#ecd29d'],
    midnight: ['#090d2c', '#2c275c', '#e6bea4', '#8d70b5', '#7bdedb'],
  };
  const hash = n => { const v = Math.sin(n * 127.1 + 6.9) * 43758.5453; return v - Math.floor(v); };
  function oval(c, color, x, y, rx, ry, angle = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), angle, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, points, width = 1) { c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function path(c, color, start, curves) { c.beginPath(); c.moveTo(...start); curves.forEach(p => c.bezierCurveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, alpha) { c.save(); c.globalAlpha *= alpha; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function stateAt(time, form = 'fans', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 28;
    return { t, phase, form, bass: clamp(bass), mid: clamp(mid), treble: clamp(treble),
      reveal: .5 + .5 * Math.sin(t * .65), fanOpen: .2 + .8 * (.5 + .5 * Math.sin(t * .8)),
      glance: Math.sin(t * .38), smile: .5 + .5 * Math.sin(t * .7),
      pout: ease((phase - 9) / 1.5) * (1 - ease((phase - 13) / 1.5)),
      tongue: ease((phase - 15.2) / .3) * (1 - ease((phase - 15.8) / .3)),
      kiss: ease((phase - 19) / 2) * (1 - ease((phase - 24) / 2)),
      turn: .65 + .3 * Math.sin(t * .32), offer: .5 + .5 * Math.sin(t * .45),
      zoom: 1 + .1 * Math.sin(t * .2),
    };
  }
  function flower(c, x, y, size, st, color, seed = 0) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(st.t * .7 + seed) * .13);
    line(c, '#789780', [[0, 5], [-4, size * 4]], Math.max(1, size * .12));
    for (let j = 0; j < 7; j++) { const a = j * tau / 7 + Math.sin(st.t + seed) * .08; oval(c, color, Math.cos(a) * size * .7, Math.sin(a) * size * .7, size * .8, size * .38, a); }
    oval(c, '#e3c18a', 0, 0, size * .4, size * .4); c.restore();
  }
  function fan(c, x, y, size, st, p) {
    c.save(); c.translate(x, y); c.rotate(-.3 + Math.sin(st.t * 2) * (.05 + st.treble * .08));
    const spread = .35 + st.fanOpen * 1.05;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, size, -Math.PI / 2 - spread, -Math.PI / 2 + spread); c.closePath(); c.fillStyle = p[3]; c.fill();
    for (let j = 0; j <= 12; j++) {
      const a = -Math.PI / 2 - spread + j * spread / 6;
      line(c, p[4], [[0, 0], [Math.cos(a) * size, Math.sin(a) * size]], .6);
      oval(c, p[4], Math.cos(a) * size * .84, Math.sin(a) * size * .84, 1.3, 1.8, a);
    }
    oval(c, p[4], 0, 0, 2, 2); c.restore();
  }
  function face(c, st, p, seed, back) {
    const t = st.t + seed * 1.8, skin = p[2], hair = seed % 2 ? '#b49764' : '#25202d';
    c.save(); c.translate(0, -178); c.rotate(Math.sin(t * .55) * .055 + (back ? -.16 : 0));
    path(c, hair, [-27, 15], [[-43, -35, -22, -59, 4, -55], [39, -58, 40, -20, 31, 30], [19, 43, -21, 43, -27, 15]]);
    const g = c.createLinearGradient(-20, -20, 24, 12); g.addColorStop(0, skin); g.addColorStop(1, '#a36e64');
    path(c, g, [-23, -27], [[-15, -47, 18, -44, 25, -24], [29, -2, 21, 17, 3, 23], [-11, 23, -26, 1, -23, -27]]);
    path(c, hair, [-27, -12], [[-32, -57, 29, -61, 30, -20], [16, -24, 8, -37, -1, -35], [-7, -25, -20, -23, -27, -12]]);
    for (const side of [-1, 1]) {
      const ex = side * 10 + st.glance * 2, ey = -12 + side * .5, blink = (t % 4.7 < .16) || (st.pout > .8 && t % 2 < .12);
      if (!blink) { oval(c, '#e5d9d0', ex, ey, 6, 2.6); oval(c, '#437576', ex + st.glance * 2, ey, 2.3, 2.5); oval(c, '#202634', ex + st.glance * 2, ey, 1, 2); }
      c.beginPath(); c.moveTo(ex - 6, ey); c.quadraticCurveTo(ex, ey - (blink ? 0 : 4), ex + 6, ey); c.strokeStyle = '#31232c'; c.lineWidth = 1.1; c.stroke();
      for (let j = 0; j < 3; j++) line(c, '#31232c', [[ex + side * (3 + j), ey - .5], [ex + side * (5 + j * 1.5), ey - 3 - j * .5]], .7);
      c.beginPath(); c.moveTo(ex - 6, ey - 8); c.quadraticCurveTo(ex, ey - 10 - st.smile, ex + 6, ey - 8); c.strokeStyle = hair; c.lineWidth = 1.2; c.stroke();
      oval(c, p[4], side * 26, -1, 1.8, 4 + st.treble, side * .1);
    }
    line(c, '#a07062', [[1, -10], [-1, -1], [3, 1]], .6);
    const mouthWidth = mix(7 + st.smile * 2, 4, st.pout);
    path(c, '#a83e59', [-mouthWidth, 8], [[-3, 6, -1, 8, 0, 7], [3, 6, 4, 7, mouthWidth, 8], [4, 13 + st.smile * 2, -4, 13 + st.smile * 2, -mouthWidth, 8]]);
    if (st.tongue > .01) oval(c, '#e2949c', 2, 10 + st.tongue * 3, 2.4, st.tongue * 3.5, -.2);
    if (st.smile > .65 && st.pout < .1) line(c, '#efd5c5', [[-4, 9], [4, 9]], .9);
    c.restore();
  }
  function woman(c, x, y, size, st, p, seed, pose) {
    c.save(); c.translate(x, y); c.scale(size, size);
    const sway = Math.sin(st.t * 1.8 + seed) * (2 + st.bass * 5), back = pose === 'back'; c.rotate(sway * .009);
    // Long adult proportions, with a solid dress beneath every translucent scarf.
    line(c, p[2], [[-8, -24], [-16, 17], [-12 + sway, 47]], 9);
    line(c, p[2], [[10, -22], [15, 15], [22 - sway, 44]], 9);
    for (const [x, y] of [[-12 + sway, 47], [22 - sway, 44]]) { oval(c, '#272736', x + 3, y + 1, 9, 3); line(c, '#c89b8c', [[x - 5, y], [x - 5, y + 6]], 1.8); }
    line(c, p[2], [[-5, -166], [-7, -143], [-25, -139]], 13);
    const dress = c.createLinearGradient(-35, 0, 40, -140); dress.addColorStop(0, p[3]); dress.addColorStop(.4, p[1]); dress.addColorStop(.62, p[3]); dress.addColorStop(1, p[4]);
    path(c, dress, [-26, -141], [[-10, -134, 10, -134, 24, -141], [33, -118, 12, -101, 18, -86], [28, -63, 32, -36, 45 + sway, -14], [19, -3, -25, -5, -42 + sway, -17], [-24, -54, -20, -72, -18, -88], [-11, -107, -34, -120, -26, -141]]);
    for (let j = 0; j < 6; j++) {
      c.save(); c.globalAlpha = .17 + st.treble * .1; c.beginPath(); c.moveTo((j - 2.5) * 5, -105); c.bezierCurveTo((j - 3) * 7 + sway, -80, (j - 3) * 6, -43, (j - 2.5) * 12 + sway, -15); c.strokeStyle = p[4]; c.lineWidth = 1 + Math.sin(st.t * 2 + j) ** 2 * 2; c.stroke(); c.restore();
    }
    const hand = pose === 'fan' ? [28 + Math.sin(st.t) * 2, -151 + st.reveal * 29] : pose === 'flower' ? [40 + st.offer * 18, -106 - st.offer * 26] : pose === 'kiss' ? [20 + st.kiss * 31, -147 + st.kiss * 15] : [48 + sway, -87 + Math.sin(st.t * 1.5) * 13];
    line(c, p[2], [[23, -137], [42, -117], hand], 6); oval(c, p[2], ...hand, 3.7, 5, -.4);
    line(c, p[2], [[-25, -138], [-43 - sway, -107], [-32 - sway, -70]], 6); oval(c, p[2], -32 - sway, -70, 3.5, 5);
    face(c, st, p, seed, back);
    if (pose === 'fan') fan(c, hand[0], hand[1], 47, st, p);
    if (pose === 'flower') flower(c, hand[0] + 1, hand[1] - 22, 8, st, '#e8bbba', seed);
    c.restore();
  }
  function silk(c, w, h, st, p, foreground = false) {
    const unit = Math.min(w, h);
    for (let j = 0; j < (foreground ? 2 : 4); j++) {
      c.save(); c.globalAlpha = foreground ? .12 : .19;
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, p[3] + '00'); g.addColorStop(.45, p[4]); g.addColorStop(.55, p[3]); g.addColorStop(1, p[3] + '00');
      const y = h * (.25 + j * .16) + Math.sin(st.t * .6 + j) * unit * .09;
      c.beginPath(); c.moveTo(-w * .1, y);
      c.bezierCurveTo(w * .22, y - unit * (.3 + st.bass * .1), w * .65, y + unit * .35, w * 1.1, y - unit * .12);
      c.bezierCurveTo(w * .65, y + unit * .5, w * .22, y - unit * .17, -w * .1, y + unit * .08); c.fillStyle = g; c.fill(); c.restore();
    }
  }
  function draw(c, w, h, time, { form = 'fans', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!palettes[form]) form = 'fans';
    const st = stateAt(time, form, { bass, mid, treble }), p = palettes[form], unit = Math.min(w, h), size = unit / 350;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const bg = c.createLinearGradient(0, 0, w, h); bg.addColorStop(0, p[0]); bg.addColorStop(1, p[1]); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    glow(c, w * (.5 + Math.sin(st.t * .13) * .16), h * .4, unit * .65, p[4], .16 + st.mid * .08);
    for (let j = 0; j < 65; j++) {
      const x = (hash(j) * w + Math.sin(st.t * .2 + j) * 16 + w) % w, y = (hash(j + 90) * h - st.t * (3 + hash(j) * 10) + h * 20) % h;
      c.save(); c.globalAlpha = .1 + (Math.sin(st.t * 1.6 + j) ** 8) * (.35 + st.treble * .35); oval(c, p[4], x, y, 1 + hash(j) * 2, 1 + hash(j) * 2); c.restore();
    }
    if (form === 'fans') {
      // A folding-screen salon; the fan repeatedly conceals and reveals the smile.
      for (let j = 0; j < 5; j++) { c.save(); c.globalAlpha = .18; c.fillStyle = j % 2 ? p[0] : p[4]; c.fillRect(w * j / 5, h * .09, w / 5 - 3, h * .8); c.restore(); }
      c.save(); c.translate(w * .5, h * .53); c.scale(st.zoom, st.zoom); woman(c, 0, unit * .31, size * 1.15, st, p, 0, 'fan'); c.restore();
      for (let j = 0; j < 6; j++) flower(c, w * (.1 + j * .16), h * .87 + Math.sin(j) * 15, unit * .015, st, '#c7929f', j);
    } else if (form === 'silk') {
      silk(c, w, h, st, p);
      const close = .5 + .5 * Math.sin(st.t * .22);
      woman(c, w * (.5 + Math.sin(st.t * .28) * .1), h * .8 + close * unit * .34, size * (1.05 + close * .65), st, p, 1, 'back');
      silk(c, w, h, st, p, true);
    } else if (form === 'petals') {
      for (let j = 0; j < 12; j++) flower(c, hash(j + 60) * w, h * (.3 + hash(j + 20) * .7), unit * (.01 + hash(j) * .014), st, j % 2 ? '#ceac99' : '#b77791', j);
      woman(c, w * .47, h * .78, size, st, p, 2, 'flower');
      for (let j = 0; j < 30; j++) {
        const age = (st.t * .17 + j / 30) % 1, x = w * .5 + Math.sin(j * 2.4 + age * 3) * age * w * .55 + st.mid * Math.sin(st.t * 4 + j) * 8;
        oval(c, j % 2 ? '#e4b9ac' : '#e2ceaa', x, h * (.92 - age * .9), unit * .008, unit * .016, age * 6 + j);
      }
    } else {
      for (let j = 0; j < 7; j++) { c.save(); c.globalAlpha = .1 + st.bass * .07; c.translate(w * j / 6, -h * .1); c.rotate(Math.sin(st.t * .3 + j) * .2); path(c, p[4], [0, 0], [[-20, h * .5, -unit * .22, h, -unit * .15, h * 1.2], [unit * .15, h * 1.2, 20, h * .5, 0, 0]]); c.restore(); }
      const spacing = Math.min(w * .29, unit * .32);
      for (let j = 0; j < 3; j++) { const own = stateAt(time + j * 1700, form, { bass, mid, treble }), pp = [...p]; pp[3] = ['#ad7a99', '#7379af', '#599b9c'][j]; woman(c, w / 2 + (j - 1) * spacing, h * (.78 + (j % 2 ? .06 : 0)), size * .85, own, pp, j, j === 1 ? 'kiss' : 'fan'); }
      if (st.kiss > .1) for (let j = 0; j < 12; j++) { const f = (st.t * .32 + j / 12) % 1; c.save(); c.globalAlpha = (1 - f) * st.kiss; oval(c, '#dc8f9f', w * .5 + Math.sin(j * 2.4) * unit * f * .3, h * .46 - unit * f * .35, 4 + f * 4, 2 + f * 2, f + j); c.restore(); }
    }
    if (showTitle) { c.globalAlpha = .55; c.textAlign = 'center'; c.font = `${Math.max(10, unit * .015)}px Georgia`; c.fillStyle = p[4]; c.fillText('GIRLS', w / 2, h * .97); }
    c.restore(); return { ...st, scene: form };
  }
  return { forms, recipes, stateAt, draw };
})();
