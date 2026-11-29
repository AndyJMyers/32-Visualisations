window.CatsDogs = (() => {
  const forms = [['chase', 'Sausage Diplomacy'], ['workshop', 'Delegation Is an Art'], ['shepherd', 'The Wool Board'], ['truce', 'Off Duty']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .5 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x)), mix = (a, b, f) => a + (b - a) * f;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = n => { const r = Math.sin(n * 127.1 + 2.8) * 43758.5453; return r - Math.floor(r); };
  function oval(c, color, x, y, rx, ry, a = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, points, width = 2) { c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, points) { c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function label(c, word, x, y, size, color = '#f5e7bb') { c.font = `bold ${size}px Georgia`; c.textAlign = 'center'; c.fillStyle = color; c.fillText(word, x, y); }
  function note(c, x, y, size, color) { oval(c, color, x, y, size * .24, size * .17, -.3); line(c, color, [[x + size * .2, y], [x + size * .2, y - size], [x + size * .65, y - size * .78]], Math.max(1, size * .1)); }
  function stateAt(time, form = 'chase', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 24, lap = phase / 24;
    return { t, phase, lap, form, bass: clamp(bass), mid: clamp(mid), treble: clamp(treble),
      chase: ease((phase - 3) / 8), returnRun: ease((phase - 14) / 7),
      theft: ease((phase - 1) / 2), surprise: ease((phase - 3) / .3) * (1 - ease((phase - 6) / 1)),
      bump: ease((phase - 11) / .2) * (1 - ease((phase - 13) / 1)),
      lever: ease((phase - 5) / 1) * (1 - ease((phase - 7) / 1)),
      parcels: Math.floor(phase / 4), sheepGather: ease(phase / 15),
      settle: ease((phase - 6) / 6), boop: ease((phase - 14) / 1) * (1 - ease((phase - 17) / 1)),
      mouseJump: ease((phase - 7) / 2), mouseEscape: ease((phase - 9) / 5),
      sausageOwner: phase < 2.2 ? 'table' : phase < 9 ? 'cat' : 'mouse',
      mouseParcel: ease((phase - 8) / 2), cheeseEscape: ease((phase - 10) / 6),
      mouseConduct: phase > 8 && phase < 16, mouseDJ: ease((phase - 3) / 4),
    };
  }
  function cheese(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, '#edca69', [[-13, 0], [12, -8], [14, 8], [-13, 8]]);
    for (const [x, y, r] of [[-7, 4, 2], [3, 1, 2.5], [10, 5, 1.5]]) oval(c, '#b58b45', x, y, r, r);
    c.restore();
  }
  function mouse(c, x, y, s, st, { facing = 1, run = false, prize = '', conduct = false, dj = false } = {}) {
    const step = Math.sin(st.t * 17), bob = run ? Math.abs(step) * (2 + st.bass * 3) : Math.sin(st.t * 2) * .7;
    c.save(); c.translate(x, y - bob * s); c.scale(s * facing, s);
    c.beginPath(); c.moveTo(-9, -12); c.bezierCurveTo(-32, -3, -39, -28 + Math.sin(st.t * 3) * 5, -26, -29); c.strokeStyle = '#c4958c'; c.lineWidth = 2; c.stroke();
    for (const side of [-1, 1]) { const px = side * 6 + (run ? step * side * 6 : 0); line(c, '#9e704c', [[side * 5, -10], [px, -2]], 4); oval(c, '#d6b18b', px + 3, -1, 6, 2.5); }
    oval(c, '#aa7951', -1, -16, 11, 15, run ? -.3 : 0); oval(c, '#dbc09a', 3, -14, 6, 10);
    c.save(); c.translate(6, -33); c.rotate(Math.sin(st.t * 1.1) * .07);
    for (const [ex, ey] of [[-10, -11], [9, -15]]) { oval(c, '#aa7951', ex, ey, 10, 11); oval(c, '#ce9d8e', ex, ey, 6.5, 7); }
    oval(c, '#aa7951', 0, 0, 14, 13); oval(c, '#dfbd94', 9, 5, 11, 7); oval(c, '#3c3034', 18, 1, 3, 2.5);
    for (const ex of [-3, 6]) {
      const blink = st.t % 4 < .12;
      if (blink) line(c, '#423d39', [[ex - 3, -3], [ex + 3, -3]], 1);
      else { oval(c, '#f5e8c9', ex, -4, 4, 5.5); oval(c, '#2e3f3c', ex + 1.5, -3.5, 1.8, 3); }
      line(c, '#5d493f', [[ex - 3, -11], [ex + 3, -12]], 1.2);
    }
    c.beginPath(); c.moveTo(2, 7); c.quadraticCurveTo(9, 13, 15, 6); c.strokeStyle = '#6a4b3c'; c.lineWidth = 1; c.stroke();
    for (let j = 0; j < 2; j++) line(c, '#e5c9a4', [[12, 5 + j * 2], [25, 3 + j * 5]], .7);
    c.restore();
    const handY = conduct ? -38 + Math.sin(st.t * (3 + st.mid * 3)) * 7 : dj ? -25 + Math.sin(st.t * 5) * st.mid * 6 : -20;
    line(c, '#aa7951', [[5, -24], [14, handY]], 4); oval(c, '#d8b591', 14, handY, 3.5, 3);
    if (conduct) line(c, '#edddae', [[14, handY], [28, handY - 16]], 1.5);
    if (prize === 'cheese') cheese(c, 19, -17, .8);
    if (prize === 'sausage') { oval(c, '#a65643', 9, -15, 25, 6, -.2); for (let j = 0; j < 3; j++) line(c, '#dc9a6c', [[-6 + j * 10, -17], [-3 + j * 10, -13]], 1); }
    c.restore();
  }
  function animal(c, x, y, s, st, { kind = 'cat', pose = 'stand', facing = 1, mood = 'smug', seed = 0, sausage = false } = {}) {
    const cat = kind === 'cat', bulldog = kind === 'bulldog', sleep = pose === 'sleep', run = pose === 'run', t = st.t + seed;
    const coat = cat ? '#788ba6' : bulldog ? '#bd9980' : '#343b4c', light = cat ? '#e9ddd0' : '#e5d5b8';
    const stride = Math.sin(t * (run ? 13 : 5)), bob = run ? Math.abs(stride) * (4 + st.bass * 6) : Math.sin(t * 1.6) * (1 + st.bass);
    c.save(); c.translate(x, y - bob * s); c.scale(s * facing, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.globalAlpha = .15; oval(c, '#192737', 0, 0, 54, 8); c.restore();
    // A cat's tail conducts; a dog's tail gives away how much it enjoys the job.
    c.beginPath(); c.moveTo(-38, -31); c.bezierCurveTo(-72, -35, -65 + Math.sin(t * 2) * 12, cat ? -98 : -55, -47, cat ? -83 + Math.sin(t * 2) * 8 : -51); c.strokeStyle = coat; c.lineWidth = cat ? 8 : 12; c.stroke();
    if (!sleep) for (const side of [-1, 1]) for (const rear of [true, false]) {
      const root = rear ? -28 : 24, phase = stride * side * (rear ? -1 : 1), pawX = root + (run ? phase * 18 : Math.sin(t * 2 + side) * 2);
      line(c, side < 0 ? '#5b6576' : coat, [[root, -31], [root - (run ? phase * 6 : 0), -15], [pawX, -3]], bulldog ? 12 : 8);
      oval(c, light, pawX + 4, -3, bulldog ? 11 : 8, 5);
    }
    oval(c, coat, -3, sleep ? -18 : -38, sleep ? 49 : bulldog ? 49 : 40, sleep ? 20 : bulldog ? 33 : 23, run ? stride * .05 : 0);
    if (!cat) oval(c, light, 22, -39, bulldog ? 19 : 13, 22, .1);
    if (sleep) { oval(c, light, 36, -17, 12, 8); oval(c, light, -25, -7, 16, 7); }
    c.save(); c.translate(sleep ? 34 : 38, sleep ? -30 : bulldog ? -68 : -65); c.rotate(sleep ? .26 : mood === 'surprise' ? -.13 : Math.sin(t * .8) * .05);
    if (cat) { poly(c, coat, [[-25, -3], [-25, -36], [-6, -19], [10, -24], [29, -37], [26, 3]]); poly(c, '#c59eaa', [[-21, -12], [-20, -29], [-10, -18]]); poly(c, '#c59eaa', [[15, -20], [25, -29], [24, -10]]); }
    else if (bulldog) { oval(c, coat, -24, -17, 12, 12, -.3); oval(c, coat, 22, -17, 11, 12, .4); }
    else { poly(c, coat, [[-23, -4], [-25, -39], [-3, -19]]); poly(c, coat, [[9, -19], [28, -38], [25, -1]]); }
    oval(c, coat, 0, -2, bulldog ? 32 : 27, bulldog ? 29 : 24);
    if (!cat && !bulldog) poly(c, light, [[-3, -24], [7, -23], [13, 9], [-7, 13]]);
    const blink = t % (4.5 + seed * .1) < .14;
    for (const side of [-1, 1]) {
      const ex = side * 10;
      if (sleep || blink) { c.beginPath(); c.moveTo(ex - 6, -7); c.quadraticCurveTo(ex, -3, ex + 6, -7); c.strokeStyle = '#25303d'; c.lineWidth = 2; c.stroke(); }
      else { oval(c, '#f6edd5', ex, -10, 7, mood === 'surprise' ? 10 : 7); oval(c, cat ? '#a6ca83' : '#74533c', ex + 2, -9, 3.3, 5); oval(c, '#25303d', ex + 2, -9, cat ? 1 : 1.6, 4); }
      const angry = mood === 'cross'; line(c, '#35404f', [[ex - 6, -20 + (angry ? -side * 3 : 0)], [ex + 6, -20 + (angry ? side * 3 : 0)]], 2.5);
    }
    oval(c, light, -8, 6, 15, 11); oval(c, light, 11, 6, 15, 11); oval(c, cat ? '#b78390' : '#34313a', 3, 0, cat ? 5 : 8, cat ? 3.5 : 5);
    line(c, '#66534e', [[3, 3], [3, 12], [11, 10 + (mood === 'cross' ? 6 : -1)]], 1.4);
    if (cat) for (const side of [-1, 1]) for (let j = 0; j < 3; j++) line(c, '#e8dfcf', [[side * 15, 5 + j * 3], [side * 39, j * 6 - 2]], .9);
    if (!cat && mood === 'happy' && !sleep) oval(c, '#c7838b', 7, 15, 5, 8 + st.mid * 2);
    if (sausage) { c.save(); c.translate(20, 15); c.rotate(.2); oval(c, '#a65643', 0, 0, 22, 7); for (let j = 0; j < 3; j++) line(c, '#d78e60', [[-12 + j * 10, -3], [-9 + j * 10, 3]], 1); c.restore(); }
    c.restore();
    if (bulldog) { const collarY = sleep ? -18 : -53; line(c, '#a84b4c', [[20, collarY], [39, collarY + 5]], 9); for (let j = 0; j < 4; j++) poly(c, '#dfd4b4', [[20 + j * 5, collarY - 2], [24 + j * 5, collarY - 10], [26 + j * 5, collarY]]); }
    if (sleep) { c.save(); c.globalAlpha = .5 + .3 * Math.sin(t); label(c, 'z', 31 + Math.sin(t) * 3, -81 - (t % 3) * 7, 16, '#e6d8bd'); c.restore(); }
    c.restore();
  }
  function crate(c, x, y, s, color = '#b78a62') { c.fillStyle = color; c.fillRect(x - s * .5, y - s * .65, s, s * .65); line(c, '#795b4c', [[x - s * .5, y - s * .65], [x + s * .5, y], [x + s * .5, y - s * .65], [x - s * .5, y]], 2); }
  function sheep(c, x, y, s, st, seed) { c.save(); c.translate(x, y + Math.sin(st.t * 3 + seed) * st.bass * 2); c.scale(s, s); for (let j = 0; j < 8; j++) oval(c, '#e8dfc9', Math.cos(j * tau / 8) * 19, -18 + Math.sin(j * tau / 8) * 9, 11, 11); line(c, '#56525a', [[-13, -12], [-13, 4]], 3); line(c, '#56525a', [[13, -12], [13, 4]], 3); oval(c, '#655963', 23, -22, 11, 13); oval(c, '#f8ead1', 27, -25, 3, 4); oval(c, '#273b41', 28, -25, 1, 2); c.restore(); }
  function backdrop(c, w, h, st, form) {
    const colors = { chase: ['#83b6c4', '#e7ca98'], workshop: ['#374750', '#ba906d'], shepherd: ['#95bdc0', '#e7d49d'], truce: ['#1e274b', '#795c71'] }[form];
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (form === 'chase' || form === 'shepherd') {
      oval(c, '#efdaaa', w * .79, h * .17, Math.min(w, h) * .055, Math.min(w, h) * .055);
      for (let j = 0; j < 6; j++) { c.save(); c.globalAlpha = .3; oval(c, '#f5ead0', ((j / 6 + st.t * .003) % 1.2 - .1) * w, h * (.18 + hash(j) * .15), w * .09, h * .025); c.restore(); }
      poly(c, form === 'chase' ? '#88a88e' : '#749c76', [[0, h * .57], [w * .25, h * .45], [w * .62, h * .57], [w, h * .43], [w, h], [0, h]]);
    }
    c.fillStyle = form === 'workshop' ? '#92745c' : form === 'truce' ? '#544658' : form === 'chase' ? '#b5aa8b' : '#92a878'; c.fillRect(0, h * .76, w, h * .24);
  }
  function draw(c, w, h, time, { form = 'chase', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!forms.some(([id]) => id === form)) form = 'chase';
    const st = stateAt(time, form, { bass, mid, treble }), u = Math.min(w, h), s = u / 470;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; backdrop(c, w, h, st, form);
    if (form === 'chase') {
      for (let j = 0; j < 12; j++) { c.fillStyle = j % 2 ? '#ba8c75' : '#ac7d6c'; c.fillRect(j * w / 12, h * .42, w / 12 - 2, h * .19); }
      c.fillStyle = '#dfc091'; c.fillRect(w * .07, h * .69, u * .22, 8 * s); line(c, '#836650', [[w * .1, h * .7], [w * .1, h * .83]], 8 * s);
      if (st.sausageOwner === 'table') oval(c, '#a65643', w * .1, h * .67, 23 * s, 7 * s);
      const forward = st.chase * (1 - st.returnRun), catX = mix(w * .19, w * .85, forward), dogX = mix(w * .08, w * .72, forward);
      animal(c, dogX, h * .85, s * 1.05, st, { kind: 'bulldog', pose: st.phase > 3 && st.phase < 21 ? 'run' : 'stand', facing: st.returnRun > .1 ? -1 : 1, mood: st.surprise > .2 ? 'surprise' : st.sausageOwner === 'mouse' ? 'cross' : 'happy' });
      const catY = h * .68 - Math.sin(st.chase * Math.PI) * u * .12;
      animal(c, catX, catY, s * .83, st, { pose: st.phase > 2 && st.phase < 21 ? 'run' : 'stand', facing: st.returnRun > .1 ? -1 : 1, sausage: st.sausageOwner === 'cat', mood: st.phase >= 9 && st.phase < 13 ? 'surprise' : 'smug' });
      const holeX = w * .91, ground = h * .9;
      oval(c, '#544a48', holeX, ground - 20 * s, 23 * s, 28 * s); c.fillStyle = '#544a48'; c.fillRect(holeX - 23 * s, ground - 20 * s, 46 * s, 22 * s);
      // Meet the moving mouth at the handover, then carry the single sausage home.
      const landingX = catX + 58 * s * .83 - 9 * s * .7, landingY = catY - 50 * s * .83 + 15 * s * .7;
      const mx = mix(mix(w * .56, landingX, st.mouseJump), holeX, st.mouseEscape), my = mix(mix(ground, landingY, st.mouseJump) - Math.sin(st.mouseJump * Math.PI) * u * .13, ground, st.mouseEscape);
      mouse(c, mx, my, s * .7, st, { run: st.phase < 14, prize: st.sausageOwner === 'mouse' ? 'sausage' : '' });
      if (st.phase > 10 && st.phase < 13) label(c, '?', catX + 20 * s, catY - 120 * s, 24 * s, '#fff1bd');
      if (st.bump > .01) for (let j = 0; j < 6; j++) { const a = st.t * 4 + j * tau / 6; label(c, '*', dogX + Math.cos(a) * 43 * s, h * .85 - (105 + Math.sin(a) * 15) * s, 20 * s, '#f8dd73'); }
      if (st.surprise > .2) label(c, '!', dogX, h * .85 - 125 * s, 30 * s, '#fff0c4');
      for (let j = 0; j < 12; j++) { c.save(); c.globalAlpha = st.chase * (1 - st.returnRun) * .17; oval(c, '#eee0c2', dogX - j * 10 * s, h * .85, (2 + j) * s, 5 * s); c.restore(); }
    } else if (form === 'workshop') {
      const beltY = h * .68, catX = w * .74, dogX = w * (.2 + .08 * Math.sin(st.t));
      c.fillStyle = '#574c4c'; c.fillRect(w * .04, beltY, w * .9, 16 * s);
      for (let j = 0; j < 18; j++) oval(c, '#bbab8b', w * (.05 + ((j / 20 + st.t * .08) % .88)), beltY + 7 * s, 4 * s, 4 * s);
      for (let j = 0; j < 3; j++) crate(c, w * (.08 + ((st.t * .055 + j * .28) % .84)), beltY, 30 * s, j % 2 ? '#b5ab7e' : '#c39775');
      for (let j = 0; j < Math.min(5, st.parcels); j++) crate(c, w * .11 + j % 2 * 27 * s, h * .91 - Math.floor(j / 2) * 25 * s, 35 * s);
      animal(c, dogX, h * .91, s * .85, st, { kind: 'collie', pose: 'run', mood: 'happy' });
      const carry = (st.phase % 4) / 4; crate(c, mix(dogX + 45 * s, w * .11, ease(carry)), mix(h * .91 - 57 * s, h * .91 - Math.floor(Math.max(0, st.parcels - 1) / 2) * 25 * s, ease(carry)), 26 * s);
      c.fillStyle = '#ad7c87'; c.fillRect(catX - 65 * s, h * .43, 130 * s, 15 * s); line(c, '#735c68', [[catX - 50 * s, h * .44], [catX - 50 * s, beltY]], 7 * s); line(c, '#735c68', [[catX + 50 * s, h * .44], [catX + 50 * s, beltY]], 7 * s);
      animal(c, catX, h * .43, s * .9, st, { pose: st.lever > .1 ? 'stand' : 'sleep' });
      const leverX = catX - 70 * s; line(c, '#e3c08c', [[leverX, h * .47], [leverX + st.lever * 24 * s, h * .39]], 4 * s); oval(c, '#b94e61', leverX + st.lever * 24 * s, h * .39, 6 * s, 6 * s);
      if (st.lever > .1) line(c, '#788ba6', [[catX - 28 * s, h * .43 - 30 * s], [leverX + st.lever * 24 * s, h * .39]], 7 * s);
      label(c, 'MANAGEMENT', catX, h * .22, 14 * s); label(c, 'DISPATCH', w * .22, h * .22, 14 * s);
      const bx = w * (.08 + ((st.t * .055) % .84)), holeX = w * .89, ground = h * .9;
      oval(c, '#4d4244', holeX, ground - 14 * s, 22 * s, 23 * s);
      const cheeseX = mix(bx, holeX - 8 * s, st.cheeseEscape), cheeseY = mix(beltY - 19 * s, ground - 16 * s, st.cheeseEscape);
      if (st.mouseParcel < 1) cheese(c, bx, beltY - 21 * s, s * .65);
      mouse(c, st.phase < 10 ? bx - 19 * s : cheeseX - 13 * s, st.phase < 10 ? beltY : cheeseY + 16 * s, s * .64, st, { run: st.phase < 16, prize: st.mouseParcel === 1 ? 'cheese' : '' });
    } else if (form === 'shepherd') {
      const cx = w * .58, cy = h * .63;
      for (let j = 0; j < 9; j++) { const a = j * 2.4, startX = w * (.08 + hash(j) * .82), startY = h * (.48 + hash(j + 20) * .37); sheep(c, mix(startX, cx + Math.cos(a) * u * .12, st.sheepGather), mix(startY, cy + Math.sin(a) * u * .07, st.sheepGather), s * .55, st, j); }
      for (let j = 0; j < 2; j++) { const a = st.t * .6 + j * Math.PI, x = cx + Math.cos(a) * Math.min(w * .34, u * .32), y = cy + Math.sin(a) * u * .18; animal(c, x, y, s * .65, st, { kind: 'collie', pose: 'run', facing: Math.sin(a) > 0 ? -1 : 1, mood: 'happy', seed: j * 2 }); }
      line(c, '#79604d', [[w * .09, h * .27], [w * .09, h * .77]], 9 * s); line(c, '#79604d', [[w * .4, h * .27], [w * .4, h * .72]], 9 * s);
      c.beginPath(); c.moveTo(w * .09, h * .4); c.quadraticCurveTo(w * .25, h * .58, w * .4, h * .4); c.lineTo(w * .4, h * .44); c.quadraticCurveTo(w * .25, h * .66, w * .09, h * .44); c.fillStyle = '#c4a47e'; c.fill();
      animal(c, w * .245, h * .46, s * .73, st, { pose: st.mouseConduct ? 'stand' : 'sleep', mood: st.mouseConduct ? 'surprise' : 'smug' });
      const podiumX = w * .49, podiumY = h * .83;
      crate(c, podiumX, podiumY, 40 * s, '#bb986b');
      mouse(c, podiumX, podiumY - 26 * s, s * .75, st, { conduct: true, prize: st.phase > 17 ? 'cheese' : '' });
      if (st.mouseConduct) for (let j = 0; j < 3; j++) note(c, podiumX + (20 + j * 12) * s, podiumY - (80 + j * 10) * s, 10 * s, '#f3dc9e');
      if (st.phase % 6 < 1.7) for (let j = 0; j < 3; j++) note(c, w * .25 + (st.phase % 6) * 12 * s + j * 12 * s, h * .34 - j * 12 * s, 12 * s, '#f0dbab');
    } else {
      const sofaY = h * .73;
      c.fillStyle = '#876276'; c.fillRect(w * .14, h * .49, w * .71, h * .25); oval(c, '#9e7888', w * .14, h * .62, u * .055, h * .12); oval(c, '#9e7888', w * .85, h * .62, u * .055, h * .12);
      const moonX = w * .8; oval(c, '#e2d5aa', moonX, h * .19, u * .05, u * .05);
      for (let j = 0; j < 30; j++) oval(c, '#ddcab2', hash(j) * w, hash(j + 30) * h * .4, 1 + st.treble, 1);
      animal(c, w * .38, sofaY, s * 1.05, st, { kind: 'bulldog', pose: st.settle > .7 ? 'sleep' : 'stand', mood: st.boop > .2 ? 'surprise' : 'happy' });
      animal(c, w * .66 - st.boop * 18 * s, sofaY - 17 * s, s * .83, st, { pose: st.settle > .7 && st.boop < .1 ? 'sleep' : 'stand', facing: -1 });
      if (st.boop > .1) line(c, '#788ba6', [[w * .66 - 38 * s, sofaY - 30 * s], [w * .38 + 60 * s, sofaY - 35 * s]], 7 * s);
      const gx = w * .18, gy = h * .91; c.fillStyle = '#b08c68'; c.fillRect(gx - 20 * s, gy - 25 * s, 70 * s, 25 * s); oval(c, '#2c3247', gx + 15 * s, gy - 26 * s, 25 * s, 6 * s, st.t * .2); poly(c, '#d3b77e', [[gx + 26 * s, gy - 30 * s], [gx + 47 * s, gy - 70 * s], [gx + 85 * s, gy - 82 * s], [gx + 85 * s, gy - 40 * s]]);
      const djX = mix(gx - 15 * s, gx + 5 * s, st.mouseDJ), djY = mix(gy, gy - 27 * s, st.mouseDJ);
      mouse(c, djX, djY, s * .73, st, { run: st.mouseDJ < 1, dj: true });
      cheese(c, gx + 55 * s, gy - 3 * s, s * .8);
      for (let j = 0; j < 7; j++) { const f = (st.t * .2 + j / 7) % 1; c.save(); c.globalAlpha = 1 - f; note(c, gx + 80 * s + f * u * .3, gy - 65 * s - f * u * .35 + Math.sin(st.t * 3 + j) * st.mid * 10, (12 + st.bass * 4) * s, '#e4c9ac'); c.restore(); }
    }
    if (showTitle) { c.save(); c.globalAlpha = .5; label(c, 'CATS & DOGS', w / 2, h * .97, Math.max(10, u * .016)); c.restore(); }
    c.restore(); return { ...st, scene: form };
  }
  return { forms, recipes, stateAt, draw };
})();
