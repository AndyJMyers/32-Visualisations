window.TheMoon = (() => {
  const forms = [['lounge', 'Lunar Lounge'], ['reflection', 'False Reflections'], ['eclipse', 'The Other Side']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .8 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = n => { const v = Math.sin(n * 127.1 + 43.7) * 43758.5453; return v - Math.floor(v); };
  const palettes = {
    lounge: { sky: '#061329', haze: '#244971', water: '#092c46', land: '#071c2d', light: '#f5deb0', accent: '#4de4db', pink: '#ed8caf' },
    reflection: { sky: '#210d43', haze: '#a25085', water: '#342157', land: '#211436', light: '#e5c4f9', accent: '#ff947b', pink: '#b4f3ed' },
    eclipse: { sky: '#05050d', haze: '#332e47', water: '#746c83', land: '#c5bec3', light: '#fbf1df', accent: '#f19c47', pink: '#91b9c9' },
  };
  function oval(c, color, x, y, rx, ry, a = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function halo(c, x, y, r, color, opacity = .2) {
    c.save(); c.globalAlpha *= opacity; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function stateAt(time, form = 'lounge', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 24;
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const blowing = ease((phase - 3) / 1) * (1 - ease((phase - 9) / 1));
    const suspicious = ease((phase - 11) / 1) * (1 - ease((phase - 16) / 1));
    const smug = ease((phase - 17) / 1) * (1 - ease((phase - 22) / 1));
    const solo = ease((t % 18 - 7) / 1) * (1 - ease((t % 18 - 13) / 1));
    return { t, phase, form, bass, mid, treble, blowing, suspicious, smug, solo,
      expression: blowing > .5 ? 'blowing silver notes' : suspicious > .5 ? 'something is not quite right' : smug > .5 ? 'unreasonably pleased' : 'welcoming the night',
      blink: t % 5.7 < .13, gaze: Math.sin(t * .7) * .14 + suspicious * .22,
      cheeks: blowing * (.11 + bass * .17), tide: Math.sin(t * .32) * .018 + bass * .022,
      conducting: Math.sin(t * 2.1) * (.3 + mid * .55), noteReach: .65 + mid * .6 + treble * .25,
      eclipse: form === 'eclipse' ? .72 + Math.sin(t * .18) * .2 : 0,
      dogAction: t % 20 < 6 ? 'sniff' : t % 20 < 12 ? 'howl' : t % 20 < 17 ? 'dance' : 'look behind',
      crayfishAction: solo > .5 ? 'take a solo' : t % 18 < 7 ? 'emerge from the pool' : 'bow to the audience',
      reflectionOffset: 4.5 + Math.sin(t * .31) * 2,
    };
  }
  function note(c, x, y, s, color, angle = 0) {
    c.save(); c.translate(x, y); c.rotate(angle); oval(c, color, 0, 0, 4 * s, 2.8 * s, -.4);
    line(c, color, [[3 * s, 0], [3 * s, -14 * s], [10 * s, -11 * s]], 1.6 * s); c.restore();
  }
  function face(c, x, y, r, p, st, reflected = false) {
    const { t, blowing, suspicious, smug, cheeks } = st;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * .36) * .06);
    halo(c, 0, 0, r * 1.75, p.light, .2 + st.bass * .12);
    oval(c, p.light, 0, 0, r * (1 + cheeks * .2), r);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip();
    oval(c, reflected ? '#865a9c' : '#c4b99b', -r * .77, -r * .1, r * .36, r * .98);
    for (let i = 0; i < 18; i++) {
      const a = hash(i) * tau, d = (.65 + hash(i + 20) * .25) * r;
      c.globalAlpha = .1; oval(c, p.sky, Math.cos(a) * d, Math.sin(a) * d, r * (.02 + hash(i + 30) * .05), r * .025);
    }
    c.restore();
    for (const side of [-1, 1]) {
      const ex = side * r * .32, ey = -r * .17 + Math.sin(t * .6 + side) * r * .015;
      const open = st.blink ? .025 : .1 - suspicious * (side === 1 ? .07 : -.02);
      oval(c, '#fff7de', ex, ey, r * .16, r * open);
      if (!st.blink) oval(c, p.sky, ex + st.gaze * r * .2, ey, r * .046, r * Math.min(.06, open));
      line(c, '#675679', [[ex - r * .13, ey - r * (.19 + suspicious * side * .07)], [ex + r * .14, ey - r * (.16 - smug * .08)]], r * .025);
    }
    c.beginPath(); c.arc(r * .32, -r * .17, r * .2, 0, tau); c.strokeStyle = p.accent; c.lineWidth = r * .014; c.stroke();
    line(c, '#a68691', [[r * .01, -r * .08], [r * .1, r * .16], [-r * .02, r * .18]], r * .022);
    for (const side of [-1, 1]) oval(c, '#d79c92', side * r * .58, r * .16, r * (.12 + cheeks), r * (.07 + cheeks * .5));
    const mouthY = r * .44;
    if (blowing > .3) {
      oval(c, '#b66a86', r * .05, mouthY, r * .14, r * .08);
      oval(c, p.sky, r * .07, mouthY, r * (.025 + st.bass * .035), r * .055);
    } else {
      c.beginPath(); c.moveTo(-r * .22, mouthY); c.quadraticCurveTo(0, mouthY + r * (.1 + smug * .15 - suspicious * .14), r * .25, mouthY - smug * r * .06); c.strokeStyle = '#9b5c78'; c.lineWidth = r * .035; c.stroke();
    }
    if (st.form === 'eclipse') {
      c.save(); c.globalAlpha = .88; oval(c, p.sky, -r * st.eclipse, -r * .16, r * .93, r * .96); c.restore();
      c.beginPath(); c.arc(0, 0, r * 1.04, -.8, 1.9); c.strokeStyle = p.accent; c.lineWidth = r * (.025 + st.treble * .025); c.stroke();
    }
    c.restore();
    // Detached gloved hands make the host a conductor, rather than a floating still portrait.
    for (const side of [-1, 1]) {
      const hx = x + side * r * 1.37, hy = y + r * (.65 + Math.sin(t * 2.1 + side) * (.12 + st.mid * .22));
      c.save(); c.translate(hx, hy); c.rotate(side * .4 + st.conducting * side);
      oval(c, p.light, 0, 0, r * .095, r * .15);
      for (let j = 0; j < 3; j++) line(c, p.light, [[r * (j - 1) * .045, -r * .07], [r * (j - 1) * .065, -r * (.24 + j * .025)]], r * .032);
      if (side === 1) line(c, p.accent, [[0, -r * .12], [r * .12, -r * .62]], r * .018);
      c.restore();
    }
    for (let i = 0; i < 14; i++) {
      const u = (t * .11 + i / 14) % 1, strength = .25 + blowing * .75;
      c.save(); c.globalAlpha = Math.sin(u * Math.PI) * strength;
      note(c, x + r * (.12 + u * 3 * st.noteReach), y + r * (.45 - u * .8 + Math.sin(u * 9 + t * 2) * .14), r / 60 * (.6 + st.treble), i % 3 ? p.light : p.accent, Math.sin(t + i) * .3); c.restore();
    }
  }
  function towers(c, w, h, p, st, scale) {
    for (const side of [-1, 1]) {
      const x = w * (side < 0 ? .12 : .88), y = h * .61, tall = h * (side < 0 ? .22 : .3), width = 33 * scale;
      const lean = Math.sin(st.t * .35 + side) * (st.form === 'reflection' ? 22 : 6) * scale;
      c.save(); c.translate(x, y);
      poly(c, p.land, [[-width, 0], [-width + lean, -tall], [width + lean, -tall], [width, 0]]);
      if (st.form === 'eclipse') {
        poly(c, p.accent, [[-width * 1.4 + lean, -tall], [lean, -tall - 35 * scale], [width * 1.4 + lean, -tall]]);
        for (let j = 0; j < 4; j++) line(c, p.pink, [[-width, -j * tall / 4], [width, -j * tall / 4]], scale);
      } else {
        for (let i = -1; i <= 1; i++) poly(c, p.land, [[lean + i * width * .8 - width * .26, -tall], [lean + i * width * .8 - width * .26, -tall - 16 * scale], [lean + i * width * .8 + width * .26, -tall - 16 * scale], [lean + i * width * .8 + width * .26, -tall]]);
      }
      for (let j = 0; j < 3; j++) {
        c.save(); c.globalAlpha = .5 + .4 * Math.sin(st.t * .6 + j + side) ** 2;
        oval(c, p.light, lean * .7, -tall * (.25 + j * .25), 4 * scale, 9 * scale); c.restore();
      }
      c.restore();
    }
  }
  function dog(c, x, y, s, side, p, st, wolf = false) {
    const t = st.t + (wolf ? 2 : 0), phase = t % 20, dance = phase >= 12 && phase < 17;
    const howl = ease((phase - 6) / 1) * (1 - ease((phase - 11) / 1));
    c.save(); c.translate(x + Math.sin(t * .45) * 20 * s, y - (dance ? Math.abs(Math.sin(t * 4)) * (9 + st.bass * 15) * s : 0)); c.scale(side * s, s);
    const coat = wolf ? '#889bab' : '#bb886e';
    c.save(); c.translate(-35, -21); c.rotate(-.5 + Math.sin(t * (dance ? 7 : 2)) * .5);
    line(c, coat, [[0, 0], [-20, -9], [-29, -22]], 9); c.restore();
    for (let i = 0; i < 4; i++) { const a = t * (dance ? 8 : 2) + i * 2; line(c, i % 2 ? coat : '#62697c', [[-24 + i * 15, -15], [-26 + i * 15 + Math.sin(a) * (dance ? 8 : 2), 12]], 7); }
    oval(c, coat, 0, -24, 36, 18);
    c.save(); c.translate(29, -35); c.rotate(-howl * .8 + (phase < 6 ? Math.sin(t * 3) * .1 + .25 : 0));
    oval(c, coat, 0, -9, 15, 18); poly(c, coat, [[-11, -19], [-10, -42], [2, -24]]);
    poly(c, coat, [[8, -13], [32, -8], [23, 3], [5, 4]]); oval(c, p.sky, 30, -7, 4, 3);
    oval(c, p.light, 4, -17, 3.3, 3.6); oval(c, p.sky, 5, -17, 1.6, 2);
    if (howl > .2) oval(c, p.sky, 18, 4, 8, 2 + howl * 5);
    c.restore(); c.restore();
    if (howl > .5) for (let i = 0; i < 3; i++) note(c, x + side * (30 + i * 12) * s, y - (80 + ((t + i) % 3) * 15) * s, s * .7, p.pink, -.2);
  }
  function crayfish(c, x, y, s, p, st) {
    const t = st.t, solo = st.solo;
    c.save(); c.translate(x + Math.sin(t * .9) * 12 * s, y - (3 + st.bass * 8) * Math.abs(Math.sin(t * 3)) * s); c.scale(s, s);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const k = Math.sin(t * 6 + j + side) * (3 + st.mid * 8);
        line(c, p.pink, [[side * 12, j * 7], [side * (26 + k), j * 7 + 8], [side * (38 + k), j * 7 + 3]], 2);
      }
      const armY = -30 - solo * 17 + Math.sin(t * 3 + side) * (6 + st.mid * 14), clawX = side * (36 + Math.sin(t * 2 + side) * 9);
      line(c, p.pink, [[side * 12, 0], [side * 29, -12], [clawX, armY]], 6);
      c.save(); c.translate(clawX, armY); c.rotate(side * (.35 + Math.sin(t * 4) * .3));
      oval(c, p.accent, 0, 0, 11, 17); const gape = .15 + solo * (.25 + st.treble * .4);
      poly(c, p.water, [[0, -19], [-Math.sin(gape) * 17, -4], [Math.sin(gape) * 17, -4]]); c.restore();
    }
    oval(c, p.pink, 0, 6, 14, 30);
    for (let j = 0; j < 5; j++) line(c, p.sky, [[-12 + j, 6 + j * 5], [12 - j, 6 + j * 5]], 1.5);
    poly(c, p.accent, [[0, 29], [-18, 43], [0, 39], [18, 43]]);
    for (let side of [-1, 1]) { line(c, p.pink, [[side * 5, -12], [side * 8, -24]], 2); oval(c, p.light, side * 8, -24, 4, 4); oval(c, p.sky, side * 8 + Math.sin(t) * 1.2, -24, 1.8, 2); }
    c.restore();
    if (solo > .4) for (let j = 0; j < 6; j++) { const u = (t * .4 + j / 6) % 1; note(c, x + Math.sin(j * 2 + u) * 70 * s, y - u * 150 * s, s * (1 + st.treble * .4), p.accent, Math.sin(t + j) * .4); }
  }
  function draw(c, w, h, time, { form = 'lounge', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!palettes[form]) form = 'lounge';
    const st = stateAt(time, form, { bass, mid, treble }), p = palettes[form], { t } = st;
    const s = Math.min(w / 1050, h / 740), waterY = h * (.59 + st.tide), r = Math.min(w * .2, h * .205);
    const mx = w * (form === 'reflection' ? .34 : form === 'eclipse' ? .58 : .47), my = h * .255;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, p.sky); sky.addColorStop(.6, p.haze); sky.addColorStop(1, p.water); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 100; i++) {
      const x = hash(i + 1) * w, y = hash(i + 150) * h * .58;
      c.save(); c.globalAlpha = .2 + Math.sin(t * (.5 + hash(i)) + i) ** 8 * (.5 + st.treble * .3);
      oval(c, p.light, x, y, (.7 + hash(i + 40) * 1.5) * s, (1 + st.treble) * s); c.restore();
    }
    if (form === 'eclipse') {
      for (let j = 0; j < 6; j++) {
        const x = w * j / 5 + Math.sin(t * .3 + j) * 10 * s;
        line(c, p.pink, [[x, 0], [x + 14 * s, h * .12], [x - 9 * s, h * .3]], s * .7);
        oval(c, p.accent, x - 9 * s, h * .3, (4 + st.bass * 6) * s, 4 * s);
      }
      for (let side of [-1, 1]) {
        const edge = side < 0 ? 0 : w;
        poly(c, '#291b3e', [[edge, 0], [edge + -side * w * (.11 + .025 * Math.sin(t * .2)), 0], [edge + -side * w * .04, h * .55], [edge, h * .7]]);
      }
    }
    towers(c, w, h, p, st, s);
    face(c, mx, my, r, p, st);
    if (form === 'reflection') face(c, w * .76, h * .31, r * .61, { ...p, light: '#b8f4d9' }, stateAt(time + 9000, form, { bass: treble, mid, treble: bass }), true);
    c.fillStyle = p.water; c.fillRect(0, waterY, w, h - waterY);
    if (form !== 'eclipse') {
      // The reflected actor has a different clock, and rippled horizontal slices.
      c.save(); c.beginPath(); c.rect(0, waterY, w, h - waterY); c.clip(); c.globalAlpha = form === 'reflection' ? .43 : .18;
      const reflection = stateAt(time + (form === 'reflection' ? st.reflectionOffset * 1000 : 0), form, { bass, mid, treble });
      c.translate(0, waterY * 1.7); c.scale(1, -.7); face(c, mx + Math.sin(t * .6) * 15 * s, my, r, p, reflection, true); c.restore();
      for (let j = 0; j < 42; j++) {
        const u = j / 42, y = waterY + u * (h - waterY), x = mx + Math.sin(j * 2 + t * 1.4) * (15 + u * 85) * s;
        c.save(); c.globalAlpha = .12 + st.treble * .1; line(c, p.light, [[x - (10 + u * 50) * s, y], [x + (10 + u * 50) * s, y + Math.sin(t + j) * 2]], s * (1 + u * 2)); c.restore();
      }
    }
    for (let side of [-1, 1]) {
      const edge = side < 0 ? 0 : w;
      poly(c, p.land, [[edge, h * .61], [edge - side * w * .24, h * .7], [edge - side * w * .36, h], [edge, h]]);
    }
    const path = Array.from({ length: 37 }, (_, i) => { const u = i / 36; return [w * .5 + Math.sin(u * 8 - t * .25) * u * w * .11, waterY + u * (h - waterY)]; });
    line(c, form === 'eclipse' ? '#b3a5a0' : p.accent, path, 2 * s);
    if (form === 'eclipse') {
      for (let i = 0; i < 15; i++) { const x = hash(i + 80) * w, y = h * (.66 + hash(i + 90) * .34); oval(c, '#51495d', x, y, (8 + hash(i) * 26) * s, (3 + hash(i) * 7) * s); }
    } else {
      for (let side of [-1, 1]) for (let j = 0; j < 15; j++) {
        const x = (side < 0 ? w * .025 : w * .975) - side * j * w * .012, y = h * (.9 + hash(j) * .1);
        const tipX = x + Math.sin(t * 1.4 + j) * (9 + st.mid * 16) * s, tipY = y - (45 + hash(j + 5) * 65) * s;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + side * 15 * s, tipY + 15 * s, tipX, tipY); c.strokeStyle = j % 4 ? '#36606b' : p.accent; c.lineWidth = (j % 4 ? 2 : 5) * s; c.stroke();
        if (j % 4 === 0) oval(c, p.light, tipX + side * 3 * s, tipY, 7 * s, 4 * s, -.4 * side);
      }
    }
    dog(c, w * .2, h * .82, s, 1, p, st);
    dog(c, w * .8, h * .79, s * .95, -1, p, st, true);
    const cy = h * .82 + Math.sin(t * .7) * (form === 'eclipse' ? 25 : 4) * s;
    for (let j = 0; j < 13; j++) {
      const x = w * .5 + (j - 6) * 12 * s, y = cy + 48 * s + Math.sin(t * 2 + j * .7) * (2 + st.mid * 6) * s;
      c.fillStyle = j % 3 ? p.light : p.accent; c.fillRect(x - 5 * s, y, 10 * s, 12 * s);
    }
    const emerge = ease((t % 18) / 3);
    crayfish(c, w * .5, cy + (1 - emerge) * 26 * s, s * (.85 + st.solo * .2), p, st);
    if (showTitle) { c.save(); c.textAlign = 'center'; c.font = `${Math.max(10, 13 * s)}px Georgia`; c.fillStyle = p.light; c.globalAlpha = .55; c.fillText('XVIII / THE MOON', w / 2, h * .965); c.restore(); }
    c.restore();
    return { ...st, scene: form, moon: { x: mx, y: my, radius: r }, reflectionExpression: form === 'reflection' ? stateAt(time + st.reflectionOffset * 1000, form).expression : null };
  }
  return { forms, recipes, stateAt, draw };
})();
