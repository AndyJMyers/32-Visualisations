window.Judgement = (() => {
  const forms = [['trump', 'The Last Trump'], ['review', 'The Life Review'], ['engine', 'Resurrection Engine'], ['morning', 'A Second Morning'], ['gates', 'The Other Place Has a Band']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .7 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const hash = n => { const v = Math.sin(n * 127.1 + 81.7) * 43758.5453; return v - Math.floor(v); };
  function oval(c, color, x, y, rx, ry, angle = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), angle, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, alpha = .25) { c.save(); c.globalAlpha *= alpha; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function text(c, words, x, y, size, color = '#e8d8b4') { c.font = `${Math.max(10, size)}px Georgia`; c.textAlign = 'center'; c.fillStyle = color; c.fillText(words, x, y); }
  function stateAt(time, form = 'trump', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), duration = ['review', 'morning', 'gates'].includes(form) ? 40 : 32, phase = t % duration;
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const awakenings = Array.from({ length: 7 }, (_, i) => ease((phase - 7 - i * 1.55) / 2));
    const assemblies = Array.from({ length: 4 }, (_, i) => ease((phase - 2 - i * 2.5) / 7));
    const memory = Math.min(3, Math.floor(phase / 10)), memoryPhase = phase % 10;
    const embrace = ease((phase - 20) / 5), dawn = ease(phase / 20);
    const souls = Array.from({ length: 6 }, (_, i) => {
      const age = phase - i * 4, heaven = i % 2 === 0;
      return { age, heaven, route: heaven ? 'heaven' : 'hell', approach: ease(age / 3), travel: ease((age - 4) / 5), wings: heaven ? ease((age - 3.6) / 1.2) : 0, harp: heaven && age > 4.8, cloud: heaven && age > 4, dancing: !heaven && age > 8.5 };
    });
    return { t, phase, duration, form, bass, mid, treble, awakenings, assemblies, embrace, dawn, memory,
      souls, envy: ease((phase - 18) / 4), gateOpen: .25 + .75 * Math.sin(phase * Math.PI / 4) ** 2,
      memoryName: ['kindness', 'betrayal', 'embarrassment', 'forgiveness'][memory], door: ease((memoryPhase - 4) / 3),
      zoom: form === 'trump' ? 1 + (1 - ease(phase / 7)) * 7 : form === 'morning' ? 1 + (1 - ease((phase - 2) / 8)) * 5 : 1,
      eyeOpen: ease((phase - .6) / 2), waveStrength: .35 + bass * .55 + mid * .1,
      bricks: Math.min(30, Math.floor(Math.max(0, phase - 7) * 1.2)),
      sleeper: phase < 8 ? 'asleep' : phase < 13 ? 'one suspicious eye' : phase < 24 ? 'under the blanket' : 'five more minutes',
      loopFade: Math.min(ease(phase / .6), 1 - ease((phase - duration + 1.4) / 1.4)),
    };
  }
  function person(c, x, y, scale, st, options = {}) {
    const { robot = false, color = '#b77e69', skin = '#d0a17f', hair = '#62544a', pose = 'stand', expression = 'smile', facing = 1, build = 1, seed = 0, age = 0, gazeY = 0 } = options;
    const t = st.t + seed, breathe = Math.sin(t * 1.5) * (1 + st.bass * 2), dancing = pose === 'dance', walk = pose === 'walk' || dancing ? Math.sin(t * 5) * (dancing ? 14 : 9) : 0;
    c.save(); c.translate(x + (dancing ? Math.sin(t * 3) * (4 + st.bass * 5) * scale : 0), y + (pose === 'laugh' || dancing ? -Math.abs(Math.sin(t * 4)) * (dancing ? 4 + st.bass * 5 : 3) * scale : 0)); c.scale(scale * facing, scale);
    if (dancing) c.rotate(Math.sin(t * 3) * .08);
    if (build < 1) { c.beginPath(); c.rect(-55, -104 * build, 110, 104 * build + 5); c.clip(); }
    const ink = robot ? '#7ac8d2' : '#3d4246', headY = -79 + breathe;
    if (pose === 'sit') { line(c, ink, [[-7, -28], [16, -25], [17, 0]], 5); line(c, ink, [[7, -28], [26, -25], [28, 0]], 5); }
    else { line(c, ink, [[-7, -28], [-9 + walk, -13], [-11 - walk, 0]], 5); line(c, ink, [[7, -28], [10 - walk, -13], [13 + walk, 0]], 5); }
    poly(c, color, [[-12, -62 + breathe], [12, -62 + breathe], [16, -28], [-16, -28]]);
    if (robot) {
      line(c, '#a1d3d5', [[-11, -56 + breathe], [11, -56 + breathe]], 1.3);
      for (let j = 0; j < 3; j++) oval(c, '#b6f2e1', 0, -51 + j * 7, 1.4 + st.mid, 1.4);
    }
    for (let side of [-1, 1]) {
      const shoulder = [side * 12, -57 + breathe];
      let elbow = [side * 20, -43 + breathe], hand = [side * 22, -28 + breathe];
      if (pose === 'wake') { elbow = [side * 29, -58 - Math.sin(t * 2) * 3]; hand = [side * 36, -76 - st.mid * 5]; }
      if (pose === 'inspect') { elbow = [side * 23, -47]; hand = [side * 16, -69 + Math.sin(t * 2 + side) * 4]; }
      if (pose === 'embrace') { elbow = [22, -47 + side * 7]; hand = [39, -53 + side * 12]; }
      if (pose === 'work') { elbow = [side * 22, -47]; hand = [side * 27, -27 - Math.sin(t * 3 + side) * 13]; }
      if (pose === 'wave' && side === 1) { elbow = [22, -71]; hand = [29 + Math.sin(t * 4) * 4, -92]; }
      if (dancing) { elbow = [side * 25, -51 - Math.sin(t * 3 + side) * 13]; hand = [side * 32, -66 - Math.sin(t * 3 + side) * 20]; }
      if (pose === 'harp') { elbow = [side * 18, -43]; hand = [18 + side * 4, -48 + Math.sin(t * 2 + side) * (1 + st.treble * 3)]; }
      line(c, robot ? '#76b3bc' : skin, [shoulder, elbow, hand], 4); oval(c, robot ? '#b3d7d8' : skin, ...hand, 3, 3);
    }
    oval(c, robot ? '#a4c2c9' : skin, 0, headY, 12, 15);
    if (robot) {
      line(c, '#547b8a', [[-9, headY - 8], [-13, headY + 4], [-6, headY + 12]], 2);
      oval(c, '#83dfd0', -13, headY - 2, 3, 5); oval(c, '#83dfd0', 13, headY - 2, 3, 5);
    } else {
      poly(c, age > .6 ? '#c8c3b7' : hair, [[-12, headY], [-12, headY - 12], [-4, headY - 17], [8, headY - 15], [13, headY - 6], [4, headY - 10], [-7, headY - 7]]);
      if (age > .65) line(c, '#bdb5a6', [[-8, headY + 9], [0, headY + 15], [8, headY + 8]], 3);
    }
    const blink = (t % (4.3 + seed * .17)) < .13 || expression === 'closed';
    for (let side of [-1, 1]) {
      const ex = side * 4 + (pose === 'inspect' ? side : pose === 'embrace' ? 1.5 : 0), ey = headY - 1;
      if (blink) line(c, ink, [[ex - 2, ey], [ex + 2, ey]], 1);
      else { oval(c, '#f4e5d4', ex, ey, 2.4, expression === 'uncertain' ? 3 : expression === 'weary' ? 1.5 : 2.2); oval(c, robot ? '#3df0d4' : '#343d43', ex + Math.sin(t * .7) * .5, ey + gazeY, 1, 1.5); }
      line(c, ink, [[ex - 2, ey - 5 + (expression === 'uncertain' ? side : 0)], [ex + 2, ey - 5]], .8);
    }
    if (expression === 'laugh') oval(c, '#684950', 0, headY + 7, 3.5, 4);
    else { c.beginPath(); c.moveTo(-4, headY + 6); c.quadraticCurveTo(0, headY + (expression === 'uncertain' ? 5 : expression === 'weary' ? 6 : 10), 4, headY + 6); c.strokeStyle = '#965c63'; c.lineWidth = 1.2; c.stroke(); }
    c.restore();
  }
  function sleeper(c, w, h, s, st) {
    c.save(); c.translate(w * .87, h * (st.form === 'gates' ? .28 : .91)); c.scale(s, s);
    c.fillStyle = '#665e71'; c.fillRect(-40, -14, 80, 16); line(c, '#9b8c7e', [[-40, 2], [-40, 10]], 3); line(c, '#9b8c7e', [[40, 2], [40, 10]], 3);
    oval(c, '#ddd5bd', -27, -17, 16, 6); oval(c, '#cba082', -25, -23, 9, 10, -.6);
    if (st.sleeper === 'one suspicious eye') oval(c, '#313d48', -22, -24, 1.3, 2);
    else line(c, '#634a49', [[-26, -24], [-22, -24]], 1);
    const cover = st.sleeper === 'under the blanket' ? 25 : 0;
    poly(c, '#8f9a9c', [[-16 - cover, -12 - cover * .6], [10, -25 - Math.sin(st.t * 1.5) * 2], [38, -16], [40, 0], [-17 - cover, 0]]);
    if (st.sleeper === 'five more minutes') { text(c, '5 more minutes...', -8, -51, 11, '#e1d7b7'); line(c, '#b7baa5', [[-14, -42], [-21, -35]], .8); }
    if (st.sleeper === 'asleep') text(c, 'z', -18 + Math.sin(st.t) * 4, -40 - (st.t % 3) * 6, 12, '#b4c2bc');
    c.restore();
  }
  function trumpet(c, w, h, s, st) {
    const t = st.t, x = w * .39, y = h * .31, bx = w * .64, by = h * .26;
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let side of [-1, 1]) for (let j = 0; j < 9; j++) {
      const reach = 70 + j * 5, flap = Math.sin(t * .75 + j * .1) * 8;
      poly(c, j % 2 ? '#cbd6d6' : '#e3dfc9', [[side * 10, -48], [side * (reach + flap), -120 + j * 7], [side * (reach - 15), -30 + j * 2]]);
    }
    poly(c, '#c9c3aa', [[-14, -44], [12, -44], [24, 36], [-24, 36]]); oval(c, '#dcb397', 0, -62, 14, 18);
    poly(c, '#c1a16b', [[-15, -66], [-10, -81], [10, -82], [17, -65], [3, -73]]);
    if (t % 5.1 < .14) line(c, '#4f4947', [[2, -66], [7, -66]], 1);
    else { oval(c, '#f2e1c7', 5, -66, 3, 3); oval(c, '#4d555a', 6, -66, 1.2, 1.8); }
    line(c, '#77634d', [[1, -72], [8, -71]], 1);
    oval(c, '#cc927e', 8, -59, 4 + st.bass * 2, 3); oval(c, '#9c6d5e', 11, -58, 2, 2 + st.mid);
    line(c, '#dcb397', [[10, -40], [24, -46], [43, -60]], 6); c.restore();
    const points = [[x + 10 * s, y - 58 * s], [x + 47 * s, y - 58 * s], [x + 62 * s, y - 36 * s], [x + 30 * s, y - 31 * s], [x + 27 * s, y - 48 * s], [bx - 55 * s, by]];
    line(c, '#b58a4b', points, 13 * s); line(c, '#ebd09a', points, 5 * s);
    poly(c, '#c6a15c', [[bx - 65 * s, by - 9 * s], [bx, by - 62 * s], [bx, by + 62 * s], [bx - 65 * s, by + 9 * s]]);
    oval(c, '#f0d496', bx, by, 36 * s, 64 * s); oval(c, '#9b753e', bx + 2 * s, by, 29 * s, 55 * s); oval(c, '#463c35', bx + 3 * s, by, 18 * s, 40 * s);
    glow(c, bx, by, 100 * s, '#f2d491', .15 + st.bass * .3);
    for (let j = 0; j < 5; j++) {
      const u = (t * .2 + j / 5) % 1;
      c.save(); c.globalAlpha = (1 - u) * st.waveStrength; c.beginPath(); c.ellipse(bx + u * w * .16, by + u * h * .38, (40 + u * 270) * s, (64 + u * 45) * s, -.3, 0, tau); c.strokeStyle = '#e8d4a0'; c.lineWidth = (1 + st.bass * 2) * s; c.stroke(); c.restore();
    }
  }
  function lastTrump(c, w, h, s, st) {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#23354e'); sky.addColorStop(.58, '#a9b6b3'); sky.addColorStop(1, '#3c6979'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    glow(c, w * .6, h * .3, h * .5, '#eddaaa', .25 + st.mid * .15);
    for (let j = 0; j < 8; j++) oval(c, '#cbd2c18a', ((hash(j) + st.t * .004) % 1) * w, h * (.1 + hash(j + 10) * .2), w * .15, h * .02);
    c.fillStyle = '#43697a'; c.fillRect(0, h * .53, w, h * .47);
    for (let j = 0; j < 45; j++) {
      const y = h * (.55 + j * .01), x = hash(j) * w + Math.sin(st.t + j) * 10 * s;
      line(c, '#86a2a4', [[x, y], [x + 25 * s + j * 2 * s, y]], .5 + st.bass);
    }
    trumpet(c, w, h, s, st);
    for (let i = 0; i < 7; i++) {
      const row = i > 3 ? 1 : 0, x = w * (row ? .25 + (i - 4) * .22 : .14 + i * .23), y = h * (row ? .88 : .7), size = s * (row ? 1.5 : 1.1), wake = st.awakenings[i];
      oval(c, '#a4bab655', x, y + 6 * size, 63 * size, 10 * size);
      c.save(); c.beginPath(); c.rect(x - 45 * size, y - 110 * size, 90 * size, 111 * size); c.clip();
      person(c, x, y + (1 - wake) * 98 * size, size, st, { seed: i, skin: i % 2 ? '#be9278' : '#deb99b', color: ['#b98e83', '#adac8d', '#8bb5b4'][i % 3], pose: wake > .85 ? 'wave' : 'wake', expression: wake > .85 ? 'smile' : 'uncertain' }); c.restore();
      poly(c, '#747f82', [[x - 34 * size, y], [x + 34 * size, y], [x + 45 * size, y + 20 * size], [x - 45 * size, y + 20 * size]]);
      c.save(); c.translate(x - 35 * size, y - 3 * size); c.rotate(-wake * 1.85);
      c.fillStyle = '#a4adab'; c.fillRect(0, -3 * size, 70 * size, 8 * size); line(c, '#c4cebf', [[2 * size, -3 * size], [68 * size, -3 * size]], size); c.restore();
    }
  }
  function memoryCard(c, x, y, width, height, st, kind, active) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(st.t * .3 + kind) * .025); const scale = active ? 1.06 : .94; c.scale(scale, scale);
    const colors = ['#b8c8ae', '#8c7e9c', '#c6a886', '#d0bb95'];
    glow(c, 0, 0, width, active ? '#e4d29e' : '#7c96a7', active ? .23 + st.bass * .15 : .08);
    c.fillStyle = '#b4ab93'; c.fillRect(-width / 2 - 3, -height / 2 - 3, width + 6, height + 6);
    c.fillStyle = colors[kind]; c.fillRect(-width / 2, -height / 2, width, height);
    c.save(); c.beginPath(); c.rect(-width / 2, -height / 2, width, height); c.clip();
    const s = Math.min(width / 160, height / 125), yy = height * .32;
    person(c, -width * .21, yy, s * .8, st, { pose: kind === 2 ? 'work' : 'embrace', expression: kind === 1 ? 'uncertain' : 'smile', color: '#a57865', seed: kind });
    person(c, width * .2, yy, s * .8, st, { facing: -1, pose: kind === 1 ? 'walk' : 'embrace', expression: kind === 2 ? 'laugh' : 'smile', color: '#617d83', seed: kind + 3, age: kind === 0 ? .8 : 0 });
    if (kind === 0) { c.fillStyle = '#b99763'; c.fillRect(-9 * s, yy - 47 * s, 18 * s, 10 * s); }
    if (kind === 1) poly(c, '#745268', [[0, yy - 50 * s], [-9 * s, yy - 38 * s], [-2 * s, yy - 31 * s], [-6 * s, yy - 21 * s], [8 * s, yy - 35 * s]]);
    if (kind === 2) { oval(c, '#5c614d', -width * .15, yy + 3 * s, 10 * s, 4 * s); oval(c, '#c35e52', width * .23, yy + 3 * s, 10 * s, 4 * s); }
    c.restore();
    if (active && st.door > 0) {
      c.save(); c.globalAlpha = st.door * .85; c.fillStyle = '#e9dcaa'; const open = width * .45 * st.door;
      poly(c, '#f3dfab', [[-open, -height * .48], [open, -height * .48], [open, height * .49], [-open, height * .49]]);
      for (let j = 0; j < 18; j++) { const u = (st.t * .25 + j / 18) % 1; oval(c, '#fff0cd', (hash(j) - .5) * width, -u * height + height * .5, 1 + st.treble * 2, 1.5); }
      c.restore();
    }
    text(c, ['KINDNESS', 'BETRAYAL', 'EMBARRASSMENT', 'FORGIVENESS'][kind], 0, height / 2 + 18, Math.min(width * .075, 14), '#dcd5b7'); c.restore();
  }
  function lifeReview(c, w, h, s, st) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#171d35'); g.addColorStop(.6, '#4e526d'); g.addColorStop(1, '#92806e'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 70; j++) { const u = (st.t * .02 + hash(j)) % 1; oval(c, '#b5c7ce66', hash(j + 60) * w, (1 - u) * h, 1 + st.treble * 2, 1); }
    const portrait = w < h * .85, cards = Array.from({ length: 4 }, (_, i) => portrait ? [w * (.27 + (i % 2) * .46), h * (.23 + Math.floor(i / 2) * .28)] : [w * (.15 + i * .235), h * (.38 + Math.sin(i) * .04)]);
    for (let i = 0; i < 4; i++) memoryCard(c, ...cards[i], w * (portrait ? .34 : .19), h * (portrait ? .18 : .28), st, i, i === st.memory);
    const px = mix(w * .13, w * .85, ease(st.phase / 37)), py = h * .82;
    line(c, '#c3b49466', [[w * .05, py + 8 * s], [w * .95, py + 8 * s]], s);
    person(c, px, py, s * 1.7, st, { pose: st.door > .7 ? 'wave' : 'walk', expression: st.memory === 1 ? 'uncertain' : 'smile', age: st.phase / 40, color: '#a99888' });
    for (let j = 0; j < 3; j++) { c.save(); c.globalAlpha = .08 * (3 - j); person(c, px - (j + 1) * 19 * s, py + (j + 1) * 4 * s, s * 1.7, st, { pose: 'walk', age: j / 3, color: '#b2a89a' }); c.restore(); }
  }
  function resurrection(c, w, h, s, st) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c122b'); g.addColorStop(.65, '#284558'); g.addColorStop(1, '#172c3a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 7; j++) {
      const x = w * j / 6;
      line(c, '#405b68', [[x, h * .87], [x, h * .18], [x + w * .08, h * .04], [x + w * .16, h * .18]], 10 * s);
      line(c, '#92b8b766', [[x, h * .84], [x, h * .19], [x + w * .08, h * .06]], 1.2 * s);
    }
    const core = [w * .5, h * .25]; glow(c, ...core, h * .34, '#8bd8d2', .2 + st.bass * .25);
    for (let j = 0; j < 5; j++) {
      c.save(); c.translate(...core); c.rotate(st.t * (j % 2 ? -.17 : .12)); c.beginPath(); c.ellipse(0, 0, (35 + j * 13) * s, (10 + j * 5 + st.bass * 8) * s, j * .4, 0, tau); c.strokeStyle = j % 2 ? '#c1a5dc' : '#b2e2cb'; c.lineWidth = 2 * s; c.stroke(); c.restore();
    }
    for (let i = 0; i < 4; i++) {
      const build = st.assemblies[i], front = i < 2, baseX = w * ([.3, .7, .12, .88][i]), baseY = h * (front ? .79 : .64), size = front ? Math.min(w / 450, h / 430) * 1.5 : s * 1.05;
      const meetingX = w * .5 + (i === 0 ? -1 : 1) * 17 * size;
      const x = front ? mix(baseX, meetingX, st.embrace) : baseX;
      line(c, '#526e77', [[baseX - 30 * size, baseY], [baseX + 30 * size, baseY]], 5 * size);
      line(c, '#87b0b166', [core, [baseX, h * .48], [baseX, baseY]], s);
      for (let j = 0; j < 36; j++) {
        const u = (st.t * (.2 + st.mid * .15) + j / 36 + i * .2) % 1, yy = baseY - u * 100 * size;
        if (build < 1 || st.treble > .5) {
          const spread = (1 - build) * 40 + 6;
          c.save(); c.globalAlpha = Math.sin(u * Math.PI) * (.7 - build * .45); c.translate(baseX + Math.sin(j * 2.4 + st.t) * spread * size, yy); c.rotate(st.t + j);
          line(c, i % 2 ? '#96e6db' : '#e5d7b0', [[-3 * size, 0], [3 * size, 0]], 2 * size); c.restore();
        }
      }
      person(c, x, baseY, size, st, { robot: i % 2 === 1, facing: i % 2 ? -1 : 1, build, pose: front && st.embrace > .8 ? 'embrace' : build < .99 ? 'inspect' : i > 1 ? 'laugh' : 'inspect', expression: front && st.embrace > .8 ? 'smile' : build < .99 ? 'uncertain' : 'laugh', color: i % 2 ? '#718eaf' : '#be9c86', seed: i });
      if (front && st.embrace > .8) glow(c, x, baseY - 60 * size, 28 * size, '#d8e4c2', .12);
    }
  }
  function morning(c, w, h, s, st) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#536a82'); g.addColorStop(.55, '#e9ca98'); g.addColorStop(1, '#c2ae87'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    glow(c, w * .73, h * .22, h * .44, '#ffe4a6', .2 + st.dawn * .35 + st.treble * .1);
    oval(c, '#f0d7a4', w * .73, h * .22, 35 * s, 35 * s);
    for (let i = 0; i < 7; i++) {
      const x = w * i / 6, height = h * (.23 + hash(i + 8) * .14), y = h * .68;
      poly(c, i % 2 ? '#8f8b88' : '#aaa18f', [[x - w * .07, y], [x - w * .07, y - height], [x - w * .02, y - height + h * .035], [x, y - height - h * .035], [x + w * .07, y - height + h * .02], [x + w * .07, y]]);
      line(c, '#696b70', [[x, y - height], [x + 8 * s, y - height * .7], [x - 3 * s, y - height * .6], [x + 12 * s, y - height * .3]], 1.4 * s);
      const opening = ease((st.phase - i * 1.4 - 5) / 3), wy = y - height * .57;
      c.fillStyle = '#36444b'; c.fillRect(x - 12 * s, wy - 16 * s, 24 * s, 32 * s);
      c.fillStyle = '#b2a681'; c.fillRect(x - 13 * s, wy - 17 * s, 13 * s * (1 - opening), 34 * s); c.fillRect(x + 13 * s * opening, wy - 17 * s, 13 * s * (1 - opening), 34 * s);
      if (opening > .6) { oval(c, '#d5b69a', x + Math.sin(st.t + i) * 2 * s, wy - 3 * s, 5 * s, 7 * s); line(c, '#d5b69a', [[x, wy + 7 * s], [x + 12 * s, wy - 5 * s]], 3 * s); }
    }
    poly(c, '#b6a88a', [[0, h * .68], [w, h * .68], [w, h], [0, h]]);
    const wallX = w * .2, wallY = h * .86;
    for (let j = 0; j < st.bricks; j++) { c.fillStyle = j % 3 ? '#aa7e60' : '#bc9471'; c.fillRect(wallX + ((j % 6) * 12 + Math.floor(j / 6) % 2 * 6) * s, wallY - (Math.floor(j / 6) + 1) * 7 * s, 11 * s, 6 * s); }
    person(c, wallX - 17 * s, wallY, s * 1.1, st, { pose: 'work', color: '#7d8b82', seed: 2 });
    if (st.phase > 7) { const f = (st.t * .6) % 1; c.fillStyle = '#b38b69'; c.fillRect(wallX - 8 * s + f * 24 * s, wallY - (40 + Math.sin(f * Math.PI) * 12) * s, 10 * s, 6 * s); }
    if (st.phase > 7 && st.bass > .3) for (let j = 0; j < 12; j++) {
      const u = (st.t * .6 + j / 12) % 1;
      c.save(); c.globalAlpha = (1 - u) * st.bass * .6; oval(c, '#e7d6b4', wallX + (hash(j) - .3) * u * 70 * s, wallY - 30 * s - u * 40 * s, (1 + u * 2) * s, (1 + u) * s); c.restore();
    }
    const reunion = ease((st.phase - 8) / 7);
    person(c, w * mix(.69, .73, reunion), h * .81, s * 1.2, st, { pose: reunion > .8 ? 'embrace' : 'walk', color: '#958eaa', expression: reunion > .8 ? 'smile' : 'uncertain', seed: 4 });
    person(c, w * mix(.85, .78, reunion), h * .81, s * 1.2, st, { facing: -1, pose: reunion > .8 ? 'embrace' : 'walk', color: '#af826c', seed: 5 });
    const observerX = w * .46, observerY = h * .84, observerScale = Math.min(w / 450, h / 430) * 1.2;
    line(c, '#6c7772', [[observerX - 24 * observerScale, observerY - 22 * observerScale], [observerX + 24 * observerScale, observerY - 22 * observerScale]], 6 * observerScale);
    person(c, observerX, observerY, observerScale, st, { pose: st.phase > 13 ? 'wave' : 'sit', expression: st.eyeOpen < .8 ? 'closed' : 'smile', age: .7, color: '#c6ac87' });
    for (let j = 0; j < 5; j++) { const x = ((st.t * .022 + hash(j)) % 1) * w, y = h * (.16 + hash(j + 20) * .17); line(c, '#46585d', [[x - 6 * s, y + Math.sin(st.t * 4 + j) * 3 * s], [x, y], [x + 6 * s, y + Math.sin(st.t * 4 + j) * 3 * s]], s); }
  }
  function cloud(c, x, y, width, color = '#e8e8d9') {
    oval(c, color, x, y, width * .5, width * .1);
    for (let j = 0; j < 5; j++) oval(c, color, x + (j - 2) * width * .17, y - Math.sin(j * Math.PI / 4) * width * .06, width * .17, width * (.09 + hash(j) * .025));
  }
  function wings(c, x, y, s, st, amount) {
    c.save(); c.translate(x, y - 57 * s); c.scale(s, s);
    for (let side of [-1, 1]) for (let j = 0; j < 6; j++) {
      const flap = Math.sin(st.t * 1.3 + j * .12) * 3;
      poly(c, j % 2 ? '#cededc' : '#f5ecce', [[side * 8, 0], [side * (13 + amount * (27 + j * 3)), -amount * (31 - j * 6 + flap)], [side * (15 + amount * 18), 12 + j * 2]]);
    }
    c.restore();
  }
  function harp(c, x, y, s, st) {
    c.save(); c.translate(x + 19 * s, y - 47 * s); c.scale(s, s);
    line(c, '#d9bb72', [[-2, 18], [22, 18], [20, -25], [4, -20], [-2, 18]], 3);
    for (let j = 0; j < 6; j++) line(c, '#f0dfb5', [[3 + j * 2.7, -17 - j], [3 + j * 2.7 + Math.sin(st.t * 2 + j) * st.treble * .7, 15]], .65);
    c.restore();
  }
  function cocktail(c, x, y, s, st, seed) {
    const t = st.t + seed;
    c.save(); c.translate(x + Math.sin(t * 3) * (4 + st.bass * 5) * s, y - Math.abs(Math.sin(t * 4)) * (4 + st.bass * 5) * s); c.scale(s, s); c.rotate(Math.sin(t * 3) * .08);
    const yy = -66 - Math.sin(t * 3 + 1) * 20;
    poly(c, '#dbb17c', [[26, yy - 10], [38, yy - 10], [32, yy - 3]]); line(c, '#e5d9af', [[32, yy - 3], [32, yy + 3]], 1); line(c, '#e5d9af', [[29, yy + 3], [35, yy + 3]], 1); c.restore();
  }
  function pearlyGates(c, w, h, s, st) {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8aaabe'); sky.addColorStop(.5, '#ddd9c1'); sky.addColorStop(.59, '#705f7f'); sky.addColorStop(1, '#381e44'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    glow(c, w * .5, h * .18, h * .4, '#fff0ba', .35);
    const gx = w * .5, gy = h * .39, gh = h * .27, gw = Math.min(w * .28, 180 * s);
    cloud(c, gx, gy + 7 * s, w * .85, '#d9e3de');
    for (let side of [-1, 1]) {
      const x = gx + side * gw;
      line(c, '#f4edd4', [[x, gy], [x, gy - gh]], 12 * s);
      for (let j = 0; j < 9; j++) oval(c, '#fff7e5', x, gy - gh * j / 8, 6 * s, 7 * s);
      const leaf = gw * (1 - st.gateOpen * .82);
      for (let j = 0; j < 7; j++) { const xx = x - side * leaf * j / 6; line(c, '#e9d5a0', [[xx, gy], [xx, gy - gh * (.7 + Math.sin(j / 6 * Math.PI) * .16)]], 2 * s); }
      line(c, '#ead7a7', [[x, gy - gh * .7], [x - side * leaf * .5, gy - gh * .86], [x - side * leaf, gy - gh * .7]], 3 * s);
    }
    text(c, 'PEARLY GATES', gx, gy - gh - 14 * s, Math.min(w * .036, 21 * s), '#fff3cd');
    text(c, 'WINGS / CLOUD / HARP', gx, gy - gh + 22 * s, Math.min(w * .026, 13 * s), '#536c80');
    const deskX = w * .44, deskY = h * .59;
    person(c, deskX, deskY, s * 1.25, st, { pose: 'work', color: '#c7c1ac', hair: '#d7d4c9', age: 1, expression: 'weary' });
    c.fillStyle = '#8b8294'; c.fillRect(deskX - 30 * s, deskY - 30 * s, 66 * s, 18 * s);
    const stamp = Math.abs(Math.sin(st.t * Math.PI / 4));
    c.fillStyle = '#72596c'; c.fillRect(deskX + 18 * s, deskY - (37 + stamp * 8) * s, 9 * s, 8 * s);
    line(c, '#cbbd98', [[w * .54, h * .59], [w * .59, h * .49], [w * .57, h * .41]], 3 * s);
    line(c, '#bd755d', [[w * .52, h * .57], [w * .73, h * .75]], 4 * s);
    poly(c, '#bc725a', [[w * .73, h * .75], [w * .73 - 12 * s, h * .75 - 2 * s], [w * .73 + 2 * s, h * .75 - 12 * s]]);
    text(c, 'NEXT!', deskX + 44 * s, deskY - 38 * s, 11 * s, '#655775');
    // Below the issuing desk, damnation has a house band and a surprisingly good bar.
    const clubY = h * .86;
    poly(c, '#42263e', [[0, h * .72], [w, h * .69], [w, h], [0, h]]);
    for (let j = 0; j < 11; j++) {
      const x = w * j / 10, height = (9 + st.bass * 13 + Math.sin(st.t * 4 + j) * 4) * s;
      poly(c, j % 2 ? '#c27450' : '#e7a161', [[x - 9 * s, h * .98], [x - 5 * s, h * .98 - height * .5], [x + Math.sin(st.t * 3 + j) * 5 * s, h * .98 - height], [x + 9 * s, h * .98]]);
      c.save(); c.globalAlpha = .12 + st.bass * .1; poly(c, j % 2 ? '#f49d92' : '#bd8ce1', [[x, h * .64], [x - w * .12, h], [x + w * .12, h]]); c.restore();
    }
    c.save(); c.shadowColor = '#f0a789'; c.shadowBlur = 8 + st.bass * 6;
    text(c, 'HELL / LIVE TONIGHT', w * .69, h * .685, Math.min(w * .04, 23 * s), '#f2b0a1'); c.restore();
    const djX = w * .81, djY = h * .81, djScale = s * .95;
    person(c, djX, djY, djScale, st, { pose: 'work', expression: 'laugh', skin: '#bc7a78', color: '#755078', seed: 9 });
    for (let side of [-1, 1]) poly(c, '#bb8881', [[djX + side * 7 * djScale, djY - 89 * djScale], [djX + side * 13 * djScale, djY - 107 * djScale], [djX + side * 15 * djScale, djY - 86 * djScale]]);
    c.fillStyle = '#3b3452'; c.fillRect(djX - 38 * s, djY - 25 * s, 76 * s, 23 * s);
    for (let j = 0; j < 2; j++) { const xx = djX + (j ? 18 : -18) * s; oval(c, '#8e8096', xx, djY - 24 * s, 13 * s, 4 * s); line(c, '#e8b992', [[xx, djY - 24 * s], [xx + Math.sin(st.t * 3) * 10 * s, djY - 24 * s]], s); }
    for (let side of [-1, 1]) {
      const x = djX + side * 53 * s;
      c.fillStyle = '#292a41'; c.fillRect(x - 15 * s, djY - 40 * s, 30 * s, 43 * s);
      for (let j = 0; j < 2; j++) oval(c, '#a56e93', x, djY - (j ? 10 : 28) * s, (8 + st.bass * 3) * s, (8 + st.bass * 3) * s);
    }
    for (let i = 0; i < 3; i++) {
      const x = w * (.14 + i * .16), y = clubY + (i % 2 ? 22 : 5) * s, scale = Math.min(w / 700, h / 650) * .95;
      person(c, x, y, scale, st, { pose: 'dance', expression: 'laugh', color: ['#c8879c', '#90acaa', '#c1a178'][i], robot: i === 1, seed: i + 2 });
      cocktail(c, x, y, scale, st, i + 2);
    }
    for (let i = 0; i < st.souls.length; i++) {
      const soul = st.souls[i], size = Math.min(w / 750, h / 650), endX = w * (soul.heaven ? .19 + Math.floor(i / 2) * .29 : .55 + Math.floor(i / 2) * .16), endY = h * (soul.heaven ? .42 : .91);
      const queueX = w * (.18 - Math.max(0, -soul.age) * .006);
      const desk = [w * .54, h * .59], from = [mix(queueX, desk[0], soul.approach), h * .59];
      const x = soul.age < 4 ? from[0] : mix(desk[0], endX, soul.travel), y = soul.age < 4 ? from[1] : mix(desk[1], endY, soul.travel) - Math.sin(soul.travel * Math.PI) * h * (soul.heaven ? .025 : .065);
      if (soul.cloud) cloud(c, x, y + 7 * size, 86 * size, '#eef0df');
      if (soul.wings > 0) wings(c, x, y, size, st, soul.wings);
      person(c, x, y, size, st, { seed: i + 12, color: soul.heaven ? '#cac9b3' : ['#c6808b', '#a4ac83', '#a68ab6'][Math.floor(i / 2)], pose: soul.dancing ? 'dance' : soul.harp ? 'harp' : soul.age > 4 ? 'wake' : soul.age >= 0 && soul.age < 3 ? 'walk' : 'stand', expression: soul.dancing ? 'laugh' : soul.heaven && soul.travel > .99 ? 'weary' : soul.age > 4 ? 'uncertain' : 'smile', gazeY: soul.heaven ? st.envy * 1.2 : 0 });
      if (soul.harp) { harp(c, x, y, size, st); oval(c, '#e8d39e', x, y - 103 * size, 14 * size, 3 * size); }
      if (soul.dancing) cocktail(c, x, y, size, st, i + 12);
    }
  }
  function draw(c, w, h, time, { form = 'trump', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!forms.some(([id]) => id === form)) form = 'trump';
    const st = stateAt(time, form, { bass, mid, treble }), s = Math.min(w / 950, h / 700);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.fillStyle = '#142233'; c.fillRect(0, 0, w, h);
    c.save();
    if (st.zoom > 1) {
      const target = form === 'trump' ? [w * .64, h * .26] : [w * .46, h * .84 - 79 * Math.min(w / 450, h / 430) * 1.2];
      const x = Math.max(w / (2 * st.zoom), Math.min(w - w / (2 * st.zoom), target[0])), y = Math.max(h / (2 * st.zoom), Math.min(h - h / (2 * st.zoom), target[1]));
      c.translate(w / 2, h / 2); c.scale(st.zoom, st.zoom); c.translate(-x, -y);
    }
    if (form === 'trump') lastTrump(c, w, h, s, st);
    else if (form === 'review') lifeReview(c, w, h, s, st);
    else if (form === 'engine') resurrection(c, w, h, s, st);
    else if (form === 'gates') pearlyGates(c, w, h, s, st);
    else morning(c, w, h, s, st);
    if (form === 'gates') cloud(c, w * .87, h * .28 + 8 * s, 90 * s, '#e4e8db');
    sleeper(c, w, h, s * .9, st);
    c.restore();
    if (form === 'morning' && st.phase < 3.5) {
      c.save(); c.globalAlpha = 1 - ease((st.phase - 2) / 1.5);
      const x = w * .5, y = h * .5, r = Math.min(w, h) * .35;
      c.fillStyle = '#c6ab91'; c.fillRect(0, 0, w, h); oval(c, '#e9ddc3', x, y, r, r * (.015 + st.eyeOpen * .36));
      c.save(); c.beginPath(); c.ellipse(x, y, r, r * (.015 + st.eyeOpen * .36), 0, 0, tau); c.clip(); oval(c, '#788b87', x, y, r * .32, r * .35); oval(c, '#243d47', x + st.eyeOpen * r * .04, y, r * .13, r * .22); oval(c, '#f0e4c5', x - r * .1, y - r * .1, r * .045, r * .05); c.restore();
      line(c, '#786454', [[x - r, y - r * .25], [x, y - r * .42], [x + r, y - r * .25]], 4 * s); c.restore();
    }
    if (showTitle) { c.save(); c.globalAlpha = .48; text(c, 'XX / JUDGEMENT', w * .5, h * .98, Math.min(w, h) * .016); c.restore(); }
    c.fillStyle = `rgba(10,18,29,${1 - st.loopFade})`; c.fillRect(0, 0, w, h); c.restore();
    return { ...st, scene: form };
  }
  return { forms, recipes, stateAt, draw };
})();
