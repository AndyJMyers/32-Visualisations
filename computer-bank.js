window.ComputerBank = (() => {
  const forms = [['batch', 'The Night Batch'], ['cards', 'Do Not Fold'], ['printer', 'Carriage Control'], ['tapes', 'Reel to Reel'], ['disks', 'The Disk Jockey']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .5 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const palettes = {
    batch: ['#101e2b', '#243e49', '#c4bca3', '#70c8b4'],
    cards: ['#30282b', '#6a4542', '#d2bd94', '#dfae62'],
    printer: ['#112d2b', '#285449', '#bac7ae', '#9cdeb1'],
    tapes: ['#09182e', '#29495d', '#a6b8bf', '#67d6da'],
    disks: ['#211b32', '#53425a', '#b7acb4', '#e4aa71'],
  };
  const hash = n => { const v = Math.sin(n * 127.1 + 29.8) * 43758.5453; return v - Math.floor(v); };
  const cardMessage = 'BATCH 0032   MUSIC INTO LIGHT   KEEP IN SEQUENCE';
  const printLines = ['32 VISUALISATIONS   /   NIGHT OPERATIONS', 'JOB 0113   COMPUTER BANK     STATUS RUNNING', 'INPUT  LOCAL MUSIC     OUTPUT  EXTRAORDINARY VIEW', 'SORT  /  MERGE  /  PRINT  /  REWIND', 'NO CLOUD   NO ACCOUNT   NO ALIBI', 'CHECKSUM OK       OPERATOR STILL AWAKE', 'THE MACHINE IS THINKING ABOUT THE MUSIC', 'END OF PAGE     CONTINUED ON NEXT SHEET'];
  function rect(c, x, y, w, h, color, radius = 3) { c.beginPath(); c.roundRect(x, y, w, h, radius); c.fillStyle = color; c.fill(); }
  function oval(c, x, y, rx, ry, color, angle = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), angle, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, points, color, width = 2) { c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function text(c, words, x, y, size = 10, color = '#d9dec7', align = 'left') { c.font = `${size}px Consolas, monospace`; c.textAlign = align; c.fillStyle = color; c.fillText(words, x, y); }
  function metal(c, x, y, w, h, color) { const g = c.createLinearGradient(x, y, x + w, y); g.addColorStop(0, '#56636b'); g.addColorStop(.08, color); g.addColorStop(.48, '#e0dfd0'); g.addColorStop(.56, color); g.addColorStop(1, '#6d777c'); rect(c, x, y, w, h, g, 5); }
  function lamp(c, x, y, on, color = '#edbb76', r = 2.5) { oval(c, x, y, r + 1, r + 1, '#13272d'); c.save(); c.globalAlpha = .15 + clamp(on) * .85; c.shadowColor = color; c.shadowBlur = on > .5 ? r * 4 : 0; oval(c, x, y, r, r, color); c.restore(); }
  function stateAt(time, form = 'batch', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 28;
    const reelPhase = t % 9, tapeActive = reelPhase > .7 && reelPhase < 6.7;
    const tapeMotion = Math.floor(t / 9) * 6 + Math.max(0, Math.min(6, reelPhase - .7));
    return { t, phase, form, bass: clamp(bass), mid: clamp(mid), treble: clamp(treble),
      cardsRead: Math.min(20, Math.floor(phase * .8)), cardTravel: (phase * .8) % 1,
      printPosition: t * 26 + Math.sin(t * 3) * 2,
      tapeActive, tapePosition: .5 - .43 * Math.cos(tapeMotion * .17),
      reelAngle: -Math.cos(tapeMotion * .17) * 28,
      lid: ease((phase - 2) / 2) * (1 - ease((phase - 18) / 2)),
      liftOld: ease((phase - 4) / 3), putOld: ease((phase - 7) / 3),
      fetchNew: ease((phase - 10) / 3), lowerNew: ease((phase - 13) / 4),
      spin: ease((phase - 20) / 4),
      consoleWord: ['READ', 'SORT', 'MERGE', 'PRINT', 'CHECK', 'READY'][Math.floor(t / 3) % 6],
    };
  }
  function cabinet(c, x, y, w, h, st, p) {
    c.save(); c.shadowColor = '#00000066'; c.shadowBlur = 12; c.shadowOffsetY = 8; metal(c, x, y, w, h, p[2]); c.restore();
    rect(c, x + 7, y + 9, w - 14, h - 20, '#263943', 3);
    line(c, [[x + 5, y + 2], [x + w - 5, y + 2]], '#e6e5d0', 1);
    for (const dx of [10, w - 10]) for (const dy of [7, h - 8]) oval(c, x + dx, y + dy, 1.6, 1.6, '#758087');
    for (let j = 0; j < 5; j++) line(c, [[x + w * .28, y + h - 13 - j * 3], [x + w * .72, y + h - 13 - j * 3]], '#111e29', 1);
    rect(c, x + 6, y + h - 3, 10, 7, '#13232f'); rect(c, x + w - 16, y + h - 3, 10, 7, '#13232f');
  }
  function reel(c, x, y, r, angle, fill, p) {
    oval(c, x, y, r, r, '#849ba2'); oval(c, x, y, r * .93, r * .93, '#27343e');
    oval(c, x, y, r * (.24 + fill * .62), r * (.24 + fill * .62), '#57473b');
    for (let j = 0; j < 4; j++) { const rr = r * (.3 + fill * .57) - j * r * .025; if (rr > r * .25) { c.beginPath(); c.arc(x, y, rr, 0, tau); c.strokeStyle = '#78634a'; c.lineWidth = .7; c.stroke(); } }
    c.save(); c.translate(x, y); c.rotate(angle);
    for (let j = 0; j < 3; j++) { c.save(); c.rotate(j * tau / 3); rect(c, -r * .12, -r * .91, r * .24, r * .75, '#b8c5c6', r * .06); c.restore(); }
    oval(c, 0, 0, r * .23, r * .23, '#d4d7cc'); oval(c, 0, 0, r * .11, r * .11, '#334755'); c.restore();
  }
  function tapeDeck(c, x, y, w, h, st, p, seed = 0) {
    cabinet(c, x, y, w, h, st, p);
    const active = ((st.t + seed * 1.7) % 9) > .7 && ((st.t + seed * 1.7) % 9) < 6.7;
    const clock = st.t + seed * 1.7, motion = Math.floor(clock / 9) * 6 + Math.max(0, Math.min(6, clock % 9 - .7));
    const direction = Math.sin(motion * .17) > 0 ? 1 : -1;
    const angle = -Math.cos(motion * .17) * 28, fill = .5 - .43 * Math.cos(motion * .17);
    const r = w * .205, ry = y + h * .26, lx = x + w * .28, rx = x + w * .72;
    reel(c, lx, ry, r, angle, fill, p); reel(c, rx, ry, r, angle * 1.15, 1 - fill, p);
    const by = y + h * .67, slack = (active ? .02 + st.bass * .025 : .1) * h;
    c.beginPath(); c.moveTo(lx - r * .45, ry + r * .45); c.bezierCurveTo(x + w * .15, by + slack, x + w * .28, by + slack, x + w * .35, by - h * .08); c.lineTo(x + w * .65, by - h * .08); c.bezierCurveTo(x + w * .72, by + slack, x + w * .85, by + slack, rx + r * .45, ry + r * .45); c.strokeStyle = '#231e1e'; c.lineWidth = Math.max(1.5, w * .013); c.stroke();
    for (const xx of [x + w * .25, x + w * .75]) { rect(c, xx - w * .06, y + h * .5, w * .12, h * .26, '#101e2b77'); line(c, [[xx - w * .06, y + h * .5], [xx - w * .06, y + h * .76]], '#7e9ba244', 1); }
    metal(c, x + w * .36, by - h * .12, w * .28, h * .1, '#819393');
    for (let j = 0; j < 8; j++) lamp(c, x + w * (.18 + j * .09), y + h * .83, j === 0 ? Number(active) : Number(Math.sin(st.t * (active ? 4 : .4) + j + seed) > .45) * (.4 + st.mid * .6), j % 3 ? p[3] : '#ebb374', Math.max(1.2, w * .012));
    text(c, active ? direction > 0 ? 'READ > WRITE' : 'REWIND <<' : 'INTERBLOCK', x + w / 2, y + h * .94, Math.max(5, w * .041), p[3], 'center');
  }
  function card(c, x, y, w, h, number = 0, alpha = 1) {
    c.save(); c.globalAlpha *= alpha; c.beginPath(); c.moveTo(x + w * .035, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h * .12); c.closePath(); c.fillStyle = '#d9c8a4'; c.fill();
    for (let col = 0; col < 80; col++) for (let row = 0; row < 12; row++) if (hash(col * 23 + row + number * 331) > .965 && col < 57) { c.fillStyle = '#273337'; c.fillRect(x + w * (.035 + col * .0118), y + h * (.22 + row * .058), w * .007, h * .042); }
    if (w > 120) { text(c, cardMessage, x + w * .04, y + h * .13, w * .015, '#77664d'); text(c, String(number + 1).padStart(6, '0'), x + w * .96, y + h * .94, w * .019, '#77664d', 'right'); }
    c.restore();
  }
  function reader(c, x, y, w, h, st, p) {
    cabinet(c, x, y, w, h, st, p); metal(c, x + w * .05, y + h * .3, w * .9, h * .28, p[2]);
    rect(c, x + w * .08, y + h * .47, w * .84, h * .065, '#13252d');
    for (let j = 0; j < 7; j++) { const a = st.t * 6 + j * tau / 7; oval(c, x + w * (.14 + j * .12), y + h * .51, w * .035, h * .03, '#333d42'); line(c, [[x + w * (.14 + j * .12), y + h * .51], [x + w * (.14 + j * .12) + Math.cos(a) * w * .025, y + h * .51 + Math.sin(a) * h * .02]], '#8b9895', 1); }
    const cw = w * .3, ch = cw * .44, sy = y + h * .39;
    for (let j = 0; j < Math.max(0, 19 - st.cardsRead); j++) card(c, x + w * .02, sy - j * h * .006, cw, ch, st.cardsRead + j + 1);
    for (let j = 0; j < st.cardsRead; j++) card(c, x + w * .68, sy - j * h * .006, cw, ch, j);
    if (st.cardsRead < 20) { const f = ease(st.cardTravel); card(c, mix(x + w * .02, x + w * .68, f), sy - Math.sin(f * Math.PI) * h * .045, cw, ch, st.cardsRead); }
    for (let j = 0; j < 12; j++) lamp(c, x + w * (.1 + j * .069), y + h * .2, Number((Math.floor(st.t * 4 + st.bass * 4) >> (j % 4)) & 1), j % 4 ? p[3] : '#df976c', Math.max(1.2, w * .009));
    text(c, `READ ${String(st.cardsRead).padStart(2, '0')} / 20`, x + w * .5, y + h * .76, w * .034, p[3], 'center');
    text(c, 'DO NOT FOLD  /  SPINDLE  /  MUTILATE', x + w * .5, y + h * .91, w * .021, '#d4d6bc', 'center');
  }
  function printer(c, x, y, w, h, st, p) {
    cabinet(c, x, y, w, h, st, p);
    const px = x + w * .16, py = y + h * .39, pw = w * .68, ph = h * .5, spacing = Math.max(8, w * .023), scroll = st.printPosition % spacing;
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.fillStyle = '#e0dec4'; c.fillRect(px, py, pw, ph);
    for (let j = -1; j < ph / spacing + 2; j++) {
      const yy = py + j * spacing + scroll, index = Math.floor(st.printPosition / spacing) - j;
      if (index % 2 === 0) { c.fillStyle = '#a4bca0'; c.fillRect(px, yy, pw, spacing); }
      text(c, `${String(Math.max(0, index)).padStart(4, '0')}  ${printLines[((index % printLines.length) + printLines.length) % printLines.length]}`, px + pw * .055, yy + spacing * .73, w * .012, '#3e5a48');
      for (const xx of [px + pw * .02, px + pw * .98]) oval(c, xx, yy + spacing * .5, spacing * .14, spacing * .18, '#2d4142');
    }
    c.restore();
    for (let j = 0; j < Math.min(12, Math.floor(st.phase * 1.1)); j++) { const yy = y + h * .92 + j * 3; rect(c, x + w * .12 - (j % 2) * 4, yy, w * .76, 3, j % 2 ? '#c1c6a9' : '#e1debf', 0); }
    const vibration = Math.sin(st.t * 42) * (1 + st.treble * 2);
    metal(c, x + w * .09, y + h * .2 + vibration, w * .82, h * .16, p[2]);
    for (let j = 0; j < 20; j++) { const on = Math.sin(st.t * 29 + j * .7) > .5; rect(c, x + w * (.14 + j * .036), y + h * .29 + (on ? st.mid * 2 : 0), w * .02, h * .05, on ? '#bcbba5' : '#5c6b6b', 0); }
    for (let j = 0; j < 5; j++) lamp(c, x + w * (.25 + j * .12), y + h * .12, .4 + Math.sin(st.t * 4 + j) ** 2 * .6, p[3], Math.max(1.2, w * .008));
  }
  function diskPack(c, x, y, s, angle = 0, covered = false) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let j = 0; j < 7; j++) { const yy = j * 4; oval(c, 0, yy, 41, 12, '#5b6065'); oval(c, 0, yy - 1, 41, 10, j % 2 ? '#a58f74' : '#c6b397'); }
    oval(c, 0, 0, 41, 10, '#c6b99b');
    for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(0, 0, 10 + j * 6, 2.5 + j * 1.4, 0, 0, tau); c.strokeStyle = '#817d6a'; c.lineWidth = .5; c.stroke(); }
    line(c, [[Math.cos(angle) * 9, Math.sin(angle) * 2], [Math.cos(angle) * 37, Math.sin(angle) * 9]], '#e1d5b9', 2);
    rect(c, -8, -8, 16, 11, '#8a9593', 2); oval(c, 0, -8, 8, 3, '#d9d9c6');
    if (covered) { rect(c, -44, -17, 88, 42, '#c8d6ca66', 7); c.beginPath(); c.ellipse(0, -17, 44, 13, 0, 0, tau); c.fillStyle = '#cbd8cc88'; c.fill(); line(c, [[-12, -22], [-12, -35], [12, -35], [12, -22]], '#bec8bf', 4); }
    c.restore();
  }
  function diskScene(c, w, h, st, p) {
    const s = Math.min(w / 860, h / 660), dx = w * .38, dy = h * .64, rackX = w * .78, rackY = dy + 30 * s;
    cabinet(c, dx - 120 * s, dy - 40 * s, 240 * s, 190 * s, st, p);
    oval(c, dx, dy - 30 * s, 85 * s, 29 * s, '#23333e');
    c.save(); c.translate(dx - 95 * s, dy - 50 * s); c.scale(1, 1 - st.lid * .85); metal(c, 0, -70 * st.lid * s, 190 * s, 70 * s, p[2]); c.restore();
    const oldX = mix(dx, rackX, st.putOld), oldY = mix(dy - st.liftOld * 80 * s, rackY - 80 * s, st.putOld);
    diskPack(c, oldX, oldY - 27 * s, s * 1.55, Math.min(st.phase, 2) * 4, st.putOld > .9);
    line(c, [[rackX - 70 * s, rackY - 130 * s], [rackX - 70 * s, rackY + 120 * s], [rackX + 70 * s, rackY + 120 * s], [rackX + 70 * s, rackY - 130 * s]], '#687e87', 6 * s);
    for (const yy of [-80, 20, 120]) line(c, [[rackX - 70 * s, rackY + yy * s], [rackX + 70 * s, rackY + yy * s]], '#8f9b9b', 5 * s);
    diskPack(c, rackX, rackY + 77 * s, s, 0, true);
    const newX = mix(rackX, dx, st.fetchNew), newY = mix(rackY + 20 * s, dy - 80 * s, st.fetchNew) + st.lowerNew * 53 * s;
    diskPack(c, newX, newY, s * 1.55, (st.t - 20) * 5 * st.spin, st.fetchNew < .05);
    const activeX = st.phase < 10 ? oldX : newX, activeY = st.phase < 10 ? oldY - 27 * s : newY;
    const touch = st.phase > 4 && st.phase < 17, operatorX = touch ? Math.min(w * .88, activeX + 90 * s) : dx + 140 * s, operatorY = dy + 125 * s;
    // Both hands track the moving pack, so lifting and placing are visible actions.
    for (const side of [-1, 1]) line(c, [[operatorX + side * 13 * s, operatorY - 67 * s], [operatorX + side * 19 * s, operatorY - 30 * s], [operatorX + side * 26 * s, operatorY]], '#3d4d5e', 10 * s);
    rect(c, operatorX - 27 * s, operatorY - 145 * s, 54 * s, 82 * s, '#d0c6ae', 9 * s);
    for (const side of [-1, 1]) { const hx = touch ? activeX + side * 41 * s : operatorX + side * 39 * s, hy = touch ? activeY : operatorY - 68 * s; line(c, [[operatorX + side * 24 * s, operatorY - 130 * s], [mix(operatorX + side * 43 * s, hx, .5), mix(operatorY - 95 * s, hy, .5)], [hx, hy]], '#b9977f', 8 * s); oval(c, hx, hy, 6 * s, 5 * s, '#d0ab8a'); }
    oval(c, operatorX, operatorY - 170 * s, 21 * s, 27 * s, '#c6a483'); rect(c, operatorX - 22 * s, operatorY - 193 * s, 44 * s, 13 * s, '#726554', 5 * s); line(c, [[operatorX - 18 * s, operatorY - 172 * s], [operatorX + 18 * s, operatorY - 172 * s]], '#34444d', 2 * s);
    for (const side of [-1, 1]) oval(c, operatorX + side * 10 * s, operatorY - 172 * s, 8 * s, 5 * s, '#acb9ae77');
    if (st.t % 4.5 > .16) for (const side of [-1, 1]) oval(c, operatorX + side * 10 * s, operatorY - 172 * s, 1.5 * s, 2 * s, '#33444b');
    line(c, [[operatorX - 7 * s, operatorY - 157 * s], [operatorX + 7 * s, operatorY - 157 * s]], '#8b6555', 1.5 * s);
    text(c, '32', operatorX, operatorY - 116 * s, 9 * s, '#4b6269', 'center');
    const status = st.phase < 2 ? 'QUIESCE' : st.phase < 4 ? 'OPEN' : st.phase < 10 ? 'UNLOAD PACK' : st.phase < 17 ? 'LOAD PACK' : st.phase < 20 ? 'LOCK' : st.spin < 1 ? 'SPIN UP' : 'ONLINE';
    text(c, status, dx, dy + 80 * s, 12 * s, p[3], 'center');
    for (let j = 0; j < 9; j++) lamp(c, dx + (j - 4) * 15 * s, dy + 105 * s, st.spin * Number(Math.sin(st.t * 6 + j) > 0), p[3], 3 * s);
  }
  function consolePanel(c, x, y, w, h, st, p) {
    metal(c, x, y, w, h, p[2]); rect(c, x + 12, y + 10, w - 24, h * .45, '#172d35');
    for (let row = 0; row < 4; row++) for (let col = 0; col < 32; col++) lamp(c, x + w * (.06 + col * .028), y + h * (.11 + row * .085), Number(Math.sin(st.t * (2 + row) + col * .91) > .15 + .7 * (1 - st.bass)), col % 7 ? '#e6bb77' : p[3], w * .0035);
    text(c, `${st.consoleWord}   /   MUSIC CHANNEL ACTIVE`, x + w * .5, y + h * .7, w * .024, '#243d42', 'center');
    for (let j = 0; j < 18; j++) rect(c, x + w * (.08 + j * .047), y + h * .79, w * .034, h * .1, j % 6 ? '#4b6269' : '#b56d5e', 2);
  }
  function draw(c, w, h, time, { form = 'batch', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!palettes[form]) form = 'batch';
    const st = stateAt(time, form, { bass, mid, treble }), p = palettes[form], u = Math.min(w, h);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 11; j++) line(c, [[w * .5, h * .51], [w * (j / 10), h]], '#77918c22', 1);
    for (let j = 0; j < 5; j++) line(c, [[0, h * (.56 + j * .1)], [w, h * (.56 + j * .1)]], '#77918c22', 1);
    for (let j = 0; j < 4; j++) rect(c, w * (.08 + j * .25), h * .055, w * .12, 3 + st.treble * 2, '#c5d6bc55', 1);
    if (form === 'batch') {
      const portrait = h > w * 1.1, bw = portrait ? w * .35 : Math.min(w * .17, h * .23), bh = portrait ? Math.min(h * .23, bw * 1.9) : h * .47;
      for (let j = 0; j < 4; j++) { const x = portrait ? w * (.1 + (j % 2) * .47) : w * .08 + j * w * .215, y = portrait ? h * (.17 + Math.floor(j / 2) * .29) : h * .22; tapeDeck(c, x, y, bw, bh, st, p, j); }
      consolePanel(c, w * .2 + Math.sin(st.t * .14) * w * .025, h * (portrait ? .8 : .76), w * .6, h * .12, st, p);
      if (showTitle) text(c, 'BANK 0032  /  OVERNIGHT BATCH', w / 2, h * .13, u * .021, p[3], 'center');
    } else if (form === 'cards') {
      const cw = Math.min(w * .86, h * 1.1), ch = Math.min(h * .53, cw * .57);
      reader(c, (w - cw) / 2, h * .35, cw, ch, st, p);
      const titleW = Math.min(w * .55, h * .6); card(c, (w - titleW) / 2 + Math.sin(st.t * .3) * u * .025, h * .11, titleW, titleW * .44, st.cardsRead);
    } else if (form === 'printer') {
      const pw = Math.min(w * .79, h * .9), ph = Math.min(h * .68, pw * .75);
      printer(c, (w - pw) / 2, h * .17, pw, ph, st, p);
      if (showTitle) text(c, 'GREEN BAR / CONTINUOUS FORM', w / 2, h * .1, u * .018, p[3], 'center');
    } else if (form === 'tapes') {
      const dw = Math.min(w * .4, h * .54), dh = Math.min(h * .73, dw * 1.6);
      for (let j = 0; j < 2; j++) tapeDeck(c, w * (.06 + j * .48), h * .18, dw, dh, st, p, j);
      const transfer = (st.t * .34) % 1;
      for (let j = 0; j < 14; j++) { c.save(); c.globalAlpha = .2 + st.mid * .45; lamp(c, w * (.44 + .1 * ((transfer + j / 14) % 1)), h * .56 + Math.sin(j * .5 + st.t * 2) * u * .016, st.tapeActive ? 1 : .1, p[3], 1 + st.treble); c.restore(); }
      if (showTitle) text(c, 'TAPE TO TAPE   /   READ AFTER WRITE', w / 2, h * .1, u * .018, p[3], 'center');
    } else diskScene(c, w, h, st, p);
    const vignette = c.createRadialGradient(w / 2, h / 2, u * .25, w / 2, h / 2, Math.hypot(w, h) * .55); vignette.addColorStop(0, '#00000000'); vignette.addColorStop(1, '#02081488'); c.fillStyle = vignette; c.fillRect(0, 0, w, h);
    if (showTitle) text(c, 'COMPUTER BANK', w / 2, h * .975, Math.max(10, u * .015), '#cad6c0', 'center');
    c.restore(); return { ...st, scene: form };
  }
  return { forms, recipes, stateAt, draw };
})();
