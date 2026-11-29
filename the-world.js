window.TheWorld = (() => {
  const forms = [['wreath', 'The Living Wreath'], ['drop', 'A World in a Drop'], ['dance', 'The Great Dance'], ['home', 'Home, Changed'], ['unfinished', 'The Unfinished World']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .7 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const hash = n => { const v = Math.sin(n * 127.1 + 42.9) * 43758.5453; return v - Math.floor(v); };
  const materials = ['leaves', 'feathers', 'circuitry', 'rivers', 'constellations'];
  const layers = ['dew', 'garden', 'planet', 'cell'];
  function oval(c, color, x, y, rx, ry, angle = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), angle, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, alpha = .25) { c.save(); c.globalAlpha *= alpha; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function text(c, words, x, y, size, color = '#e7dcc1') { c.textAlign = 'center'; c.font = `${Math.max(10, size)}px Georgia`; c.fillStyle = color; c.fillText(words, x, y); }
  function stateAt(time, form = 'wreath', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), duration = form === 'home' ? 56 : 48, phase = t % duration, cycle = Math.floor(t / duration);
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const stage = Math.floor(phase / 12), portal = ease((phase % 12 - 7) / 5);
    const together = ease((phase - 5) / 9), pullback = ease((phase - 12) / 18), returnClose = ease((phase - 40) / 8);
    return { t, phase, duration, cycle, token: cycle % 2, tokenColor: cycle % 2 ? '#9cdbcc' : '#e8b2c5', form, bass, mid, treble,
      material: materials[Math.min(4, Math.floor(phase / 8))], materialBlend: ease((phase % 8 - 6) / 2),
      wreathOpen: ease((phase - 28) / 7) * (1 - ease((phase - 40) / 8)),
      zoom: form === 'wreath' ? 1 + (1 - ease((phase - 1) / 8) + ease((phase - 41) / 7)) * 6 : 1,
      worldLayer: layers[stage], nextLayer: layers[(stage + 1) % 4], portal,
      together, pullback: pullback * (1 - returnClose), misstep: ease((phase - 15) / .5) * (1 - ease((phase - 17) / 1)), reconciliation: ease((phase - 18) / 4),
      arrival: ease(phase / 11), shoesOff: ease((phase - 12) / 4), kettleOn: ease((phase - 20) / 3), greeting: ease((phase - 29) / 6),
      mapDraw: ease(phase / 16), cities: ease((phase - 12) / 15), forests: ease((phase - 9) / 13),
      mischief: ease((phase - 32) / 5), followFool: ease((phase - 41) / 7),
      loopFade: form === 'wreath' ? 1 : Math.min(ease(phase / .5), 1 - ease((phase - duration + .8) / .8)),
    };
  }
  function stars(c, w, h, st, color = '#091c31') {
    c.fillStyle = color; c.fillRect(-w * 4, -h * 4, w * 9, h * 9);
    for (let j = 0; j < 100; j++) { c.save(); c.globalAlpha = .15 + Math.sin(st.t * .6 + j) ** 8 * (.45 + st.treble * .25); oval(c, '#dae5dc', hash(j) * w, hash(j + 30) * h, .6 + hash(j + 8) * 1.2, .7 + hash(j + 8)); c.restore(); }
  }
  function actor(c, x, y, s, st, opts = {}) {
    const { seed = 0, robot = false, facing = 1, pose = 'dance', color = '#c3a1aa', skin = '#d6ac8b', gaze = 0, barefoot = false, sad = false } = opts;
    const t = st.t + seed * .7, dance = pose === 'dance', step = Math.sin(t * (pose === 'walk' ? 5 : 2.6)), bob = dance ? Math.abs(step) * (2 + st.bass * 3) : Math.sin(t * 1.3) * .7;
    const turn = opts.turn ? Math.cos(t * .38) : 1;
    c.save(); c.translate(x + (dance ? Math.sin(t * 2.1) * 3 * s : 0), y - bob * s); c.scale(s * facing * turn, s); if (dance) c.rotate(Math.sin(t * 1.5) * .065);
    for (let side of [-1, 1]) {
      const foot = [side * 9 + (dance || pose === 'walk' ? step * side * 8 : 0), 0];
      line(c, robot ? '#92c8c9' : '#5c6066', [[side * 7, -31], [side * 11 - (dance ? step * side * 4 : 0), -16], foot], 5);
      line(c, barefoot ? skin : '#404453', [[foot[0] - 3, foot[1]], [foot[0] + 5, foot[1]]], 4);
    }
    c.save(); c.translate(0, -33); if (pose === 'bend') c.rotate(.65);
    poly(c, color, [[-12, -33], [12, -33], [17, 2], [-17, 2]]);
    if (robot) { line(c, '#c0e0d9', [[-9, -27], [9, -27]], 1); for (let j = 0; j < 3; j++) oval(c, '#a8f3df', 0, -23 + j * 7, 1.3 + st.treble, 1.4); }
    for (let side of [-1, 1]) {
      const shoulder = [side * 12, -28]; let elbow = [side * 20, -12], hand = [side * 22, 0];
      if (dance) { elbow = [side * 24, -25 + Math.sin(t * 2.2 + side) * 7]; hand = [side * 35, -37 + Math.sin(t * 2.2 + side) * (8 + st.mid * 5)]; }
      if (pose === 'embrace') { elbow = [20, -20 + side * 4]; hand = [35, -28 + side * 10]; }
      if (pose === 'wave' && side === 1) { elbow = [22, -38]; hand = [28 + Math.sin(t * 4) * 4, -55]; }
      if (pose === 'bend') { elbow = [side * 17, -10]; hand = [side * 11, 20]; }
      if (pose === 'read') { elbow = [side * 18, -14]; hand = [side * 9, -16]; }
      if (pose === 'kettle' && side === 1) { elbow = [25, -20]; hand = [40, -23]; }
      line(c, robot ? '#9ec8c5' : skin, [shoulder, elbow, hand], 4); oval(c, robot ? '#b2d6d0' : skin, ...hand, 2.6, 3);
      if (opts.wands) { line(c, '#d0b57f', [[hand[0], hand[1] + 3], [hand[0] + side * 3, hand[1] - 24]], 2); }
    }
    oval(c, robot ? '#a4b8c8' : skin, 0, -48, 12, 15);
    if (robot) { oval(c, '#80e7d4', -13, -48, 2.5, 4); oval(c, '#80e7d4', 13, -48, 2.5, 4); }
    else poly(c, seed % 3 === 1 ? '#bdad89' : '#655353', [[-12, -48], [-12, -62], [-3, -66], [10, -62], [13, -51], [1, -57], [-8, -55]]);
    if (turn >= 0) for (let side of [-1, 1]) {
      const ex = side * 4, blink = (t % (4.4 + seed * .1)) < .14;
      if (blink) line(c, '#4b4e56', [[ex - 2, -49], [ex + 2, -49]], 1);
      else { oval(c, '#f1e2ce', ex, -49, 2.6, 2.7); oval(c, robot ? '#3bdbd2' : '#455159', ex + gaze, -49 + (pose === 'read' ? 1 : 0), 1.1, 1.5); }
      line(c, '#6e5a53', [[ex - 2, -55], [ex + 2, -55 + (sad ? side : 0)]], .8);
    }
    if (turn >= 0) { c.beginPath(); c.moveTo(-4, -41); c.quadraticCurveTo(0, sad ? -43 : -36, 4, -41); c.strokeStyle = '#975e67'; c.lineWidth = 1.1; c.stroke(); }
    else oval(c, '#655353', 0, -50, 11, 13);
    c.restore(); c.restore();
  }
  function fool(c, x, y, s, st, facing = 1) {
    actor(c, x, y, s, st, { pose: 'walk', facing, color: '#d1a661', seed: 4 });
    c.save(); c.translate(x, y); c.scale(s * facing, s);
    line(c, '#b59b77', [[-15, -66], [26, -82]], 2); oval(c, '#ae8196', -12, -66, 8, 9);
    poly(c, '#ddb877', [[-13, -60], [3, -76], [13, -59]]); c.restore();
  }
  function globe(c, x, y, r, st, land = '#88a99a', sea = '#355b77') {
    const g = c.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r); g.addColorStop(0, '#6f9fa9'); g.addColorStop(.7, sea); g.addColorStop(1, '#192f4e'); oval(c, g, x, y, r, r);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let j = 0; j < 18; j++) {
      const lon = hash(j) * tau + st.t * .04, lat = Math.asin(hash(j + 40) * 1.7 - .85), d = Math.cos(lon) * Math.cos(lat);
      if (d <= 0) continue;
      const px = x + Math.sin(lon) * Math.cos(lat) * r, py = y + Math.sin(lat) * r;
      const points = Array.from({ length: 12 }, (_, k) => { const a = k * tau / 12, size = r * (.09 + hash(j * 20 + k) * .09); return [px + Math.cos(a) * size * Math.max(.15, d), py + Math.sin(a) * size]; }); poly(c, land, points);
    }
    for (let j = 0; j < 7; j++) { c.save(); c.globalAlpha = .2; const yy = y + (j - 3) * r * .2; c.beginPath(); c.ellipse(x, yy, r * Math.sqrt(1 - ((j - 3) * .2) ** 2), r * .055, 0, 0, tau); c.strokeStyle = '#d2e4db'; c.lineWidth = .7; c.stroke(); c.restore(); }
    c.restore(); glow(c, x, y, r * 1.14, '#94cfd3', .1 + st.treble * .07);
  }
  function animal(c, x, y, s, st, kind) {
    const t = st.t, color = kind === 'lion' ? '#c49a69' : kind === 'bull' ? '#a89a8c' : '#b6c2cf';
    c.save(); c.translate(x, y); c.scale(s, s);
    if (kind === 'eagle') {
      for (let side of [-1, 1]) for (let j = 0; j < 5; j++) poly(c, j % 2 ? '#9aaec0' : '#d3d5cb', [[0, 3], [side * (40 + Math.sin(t + j * .1) * 7), -24 + j * 7], [side * 20, 13]]);
    } else {
      oval(c, color, 0, 15, 30, 12); for (let side of [-1, 1]) line(c, color, [[side * 18, 18], [side * 20, 38]], 4);
      if (kind === 'lion') oval(c, '#9a7358', 0, -12, 26, 27);
      else for (let side of [-1, 1]) line(c, '#d8cbb2', [[side * 13, -20], [side * 24, -30], [side * 23, -39]], 4);
    }
    oval(c, color, 0, -12, 18, 20); if (kind === 'eagle') poly(c, '#d8af6b', [[10, -14], [28, -8], [12, -3]]);
    for (let side of [-1, 1]) { oval(c, '#eee0c1', side * 6, -15, 3.2, 3.4); oval(c, '#475764', side * 6 + Math.sin(t * .5) * 1.1, -15, 1.3, 1.7); }
    if (kind === 'lion' && t % 17 > 10 && t % 17 < 13) oval(c, '#6c4d48', 0, -2, 6, 7 + st.bass * 3);
    else line(c, '#73635e', [[-5, -3], [0, 0], [5, -3]], 1.2);
    if (kind === 'bull' && t % 13 > 8) for (let j = 0; j < 3; j++) { c.save(); c.globalAlpha = .2; oval(c, '#d6d4bd', 13 + (t % 1) * 13 + j * 6, 2 - j * 3, 3 + j * 2, 2 + j); c.restore(); }
    c.restore();
  }
  function livingWreath(c, w, h, st) {
    stars(c, w, h, st, '#18192f');
    const cx = w * .5, cy = h * .47, rx = Math.min(w * .32, h * .34), ry = Math.min(h * .34, w * .46), size = ry * .014, feet = cy + ry * .76;
    glow(c, cx, cy, ry * 1.8, '#b1b1bb', .1 + st.bass * .07);
    if (st.wreathOpen > 0) {
      c.save(); c.globalAlpha = st.wreathOpen * .7; c.beginPath(); c.ellipse(cx, cy, rx * .66, ry * .91, 0, 0, tau); c.clip();
      const g = c.createLinearGradient(cx, cy - ry, cx, cy + ry); g.addColorStop(0, '#a6c3c2'); g.addColorStop(1, '#384d68'); c.fillStyle = g; c.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      for (let j = 0; j < 45; j++) { const u = (st.t * .07 + hash(j)) % 1; oval(c, '#d9e7d2', cx + (hash(j + 80) - .5) * rx * 1.3, cy + ry - u * ry * 2, 1 + st.treble * 2, 1); }
      c.restore();
      fool(c, cx + (1 - ease((st.phase - 31) / 8)) * rx * .7, feet + ry * .12, size * .22, st, -1);
    }
    const material = materials.indexOf(st.material), next = (material + 1) % 5, blend = st.materialBlend;
    const colors = ['#a8bb91', '#c0bad6', '#8ecac2', '#79b7cf', '#e5d8ae'];
    for (let j = 0; j < 84; j++) {
      const a = j * tau / 84 + st.t * .018, side = Math.cos(a) < 0 ? -1 : 1;
      const x = cx + Math.cos(a) * rx + side * st.wreathOpen * rx * .23, y = cy + Math.sin(a) * ry;
      const length = mix([20, 28, 15, 31, 9][material], [20, 28, 15, 31, 9][next], blend) * (ry / 220) * (1 + st.mid * .12);
      const width = mix([8, 5, 4, 2, 1][material], [8, 5, 4, 2, 1][next], blend) * ry / 220;
      c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 + Math.sin(st.t + j) * .045);
      c.globalAlpha = .65 + Math.sin(st.t * .8 + j) ** 2 * .3;
      const color = j === 0 ? st.tokenColor : colors[material];
      poly(c, color, [[-length, 0], [-length * .3, -width], [length, 0], [length * .3, width]]);
      if (material === 0 || material === 1) {
        line(c, '#4f6e70', [[-length, 0], [length, 0]], .7);
        for (let k = -2; k < 3; k++) line(c, '#d9dbc3', [[k * length * .25, 0], [k * length * .25 + length * .12, -width * .65]], .45);
      } else if (material === 2) { line(c, '#c5e7d5', [[-length, 0], [-length * .2, 0], [length * .2, width * 1.5], [length, width * 1.5]], 1); oval(c, '#e1edcb', length, width * 1.5, 1.7 + st.treble, 1.7); }
      else if (material === 3) { c.beginPath(); c.moveTo(-length, 0); c.bezierCurveTo(-length * .3, -width * 3, length * .3, width * 3, length, 0); c.strokeStyle = '#b3e3dd'; c.lineWidth = 1 + st.bass; c.stroke(); }
      else { line(c, '#b5c8d3', [[-length, -3], [0, 2], [length, -3]], .7); oval(c, '#f1e1ad', 0, 2, 1 + st.treble * 2, 1 + st.treble * 2); }
      c.restore();
    }
    for (let side of [-1, 1]) {
      c.save(); c.globalAlpha = .5; c.beginPath();
      for (let j = 0; j <= 40; j++) { const u = j / 40, x = cx + side * (rx * .55 + Math.sin(u * 8 + st.t) * rx * .13), y = feet - u * ry * 1.25; if (j) c.lineTo(x, y); else c.moveTo(x, y); }
      c.strokeStyle = side < 0 ? '#ba93b4' : '#d2b58a'; c.lineWidth = 4 + st.mid * 4; c.stroke(); c.restore();
    }
    actor(c, cx, feet, size, st, { pose: 'dance', wands: true, turn: true, color: '#d1baa9', seed: 3 });
    const s = Math.min(w / 1050, h / 760);
    actor(c, w * .12, h * .25, s * 1.1, st, { pose: 'read', color: '#a69dad', gaze: Math.sin(st.t * .3), seed: 2 });
    poly(c, '#d5cfb7', [[w * .12 - 15 * s, h * .25 - 57 * s], [w * .12, h * .25 - 51 * s], [w * .12 + 15 * s, h * .25 - 57 * s], [w * .12 + 15 * s, h * .25 - 43 * s], [w * .12, h * .25 - 39 * s], [w * .12 - 15 * s, h * .25 - 43 * s]]);
    animal(c, w * .87, h * .19, s, st, 'eagle'); animal(c, w * .12, h * .79, s, st, 'lion'); animal(c, w * .88, h * .79, s, st, 'bull');
  }
  function layerAnchor(kind, w, h) {
    const unit = Math.min(w, h);
    return kind === 'dew' ? { x: w * .52, y: h * .45, r: unit * .24 } : kind === 'garden' ? { x: w * .65, y: h * .35, r: unit * .13 } : kind === 'planet' ? { x: w * .48, y: h * .49, r: unit * .12 } : { x: w * .5, y: h * .48, r: unit * .18 };
  }
  function worldLayer(c, w, h, st, kind) {
    const unit = Math.min(w, h), a = layerAnchor(kind, w, h);
    if (kind === 'dew') {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#123f47'); g.addColorStop(1, '#6b8271'); c.fillStyle = g; c.fillRect(-w * 4, -h * 4, w * 9, h * 9);
      for (let j = 0; j < 15; j++) { c.save(); c.globalAlpha = .1; oval(c, '#c4cda3', hash(j) * w, hash(j + 60) * h, unit * .08, unit * .1); c.restore(); }
      poly(c, '#6a9b76', [[0, h * .74], [w * .34, h * .49], [w * .76, h * .6], [w, h * .82], [w * .3, h * .88]]);
      line(c, '#a1bd8e', [[0, h * .74], [w * .65, h * .72], [w, h * .82]], 2);
      const g2 = c.createRadialGradient(a.x - a.r * .3, a.y - a.r * .3, 0, a.x, a.y, a.r); g2.addColorStop(0, '#b6dddd'); g2.addColorStop(.8, '#5f9b9e'); g2.addColorStop(1, '#d3e5d9'); oval(c, g2, a.x, a.y, a.r, a.r);
      oval(c, '#f4f2d7', a.x - a.r * .35, a.y - a.r * .4, a.r * .12, a.r * .07, -.6);
      if (st.token) { line(c, '#aec7d2', [[w * .8, h * .27], [w * .85, h * .28]], 2); for (let side of [-1, 1]) oval(c, '#b5c9d3', w * .82, h * .27 + side * 7, 15, 3, side * .2); }
    } else if (kind === 'garden') {
      c.fillStyle = '#98b7b3'; c.fillRect(-w * 4, -h * 4, w * 9, h * 9); poly(c, '#74957b', [[-w * 4, h * .63], [0, h * .63], [w * .4, h * .56], [w, h * .69], [w * 5, h * .69], [w * 5, h * 5], [-w * 4, h * 5]]);
      for (let j = 0; j < 23; j++) {
        const x = hash(j) * w, y = h * (.7 + hash(j + 40) * .25), stem = unit * (.04 + hash(j + 10) * .13), sway = Math.sin(st.t * 1.2 + j) * (3 + st.mid * 6);
        line(c, '#486e58', [[x, y], [x + sway, y - stem]], 2);
        for (let k = 0; k < 6; k++) oval(c, j % 3 ? '#d4b48b' : '#c19cab', x + sway + Math.cos(k * tau / 6) * 6, y - stem + Math.sin(k * tau / 6) * 6, 5, 3, k * tau / 6);
      }
      for (let j = 0; j < 12; j++) oval(c, '#e3c9a1', a.x + Math.cos(j * tau / 12) * a.r * 1.1, a.y + Math.sin(j * tau / 12) * a.r * 1.1, a.r * .33, a.r * .17, j * tau / 12);
      oval(c, '#b7b19a', a.x, a.y, a.r, a.r);
      actor(c, w * .24, h * .81, unit / 480, st, { pose: 'wave', color: '#b88d83', seed: 1 });
    } else if (kind === 'planet') {
      stars(c, w, h, st, '#102337'); globe(c, w * .5, h * .51, unit * .4, st);
      oval(c, '#a5c3c1', a.x, a.y, a.r, a.r);
      for (let j = 0; j < 5; j++) { c.save(); c.globalAlpha = .2; c.beginPath(); c.ellipse(a.x, a.y, a.r * (1 + j * .15), a.r * .3, st.t * .2 + j * .3, 0, tau); c.strokeStyle = '#deebd3'; c.stroke(); c.restore(); }
    } else {
      c.fillStyle = '#28304e'; c.fillRect(-w * 4, -h * 4, w * 9, h * 9); glow(c, w * .5, h * .5, unit * .9, '#a3b3b0', .3);
      c.beginPath(); for (let j = 0; j <= 90; j++) { const a = j * tau / 90, r = unit * (.42 + Math.sin(j * .4 + st.t) * .012 + st.bass * .012); const x = w * .5 + Math.cos(a) * r, y = h * .5 + Math.sin(a) * r; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); c.fillStyle = '#616b87'; c.fill(); c.strokeStyle = '#b7c9c3'; c.lineWidth = 5 + st.mid * 3; c.stroke();
      for (let j = 0; j < 45; j++) { const a = j * 2.399 + st.t * .07, r = unit * (.21 + hash(j) * .17); oval(c, j % 3 ? '#9da6b5' : '#d1aeac', w * .5 + Math.cos(a) * r, h * .5 + Math.sin(a) * r, unit * .018, unit * (.009 + st.treble * .004), a); }
      oval(c, '#9ba7ba', a.x, a.y, a.r, a.r);
    }
    return a;
  }
  function worldInDrop(c, w, h, st) {
    const a = worldLayer(c, w, h, st, st.worldLayer), f = st.portal, unit = Math.min(w, h);
    const x = mix(a.x, w * .5, f), y = mix(a.y, h * .5, f), r = mix(a.r, Math.hypot(w, h) * .55, f);
    c.save(); c.globalAlpha = ease((st.phase % 12) / .8); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    // The next world is already inside the object; aperture growth carries us through it.
    const zoom = mix(a.r * 2 / unit, 1, f); c.translate(x - w * .5 * zoom, y - h * .5 * zoom); c.scale(zoom, zoom);
    worldLayer(c, w, h, st, st.nextLayer); c.restore();
    c.save(); c.globalAlpha = (1 - f) * .8; c.beginPath(); c.arc(x, y, r, 0, tau); c.strokeStyle = '#deebe0'; c.lineWidth = 2 + st.treble * 2; c.stroke(); oval(c, '#f3f0d9', x - r * .34, y - r * .42, r * .08, r * .035, -.6); c.restore();
  }
  function jellyfish(c, x, y, s, st) {
    c.save(); c.translate(x, y); c.scale(s, s);
    glow(c, 0, 0, 60, '#b4a7d6', .2 + st.bass * .15);
    oval(c, '#b5a6cf', 0, 0, 23 + st.bass * 4, 16);
    for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo((j - 3) * 5, 7); c.bezierCurveTo((j - 3) * 5 + Math.sin(st.t * 1.7 + j) * 12, 23, (j - 3) * 7 - Math.sin(st.t * 1.2 + j) * 15, 38, (j - 3) * 6 + Math.sin(st.t + j) * 16, 51); c.strokeStyle = j % 2 ? '#d7c8e4' : '#90cbbb'; c.lineWidth = 1.5 + st.treble; c.stroke(); }
    for (let side of [-1, 1]) { oval(c, '#e7e3d4', side * 8, -2, 4, 5); oval(c, '#465d72', side * 8 + Math.sin(st.t * .4), -2, 1.6, 2.5); }
    c.restore();
  }
  function greatDance(c, w, h, st) {
    stars(c, w, h, st, '#13263c');
    const unit = Math.min(w, h), f = st.pullback, r = mix(unit * 1.4, unit * .35, f), cy = mix(h * .91, h * .51, f);
    globe(c, w * .5, cy, r, st, '#8caa92', '#446b85');
    for (let i = 0; i < 6; i++) {
      const pair = Math.floor(i / 2), side = i % 2 ? -1 : 1, lon = -.8 + pair * .7 + (i % 2 ? .18 : 0), lat = -.2 + pair * .17, depth = Math.cos(lon) * Math.cos(lat);
      const size = mix(Math.min(w / 650, h / 500) * 1.45, unit / 900, f) * (.85 + depth * .15);
      const pairedX = w * (.18 + pair * .31) + (i % 2 ? 1 : -1) * size * 20;
      const floorX = mix(w * (.08 + i * .17), pairedX, st.together), floorY = h * (.77 + pair * .035);
      const x = mix(floorX, w * .5 + Math.sin(lon) * Math.cos(lat) * r, f), y = mix(floorY, cy + Math.sin(lat) * r, f);
      if (i === 4) { animal(c, x, y - 25 * size, size * .7, st, 'lion'); continue; }
      c.save(); c.translate(x, y); if (i === 0) c.rotate(st.misstep * -.3);
      actor(c, 0, 0, size, st, { seed: i + 1, robot: i === 1 || i === 5, facing: side, pose: pair === 0 && st.phase > 19 && st.phase < 25 ? 'embrace' : st.together < .8 ? 'wave' : 'dance', sad: i === 0 && st.misstep > .2, gaze: 1, color: ['#c9a18c', '#8bb9bd', '#b991b3', '#aca986', '#baa170', '#9ca9c2'][i] });
      if (i === 0) oval(c, st.tokenColor, -10 * size, -60 * size, 3 * size, 3 * size);
      c.restore();
    }
    const float = h * (.22 + Math.sin(st.t * .4) * .03);
    jellyfish(c, w * (.55 + Math.sin(st.t * .17) * .2), float, mix(unit / 500, unit / 1000, f), st);
    animal(c, w * (.2 + ((st.t * .02) % .6)), h * .18, unit / 1500, st, 'eagle');
  }
  function homeChanged(c, w, h, st) {
    const s = Math.min(w / 950, h / 700), unit = Math.min(w, h), size = Math.min(w / 350, h / 420);
    const wall = c.createLinearGradient(0, 0, w, h); wall.addColorStop(0, '#b7a497'); wall.addColorStop(1, '#76677b'); c.fillStyle = wall; c.fillRect(0, 0, w, h);
    poly(c, '#8d7c69', [[0, h * .73], [w, h * .73], [w, h], [0, h]]);
    for (let j = 0; j < 15; j++) line(c, '#aa9575', [[w * .5, h * .73], [w * (j / 14), h]], .8);
    const dx = w * .13, dy = h * .68, dw = w * .24, dh = h * .52;
    c.fillStyle = '#5a5966'; c.fillRect(dx - 6 * s, dy - dh - 6 * s, dw + 12 * s, dh + 12 * s);
    c.save(); c.beginPath(); c.rect(dx, dy - dh, dw, dh); c.clip();
    const g = c.createLinearGradient(0, dy - dh, 0, dy); g.addColorStop(0, '#50758d'); g.addColorStop(1, '#c8bc9b'); c.fillStyle = g; c.fillRect(dx, dy - dh, dw, dh);
    poly(c, '#6d8c7e', [[dx, dy - dh * .2], [dx + dw * .5, dy - dh * .27], [dx + dw, dy - dh * .1], [dx + dw, dy], [dx, dy]]);
    c.restore();
    const open = .12 + st.arrival * .75; poly(c, '#8d776b', [[dx, dy - dh], [dx + dw * (1 - open), dy - dh + 12 * s], [dx + dw * (1 - open), dy + 12 * s], [dx, dy]]);
    oval(c, '#d2b986', dx + dw * (1 - open) - 8 * s, dy - dh * .42, 2 * s, 3 * s);
    const wx = w * .59, wy = h * .15, ww = w * .34, wh = h * .29;
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); stars(c, w, h, st, '#344b66');
    for (let j = 0; j < 8; j++) {
      const x = wx + ((st.t * .025 + j / 8) % 1) * (ww + 50 * s) - 25 * s, y = wy + wh * .85;
      if (j % 4 === 0) fool(c, x, y, s * .45, st); else if (j % 4 === 1) actor(c, x, y, s * .45, st, { robot: true, pose: 'walk', seed: j, color: '#a6bfc1' }); else if (j % 4 === 2) animal(c, x, y - 10 * s, s * .32, st, 'lion'); else jellyfish(c, x, y - 30 * s, s * .4, st);
    }
    c.restore();
    for (const x of [wx, wx + ww / 2, wx + ww]) line(c, '#d1bca0', [[x, wy], [x, wy + wh]], 5 * s);
    for (const y of [wy, wy + wh]) line(c, '#d1bca0', [[wx, y], [wx + ww, y]], 5 * s);
    const counterX = w * .66, counterY = h * .86 - 56 * size;
    c.fillStyle = '#705f59'; c.fillRect(counterX - 45 * s, counterY, 100 * s, 12 * s);
    oval(c, '#9cb1b0', counterX, counterY - 17 * s, 18 * s, 17 * s); oval(c, '#d6d0b1', counterX, counterY - 33 * s, 13 * s, 3 * s);
    line(c, '#9cb1b0', [[counterX - 15 * s, counterY - 20 * s], [counterX - 29 * s, counterY - 27 * s]], 5 * s);
    c.beginPath(); c.ellipse(counterX + 18 * s, counterY - 18 * s, 9 * s, 11 * s, 0, -1.6, 1.6); c.strokeStyle = '#475663'; c.lineWidth = 3 * s; c.stroke();
    oval(c, st.kettleOn ? '#efba71' : '#7b7576', counterX + 10 * s, counterY - 5 * s, 2 * s, 2 * s);
    if (st.kettleOn) for (let j = 0; j < 16; j++) {
      const u = (st.t * .23 + j / 16) % 1;
      c.save(); c.globalAlpha = st.kettleOn * (1 - u) * (.25 + st.mid * .2); oval(c, '#d8d8c5', counterX - 24 * s + Math.sin(st.t * 2 + u * 5) * u * 7 * s, counterY - (27 + u * 70) * s, (2 + u * 7) * s, (3 + u * 8) * s); c.restore();
    }
    const moveToKettle = ease((st.phase - 16) / 5), tx = mix(mix(dx + dw * .6, w * .43, st.arrival), counterX - 40 * size + 10 * s, moveToKettle), ty = mix(dy, h * .86, st.arrival);
    actor(c, tx, ty, size, st, { pose: st.phase < 11 ? 'walk' : st.phase < 16 ? 'bend' : st.phase < 23 ? 'kettle' : st.greeting > .9 ? 'wave' : 'stand', barefoot: st.shoesOff > .5, color: '#b69c91', seed: 0, gaze: st.greeting });
    const bagDrop = ease((st.phase - 11) / 3), bagX = mix(tx - 30 * size, w * .30, bagDrop), bagY = mix(ty - 27 * size, h * .9 - 22 * size, bagDrop);
    c.fillStyle = '#78697d'; c.fillRect(bagX, bagY, 18 * size, 22 * size); c.strokeStyle = '#c6b298'; c.strokeRect(bagX + 3 * size, bagY - 5 * size, 12 * size, 7 * size);
    if (st.shoesOff > 0) for (let side of [-1, 1]) {
      const sx = mix(tx + side * 9 * size, w * .37 + side * 8 * s, st.shoesOff), sy = mix(ty, h * .91, st.shoesOff) - Math.sin(st.shoesOff * Math.PI) * 20 * s;
      line(c, '#4c4b59', [[sx - 5 * s, sy], [sx + 8 * s, sy + side * 2 * s]], 6 * s);
    }
    const readerX = w * .84, readerY = h * .85, lookUp = ease((st.phase - 7) / 4), bookLift = 1 - lookUp * .5;
    line(c, '#70636c', [[readerX - 25 * s, readerY - 23 * s], [readerX + 25 * s, readerY - 23 * s]], 10 * s);
    actor(c, readerX, readerY, size * .9, st, { pose: st.greeting > .8 ? 'wave' : 'read', color: '#9ba99b', seed: 7, gaze: -lookUp });
    poly(c, '#d3c5a5', [[readerX - 15 * s, readerY - (45 + bookLift * 5) * size], [readerX, readerY - 42 * size], [readerX + 15 * s, readerY - (45 + bookLift * 5) * size], [readerX + 15 * s, readerY - 31 * size], [readerX, readerY - 29 * size], [readerX - 15 * s, readerY - 31 * size]]);
    const flowerX = counterX + 39 * s; line(c, '#789684', [[flowerX, counterY], [flowerX, counterY - 34 * s]], 2 * s); for (let j = 0; j < 6; j++) oval(c, st.tokenColor, flowerX + Math.cos(j * tau / 6) * 6 * s, counterY - 34 * s + Math.sin(j * tau / 6) * 6 * s, 4 * s, 3 * s, j);
    if (st.greeting > .5) glow(c, w * .65, h * .73, unit * .4, '#e6ce9c', .08 + st.treble * .05);
  }
  function partialLine(c, color, points, fraction, width = 2) {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let remaining = lengths.reduce((sum, value) => sum + value, 0) * clamp(fraction);
    c.beginPath(); c.moveTo(...points[0]);
    for (let i = 0; i < lengths.length && remaining > 0; i++) {
      const f = Math.min(1, remaining / Math.max(.001, lengths[i]));
      c.lineTo(mix(points[i][0], points[i + 1][0], f), mix(points[i][1], points[i + 1][1], f)); remaining -= lengths[i];
    }
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function unfinishedWorld(c, w, h, st) {
    stars(c, w, h, st, '#192f45');
    const s = Math.min(w / 1000, h / 750), map = [w * .1, h * .2, w * .8, h * .6];
    const continents = [
      [[.06,.18],[.18,.08],[.29,.17],[.25,.32],[.18,.39],[.23,.48],[.18,.51],[.13,.37],[.08,.32]],
      [[.23,.48],[.34,.49],[.37,.61],[.31,.83],[.25,.91],[.24,.69],[.19,.57]],
      [[.43,.22],[.52,.14],[.59,.18],[.61,.27],[.55,.34],[.48,.3],[.44,.4],[.38,.34]],
      [[.45,.37],[.57,.35],[.64,.47],[.57,.7],[.49,.74],[.43,.56]],
      [[.59,.18],[.72,.11],[.89,.24],[.94,.37],[.84,.42],[.8,.58],[.7,.48],[.63,.32]],
      [[.78,.69],[.88,.65],[.95,.78],[.88,.87],[.78,.83]],
    ];
    c.save(); c.globalAlpha = .9; c.fillStyle = '#425c70'; c.fillRect(...map); c.restore();
    for (let j = 0; j < 9; j++) { line(c, '#738b942e', [[map[0] + map[2] * j / 8, map[1]], [map[0] + map[2] * j / 8, map[1] + map[3]]], .7); line(c, '#738b942e', [[map[0], map[1] + map[3] * j / 8], [map[0] + map[2], map[1] + map[3] * j / 8]], .7); }
    const polygons = continents.map((points, i) => points.map(([x, y]) => [map[0] + x * map[2] + (i === 5 ? st.mischief * 32 * s + st.token * 9 * s : 0), map[1] + y * map[3] - (i === 5 ? st.mischief * 22 * s : 0)]));
    for (let i = 0; i < polygons.length; i++) {
      const p = polygons[i], amount = clamp(st.mapDraw * 1.5 - i * .1);
      c.save(); c.beginPath(); c.rect(map[0], map[1], map[2] * amount, map[3]); c.clip(); poly(c, i === 5 ? st.tokenColor : '#8aa59a', p); c.restore();
      partialLine(c, '#c7d8bd', [...p, p[0]], amount, 1.2 + st.treble);
    }
    for (let i = 0; i < 5; i++) {
      const land = polygons[i], center = land.reduce((p, q) => [p[0] + q[0] / land.length, p[1] + q[1] / land.length], [0, 0]);
      for (let j = 0; j < Math.floor(st.forests * 11); j++) {
        const x = center[0] + (hash(i * 40 + j) - .5) * 80 * s, y = center[1] + (hash(i * 40 + j + 100) - .5) * 70 * s;
        line(c, '#547961', [[x, y], [x, y - (8 + st.mid * 3) * s]], 1.5 * s); poly(c, '#627f6b', [[x - 5 * s, y - 3 * s], [x, y - 15 * s], [x + 5 * s, y - 3 * s]]);
      }
      for (let j = 0; j < Math.floor(st.cities * 7); j++) {
        const x = center[0] + (j - 3) * 7 * s, y = center[1] + 35 * s, height = (7 + hash(i * 30 + j) * 17) * s * st.cities;
        c.fillStyle = '#b8b397'; c.fillRect(x, y - height, 5 * s, height);
        if (st.treble > .3) oval(c, '#f0d6a0', x + 2 * s, y - height * .6, .7 * s, .8 * s);
      }
    }
    const starPoints = Array.from({ length: 9 }, (_, j) => [w * (.12 + j * .094), h * (.11 + Math.sin(j * 1.9) * .035)]);
    partialLine(c, '#a1c9c4', starPoints, ease((st.phase - 23) / 9), s);
    for (let j = 0; j < starPoints.length; j++) { const [x, y] = starPoints[j]; glow(c, x, y, 12 * s, '#d9dcb0', .2 + st.treble * .2); oval(c, '#e1d8ad', x, y, (1 + st.treble * 2) * s, (1 + st.treble * 2) * s); }
    const hx = w * .73, hy = h * .68, holeW = 65 * s * st.mischief, holeH = 90 * s * st.mischief;
    if (st.mischief > 0) {
      c.fillStyle = '#172a40'; c.fillRect(hx - holeW * .5, hy - holeH, holeW, holeH);
      for (let j = 0; j < 20; j++) oval(c, '#d2e5d1', hx + (hash(j) - .5) * holeW, hy - hash(j + 40) * holeH, 1, 1 + st.treble);
      line(c, '#d6c49c', [[hx - holeW * .5, hy], [hx - holeW * .5, hy - holeH], [hx + holeW * .5, hy - holeH], [hx + holeW * .5, hy]], 2 * s);
    }
    c.save(); c.globalAlpha = 1 - ease((st.phase - 43) / 2);
    const walk = ease((st.phase - 32) / 10), fsize = s * .9 * (1 - st.followFool * .7);
    fool(c, mix(w * .92, hx, walk), mix(h * .9, hy, walk), fsize, st, -1); c.restore();
    if (st.phase > 29 && st.phase < 35) text(c, 'Not quite finished...', w * .5, h * .92, Math.min(w, h) * .022, '#d8d4b9');
  }
  function draw(c, w, h, time, { form = 'wreath', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!forms.some(([id]) => id === form)) form = 'wreath';
    const st = stateAt(time, form, { bass, mid, treble }), unit = Math.min(w, h);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.fillStyle = '#142535'; c.fillRect(0, 0, w, h);
    c.save();
    let zoom = st.zoom, focus = [w * .5, h * .5];
    if (form === 'wreath') { const ry = Math.min(h * .34, w * .46); focus = [w * .5 - ry * .014 * 4, h * .47 + ry * .76 - 82 * ry * .014]; }
    if (form === 'unfinished') { zoom = 1 + st.followFool * 5; focus = [w * .73, h * .68 - 45 * Math.min(w / 1000, h / 750)]; }
    if (zoom > 1) { const x = Math.max(w / (2 * zoom), Math.min(w - w / (2 * zoom), focus[0])), y = Math.max(h / (2 * zoom), Math.min(h - h / (2 * zoom), focus[1])); c.translate(w / 2, h / 2); c.scale(zoom, zoom); c.translate(-x, -y); }
    if (form === 'wreath') livingWreath(c, w, h, st);
    else if (form === 'drop') worldInDrop(c, w, h, st);
    else if (form === 'dance') greatDance(c, w, h, st);
    else if (form === 'home') homeChanged(c, w, h, st);
    else unfinishedWorld(c, w, h, st);
    c.restore();
    if (form === 'wreath') {
      const eyeAlpha = Math.max(1 - ease((st.phase - 1.5) / 2), ease((st.phase - 46) / 2));
      if (eyeAlpha > 0) {
        c.save(); c.globalAlpha = eyeAlpha;
        c.fillStyle = '#cba98e'; c.fillRect(0, 0, w, h);
        oval(c, '#e8e2ce', w * .5, h * .5, unit * .39, unit * .16);
        oval(c, '#7c9a9c', w * .5, h * .5, unit * .15, unit * .16); oval(c, '#233b4d', w * .5, h * .5, unit * .065, unit * .11);
        const changed = (st.cycle + (st.phase > 44 ? 1 : 0)) % 2, color = changed ? '#9cdbcc' : '#e8b2c5';
        oval(c, color, w * .5 - unit * .075, h * .5 - unit * .06, unit * .02, unit * .012, -.6);
        line(c, '#765d55', [[w * .5 - unit * .38, h * .5 - unit * .13], [w * .5, h * .5 - unit * .22], [w * .5 + unit * .38, h * .5 - unit * .13]], Math.max(2, unit * .006)); c.restore();
      }
    }
    if (showTitle) { c.save(); c.globalAlpha = .48; text(c, 'XXI / THE WORLD', w * .5, h * .985, unit * .016); c.restore(); }
    if (st.loopFade < 1) { c.fillStyle = `rgba(10,20,33,${1 - st.loopFade})`; c.fillRect(0, 0, w, h); }
    c.restore(); return { ...st, scene: form };
  }
  return { forms, recipes, materials, layers, stateAt, draw };
})();
