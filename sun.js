window.TheSun = (() => {
  const forms = [['sky', 'The Same Small Sky'], ['furnace', 'A Furnace Without Walls'], ['eclipse', 'The Black Sun'], ['wind', 'Where the Light Goes']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .7 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // Approximate diameter ratios, not distances. Motions and solar activity are artistically accelerated.
  // https://science.nasa.gov/solar-system/skywatching/eclipses/solar-eclipses/2024-solar-eclipse/total-solar-eclipse-2024-the-moons-moment-in-the-sun/
  const ratios = { moon: 400, earth: 109 };
  const palettes = {
    sky: { core: '#fff1a4', body: '#ef9e35', edge: '#ae3d26', cell: ['#efb24a', '#ffd67b', '#d97b2c', '#f5c367'], loop: '#f6b85b', space: '#0a1526' },
    furnace: { core: '#fff0cc', body: '#dc5d29', edge: '#6b1422', cell: ['#f69c4c', '#ffc783', '#b94522', '#df7433'], loop: '#ffb5a0', space: '#140b19' },
    eclipse: { core: '#e5f9ff', body: '#4f84a2', edge: '#292358', cell: ['#6aa7b8', '#afd9dc', '#76568e', '#4c718e'], loop: '#b8a5ee', space: '#050615' },
    wind: { core: '#fff2bb', body: '#f3ba50', edge: '#ad6230', cell: ['#f7ce7a', '#ffe6a9', '#d99640', '#f1b45b'], loop: '#eae5ba', space: '#061c29' },
  };
  function oval(c, color, x, y, rx, ry, a = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, opacity = .3) {
    c.save(); c.globalAlpha *= opacity; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function stateAt(time, form = 'sky', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 48;
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const reveal = ease((phase - 8) / 7), dive = ease((phase - 22) / 8), home = ease((phase - 40) / 8);
    const flarePhase = t % 13, flare = ease((flarePhase - 4) / .7) * (1 - ease((flarePhase - 7) / 3));
    const comparison = form === 'sky' && phase >= 15 && phase < 22;
    return { t, phase, form, bass, mid, treble, reveal, dive, home, comparison,
      scene: form === 'sky' ? phase < 8 ? 'earthbound' : phase < 15 ? 'leaving the small sky' : phase < 22 ? 'true scale' : phase < 40 ? 'into the furnace' : 'homecoming' : form,
      diameterRatio: comparison ? ratios.moon : Math.exp(Math.log(ratios.moon) * reveal),
      flare, loopHeight: .18 + bass * .12 + flare * .13, convection: .7 + mid * .65,
      particleSpeed: .14 + bass * .1 + treble * .08,
      eclipseOpen: form === 'eclipse' ? ease((t % 36 - 7) / 8) * (1 - ease((t % 36 - 29) / 7)) : 1,
    };
  }
  function space(c, w, h, st, p) {
    c.fillStyle = p.space; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 120; j++) {
      c.save(); c.globalAlpha = .15 + Math.sin(st.t * .5 + j) ** 8 * (.45 + st.treble * .25);
      oval(c, '#d6e9ef', hash(j) * w, hash(j + 160) * h, .6 + hash(j + 20) * 1.3, .7 + hash(j + 20)); c.restore();
    }
  }
  function solarDisc(c, x, y, r, st, p, activity = 1) {
    const { t, bass, mid, treble } = st;
    glow(c, x, y, r * 1.65, p.body, .2 + bass * .09);
    for (let j = 0; j < 48; j++) {
      const a = j * tau / 48 + t * .007, length = r * (.12 + hash(j) * .22 + bass * .07), inner = r * .97;
      c.save(); c.globalAlpha = .06 + Math.sin(t * .8 + j) ** 2 * .07;
      line(c, p.loop, [[x + Math.cos(a) * inner, y + Math.sin(a) * inner], [x + Math.cos(a + .025) * (r + length), y + Math.sin(a + .025) * (r + length)]], Math.max(1, r * .022)); c.restore();
    }
    const g = c.createRadialGradient(x - r * .25, y - r * .3, 0, x, y, r); g.addColorStop(0, p.core); g.addColorStop(.65, p.body); g.addColorStop(1, p.edge);
    oval(c, g, x, y, r, r);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let j = 0; j < 1500; j++) {
      const latitude = Math.asin(hash(j + 100) * 2 - 1), longitude = hash(j) * tau + t * .025, depth = Math.cos(latitude) * Math.cos(longitude);
      if (depth <= 0) continue;
      const dx = Math.cos(latitude) * Math.sin(longitude), dy = Math.sin(latitude), size = r * (.018 + hash(j + 50) * .024);
      const sx = x + dx * r, sy = y + dy * r;
      c.save(); c.globalAlpha = .3 + .35 * Math.sin(t * st.convection + j) ** 2;
      const cx = sx + Math.sin(t * .65 + j) * size * .3, cy = sy + Math.cos(t * .6 + j) * size * .3;
      poly(c, p.cell[j % 4], Array.from({ length: 6 }, (_, k) => {
        const a = k * tau / 6 + hash(j + 60), breathe = .82 + Math.sin(t * st.convection + j + k) * .13;
        return [cx + Math.cos(a) * size * Math.max(.12, depth) * breathe, cy + Math.sin(a) * size * (.75 + mid * .15) * breathe];
      }));
      c.restore();
    }
    for (let j = 0; j < 42; j++) {
      const lon = hash(j + 260) * tau + t * .025, lat = Math.asin(hash(j + 320) * 1.7 - .85), depth = Math.cos(lat) * Math.cos(lon);
      if (depth <= .05) continue;
      const sx = x + Math.cos(lat) * Math.sin(lon) * r, sy = y + Math.sin(lat) * r, span = r * (.035 + hash(j + 170) * .08);
      const lift = span * (.6 + Math.sin(t * .45 + j) * .3 + bass * .4);
      c.save(); c.globalAlpha = .18; c.beginPath(); c.moveTo(sx - span * depth, sy); c.quadraticCurveTo(sx, sy - lift, sx + span * depth, sy); c.strokeStyle = p.edge; c.lineWidth = r * .004; c.stroke(); c.restore();
      const u = (t * st.particleSpeed + hash(j + 33)) % 1;
      c.save(); c.globalAlpha = Math.sin(u * Math.PI) * (.3 + treble * .5);
      oval(c, p.core, sx + (u * 2 - 1) * span * depth, sy - 2 * (1 - u) * u * lift, Math.max(.6, r * .003), Math.max(.6, r * .005)); c.restore();
    }
    for (let j = 0; j < 6; j++) {
      const a = t * .025 + j * 1.1, depth = Math.cos(a);
      if (depth <= 0) continue;
      const sx = x + Math.sin(a) * r * .8, sy = y + Math.sin(j * 2.3) * r * .48;
      oval(c, p.edge, sx, sy, r * (.025 + hash(j) * .026) * depth, r * .025, -.3);
      oval(c, '#35212b', sx, sy, r * .013 * depth, r * .012);
      if (activity) for (let k = 0; k < 5; k++) {
        const u = (t * (.25 + mid * .15) + k / 5) % 1, height = Math.sin(u * Math.PI) * r * st.loopHeight;
        c.save(); c.globalAlpha = Math.sin(u * Math.PI) * .5;
        oval(c, p.core, sx + (u - .5) * r * .2 * depth, sy - height, r * (.003 + treble * .003), r * .007); c.restore();
      }
    }
    c.restore();
    if (!activity) return;
    for (let j = 0; j < 10; j++) {
      const a = hash(j + 300) * tau + Math.sin(t * .09 + j) * .04, spread = .045 + hash(j) * .1;
      const start = [x + Math.cos(a - spread) * r * .99, y + Math.sin(a - spread) * r * .99], end = [x + Math.cos(a + spread) * r * .99, y + Math.sin(a + spread) * r * .99];
      const height = r * st.loopHeight * (j === 1 ? 1.5 : .3 + hash(j)) * (.45 + Math.sin(t * .19 + j) ** 4 * .75);
      const control = [x + Math.cos(a) * (r + height * 2), y + Math.sin(a) * (r + height * 2)];
      for (let shell = 0; shell < 3; shell++) {
        c.save(); c.globalAlpha = shell ? .17 : .7; c.beginPath(); c.moveTo(...start); c.quadraticCurveTo(...control, ...end); c.strokeStyle = shell ? p.body : p.loop; c.lineWidth = r * (.007 + shell * .012); c.stroke(); c.restore();
      }
      for (let k = 0; k < 9; k++) {
        const u = (t * st.particleSpeed + k / 9 + j * .12) % 1, v = 1 - u;
        oval(c, p.core, v * v * start[0] + 2 * v * u * control[0] + u * u * end[0], v * v * start[1] + 2 * v * u * control[1] + u * u * end[1], Math.max(.5, r * .004), Math.max(.5, r * .004));
      }
    }
    const a = -.65, push = st.flare * r * (.45 + bass * .4);
    if (st.flare > .01) for (let j = 0; j < 35; j++) {
      const u = (t * .3 + j / 35) % 1, angle = a + (hash(j) - .5) * .7;
      c.save(); c.globalAlpha = st.flare * (1 - u) * .65;
      line(c, j % 3 ? p.loop : p.core, [[x + Math.cos(angle) * (r + u * push), y + Math.sin(angle) * (r + u * push)], [x + Math.cos(angle) * (r + u * push + r * .035), y + Math.sin(angle) * (r + u * push + r * .035)]], r * .005); c.restore();
    }
  }
  function moon(c, x, y, r) {
    oval(c, '#b8bec4', x, y, r, r);
    for (let j = 0; j < 11; j++) { const a = hash(j) * tau, d = hash(j + 25) * r * .75; oval(c, '#929ba7', x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.04 + hash(j + 9) * .1), r * .06); }
  }
  function earth(c, x, y, r, t) {
    oval(c, '#507fa6', x, y, r, r);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let j = 0; j < 7; j++) oval(c, '#8ca77f', x + Math.sin(j * 2.4 + t * .04) * r * .85, y + Math.cos(j * 1.7) * r * .7, r * .3, r * .24, j);
    c.restore();
  }
  function garden(c, w, h, st) {
    const s = Math.min(w / 1100, h / 750), t = st.t;
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#547faa'); sky.addColorStop(.7, '#f3d9a2'); sky.addColorStop(1, '#b0b473'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) oval(c, '#e7dcb666', ((hash(j) + t * .005) % 1) * w, h * (.17 + hash(j + 40) * .3), w * .1, h * .017);
    poly(c, '#8b9a68', [[0, h * .7], [w * .22, h * .64], [w * .52, h * .72], [w * .8, h * .63], [w, h * .68], [w, h], [0, h]]);
    poly(c, '#73864f', [[0, h * .83], [w * .5, h * .76], [w, h * .84], [w, h], [0, h]]);
    for (let j = 0; j < 21; j++) {
      const x = hash(j + 30) * w, y = h * (.83 + hash(j + 60) * .15), height = (25 + hash(j) * 70) * s, sway = Math.sin(t * 1.5 + j) * (4 + st.mid * 7) * s;
      line(c, '#567645', [[x, y], [x + sway, y - height]], 3 * s);
      for (let k = 0; k < 10; k++) { const a = k * tau / 10 + t * .07; oval(c, '#e9bc54', x + sway + Math.cos(a) * 9 * s, y - height + Math.sin(a) * 9 * s, 6 * s, 3 * s, a); }
      oval(c, '#765531', x + sway, y - height, 5 * s, 5 * s);
    }
    c.save(); c.translate(w * .51, h * .83 - Math.abs(Math.sin(t * 1.5)) * 2 * s); c.scale(s, s);
    line(c, '#d6c7a3', [[-5, 0], [-9, 32]], 5); line(c, '#d6c7a3', [[5, 0], [10, 32]], 5);
    poly(c, '#db8863', [[-13, -36], [13, -36], [17, 2], [-17, 2]]); oval(c, '#e5b690', 0, -49, 11, 14); oval(c, '#ead596', 0, -58, 20, 4);
    line(c, '#e5b690', [[-12, -30], [-22, -20], [-32, -28 + Math.sin(t * 2) * 7]], 4); line(c, '#e5b690', [[12, -30], [25, -46], [30, -62]], 4);
    line(c, '#9e794a', [[30, -61], [30, -111]], 2);
    poly(c, '#d67d5b', [[30, -111], [76 + Math.sin(t * 2) * 5, -101], [65, -85], [30, -91]]); c.restore();
    return { sun: [w * .32, h * .28], moon: [w * .76, h * .36], radius: Math.min(w * .11, h * .12) };
  }
  function label(c, text, x, y, s, color = '#e7dfc1') { c.fillStyle = color; c.font = `${Math.max(10, s)}px sans-serif`; c.textAlign = 'center'; c.fillText(text, x, y); }
  function scaleMarks(c, w, h, r, st) {
    const moonX = w * .82, moonY = h * .48, earthX = w * .82, earthY = h * .69;
    moon(c, moonX, moonY, r / ratios.moon); earth(c, earthX, earthY, r / ratios.earth, st.t);
    for (const [x, y, name] of [[moonX, moonY, 'MOON'], [earthX, earthY, 'EARTH']]) {
      c.save(); c.globalAlpha = .6; c.beginPath(); c.arc(x, y, 9, .4, tau - .4); c.strokeStyle = '#b4c3cf'; c.lineWidth = .7; c.stroke(); line(c, '#b4c3cf', [[x, y + 12], [x, y + 26]], .7); label(c, name, x, y + 42, Math.min(w, h) * .014); c.restore();
    }
    label(c, 'One Sun. About 400 lunar diameters.', w * .5, h * .9, Math.min(w, h) * .024);
    label(c, 'Diameters to the same scale; positions arranged for comparison.', w * .5, h * .94, Math.min(w, h) * .014, '#91a7b6');
  }
  function wind(c, w, h, st, p) {
    const r = Math.min(w * .5, h * .56), x = -r * .48, y = h * .48, ex = w * .76, ey = h * .54, er = Math.min(w, h) * .08;
    solarDisc(c, x, y, r, st, p);
    for (let j = 0; j < 180; j++) {
      const u = (st.t * st.particleSpeed * .22 + hash(j)) % 1, band = hash(j + 80) - .5;
      let px = mix(r * .52, w * 1.08, u), py = ey + band * h * .9 + Math.sin(u * 9 + st.t * .3 + j) * h * .014;
      const influence = Math.exp(-(((px - ex) / (er * 2)) ** 2));
      py += Math.sign(band || 1) * influence * er * 1.2;
      c.save(); c.globalAlpha = Math.sin(u * Math.PI) * (.3 + st.treble * .5); line(c, j % 3 ? '#e1dcab' : '#9bd8ca', [[px, py], [px - 5 - st.bass * 12, py]], .7 + st.treble); c.restore();
    }
    for (let side of [-1, 1]) for (let j = 0; j < 6; j++) {
      const reach = side < 0 ? 2 + j * .3 : 4 + j * .5;
      c.save(); c.globalAlpha = .15 + st.bass * .1; c.beginPath(); c.moveTo(ex, ey - er * .8); c.bezierCurveTo(ex + side * er * reach, ey - er * (3 + j * .2), ex + side * er * reach, ey + er * (3 + j * .2), ex, ey + er * .8); c.strokeStyle = '#6fbfae'; c.lineWidth = .8; c.stroke(); c.restore();
    }
    earth(c, ex, ey, er, st.t);
    for (let j = 0; j < 23; j++) {
      const u = j / 22, ax = ex - er * .7 + u * er * 1.4, ay = ey - er * (.55 + Math.sin(u * Math.PI) * .3);
      c.save(); c.globalAlpha = .3 + Math.sin(st.t * 2 + j) ** 2 * .35; line(c, j % 2 ? '#85e1b2' : '#b998ed', [[ax, ay], [ax + Math.sin(st.t + j) * er * .12, ay - er * (.12 + st.mid * .35)]], 2); c.restore();
    }
    label(c, 'The solar wind meets a magnetic world', w * .55, h * .86, Math.min(w, h) * .024);
    label(c, 'Earth enlarged to reveal its magnetic field', w * .55, h * .9, Math.min(w, h) * .014, '#8eafa9');
  }
  function draw(c, w, h, time, { form = 'sky', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!palettes[form]) form = 'sky';
    const st = stateAt(time, form, { bass, mid, treble }), p = palettes[form], unit = Math.min(w, h);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; space(c, w, h, st, p);
    let sunRadius = unit * .32, moonRadius = sunRadius / ratios.moon;
    if (form === 'sky') {
      const layout = { sun: [w * .32, h * .28], moon: [w * .76, h * .36], radius: Math.min(w * .11, h * .12) };
      const earthly = 1 - st.reveal;
      if (earthly > 0 || st.home > 0) { c.save(); c.globalAlpha = Math.max(earthly, st.home); garden(c, w, h, st); c.restore(); }
      const view = st.reveal * (1 - st.home), close = st.dive * (1 - st.home);
      sunRadius = mix(layout.radius, unit * .32, view) * (1 + close * 2.8);
      const sx = mix(layout.sun[0], w * .39, view), sy = mix(layout.sun[1], h * .46, view) + close * h * .28;
      solarDisc(c, sx, sy, sunRadius, st, p, view);
      const ratio = Math.exp(Math.log(ratios.moon) * view); moonRadius = sunRadius / ratio;
      if (close < .85) { c.save(); c.globalAlpha = 1 - ease(close / .85); moon(c, mix(layout.moon[0], w * .82, view), mix(layout.moon[1], h * .48, view), moonRadius); c.restore(); }
      if (st.comparison) scaleMarks(c, w, h, sunRadius, st);
      if (view < .4) {
        c.save(); c.globalAlpha = 1 - view / .4; const r = sunRadius;
        for (let side of [-1, 1]) oval(c, '#815837', sx + side * r * .26, sy - r * .08, r * .045, r * (st.t % 5 < .15 ? .01 : .065));
        c.beginPath(); c.arc(sx, sy + r * .05, r * .29, .2, Math.PI - .2); c.strokeStyle = '#9e6343'; c.lineWidth = r * .045; c.stroke(); c.restore();
      }
    } else if (form === 'furnace') {
      const pull = .5 - .5 * Math.cos(st.t * .11);
      sunRadius = unit * mix(.9, .38, pull); solarDisc(c, w * (.46 + Math.sin(st.t * .06) * .08), h * mix(.86, .48, pull), sunRadius, st, p);
      if (pull > .85) { const er = sunRadius / ratios.earth; earth(c, w * .85, h * .68, er, st.t); label(c, 'EARTH / SAME DIAMETER SCALE', w * .75, h * .77, unit * .014); }
    } else if (form === 'eclipse') {
      sunRadius = unit * (.28 + st.eclipseOpen * .08);
      const sx = w * .48, sy = h * .47;
      solarDisc(c, sx, sy, sunRadius, st, p);
      moonRadius = sunRadius / Math.exp(Math.log(ratios.moon) * st.eclipseOpen);
      oval(c, '#050615', sx + st.eclipseOpen * sunRadius * 1.6, sy + st.eclipseOpen * sunRadius * .3, moonRadius, moonRadius);
      if (st.eclipseOpen > .9) { line(c, '#aab7cb', [[sx + sunRadius * 1.6, sy + sunRadius * .3 + 8], [sx + sunRadius * 1.6, sy + sunRadius * .3 + 24]], .7); label(c, 'MOON', sx + sunRadius * 1.6, sy + sunRadius * .3 + 39, unit * .014); }
    } else wind(c, w, h, st, p);
    if (showTitle) { c.save(); c.globalAlpha = .48; label(c, 'XIX / THE SUN', w * .5, h * .98, unit * .016); c.restore(); }
    c.restore(); return { ...st, sunRadius, moonRadius, ratios };
  }
  return { forms, recipes, ratios, stateAt, draw };
})();
