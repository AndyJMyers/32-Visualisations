window.DeathArcana = (() => {
  const forms = [['waltz', 'The Last Waltz'], ['earth', 'What the Earth Keeps'], ['rider', 'The Pale Rider'], ['metamorphosis', 'Metamorphosis'], ['cards', 'Not Today']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const palettes = [
    ['#10172d', '#513d57', '#e0bd80', '#e7ddd0'],
    ['#142a28', '#553e39', '#bf9d66', '#96cfa4'],
    ['#343d54', '#b49f97', '#e6dcc0', '#8cc8a5'],
    ['#101631', '#433465', '#c9abef', '#b8fff0'],
    ['#0c1526', '#233e49', '#e6bb79', '#f8dfaa'],
  ];
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const wrap = (x, n) => x - Math.floor(x / n) * n;
  function oval(c, colour, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau); c.fillStyle = colour; c.fill();
  }
  function line(c, colour, points, width = 2) {
    c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p => c.lineTo(...p));
    c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function poly(c, colour, points) {
    c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function glow(c, x, y, radius, colour, alpha = .6) {
    c.save(); c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, colour); g.addColorStop(1, colour + '00');
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2); c.restore();
  }
  function skull(c, x, y, s = 1, turn = 0, brow = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(turn);
    oval(c, '#d8d5c5', 0, 0, 19, 23);
    poly(c, '#d8d5c5', [[-13, 12], [13, 12], [11, 27], [-10, 27]]);
    for (const side of [-1, 1]) {
      oval(c, '#1a2031', side * 8, 0, 5.5, 7, side * .18);
      line(c, '#787c7b', [[side * 3, -11 - brow * 4], [side * 14, -10]], 2);
    }
    poly(c, '#444b51', [[0, 6], [-3, 13], [3, 13]]);
    for (let i = -2; i <= 2; i++) line(c, '#7c817a', [[i * 4, 16], [i * 4, 23]], 1);
    line(c, '#8c9287', [[-11, 18], [11, 18]], 1); c.restore();
  }
  function hand(c, x, y, colour = '#d8d5c5', angle = 0) {
    c.save(); c.translate(x, y); c.rotate(angle);
    oval(c, colour, 0, 0, 6, 4);
    for (let i = 0; i < 4; i++) line(c, colour, [[-3 + i * 2, -1], [-4 + i * 3, -9], [-2 + i * 3, -12]], 1.4);
    c.restore();
  }
  function flower(c, x, y, s, t, colour = '#eabf92') {
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, '#8dbb93', [[0, 18], [0, 0]], 1.4);
    for (let i = 0; i < 7; i++) {
      const a = i * tau / 7 + t * .1;
      oval(c, colour, Math.cos(a) * 6, Math.sin(a) * 6, 5, 3, a);
    }
    oval(c, '#fff0bf', 0, 0, 3.5, 3.5); c.restore();
  }
  function moth(c, x, y, s, t, colour) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * .7) * .4);
    const flap = .18 + .82 * Math.abs(Math.sin(t * 7));
    for (const side of [-1, 1]) {
      oval(c, colour, side * 9 * s * flap, -3 * s, 11 * s * flap, 8 * s, side * .35);
      oval(c, '#f5ddb688', side * 7 * s * flap, 5 * s, 7 * s * flap, 5 * s, -side * .3);
      oval(c, '#23344b', side * 11 * s * flap, -4 * s, 2 * s, 2 * s);
    }
    line(c, '#f9dfb9', [[0, -8 * s], [0, 10 * s]], 2 * s); c.restore();
  }
  function reaper(c, x, y, s, t, { arm = [60, -111], lean = 0, scythe = false, brow = 0 } = {}) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(lean);
    const sway = Math.sin(t * 1.9) * 8;
    const robe = c.createLinearGradient(-50, -180, 50, 5);
    robe.addColorStop(0, '#111929'); robe.addColorStop(.5, '#30324a'); robe.addColorStop(1, '#101728');
    c.beginPath(); c.moveTo(-29, -167); c.bezierCurveTo(-51, -115, -30, -68, -65 + sway, 2);
    c.quadraticCurveTo(0, 16, 59 + sway, 1); c.bezierCurveTo(36, -70, 47, -115, 29, -167);
    c.closePath(); c.fillStyle = robe; c.fill();
    for (let i = -3; i <= 3; i++) {
      c.beginPath(); c.moveTo(i * 7, -142); c.quadraticCurveTo(i * 8 + sway, -59, i * 15 + sway, 0);
      c.strokeStyle = '#8b87a537'; c.lineWidth = 1.3; c.stroke();
    }
    oval(c, '#101525', 0, -186, 35, 45);
    skull(c, 0, -187, .85, Math.sin(t * .5) * .035, brow);
    line(c, '#9a99a1', [[-26, -162], [-14, -144], [0, -137], [21, -152]], 1);
    line(c, '#202739', [[24, -150], [45, -121], arm], 17);
    line(c, '#bcbda8', [[36, -135], [43, -125], arm], 3);
    hand(c, ...arm, '#dddac6', -.3);
    line(c, '#1b2236', [[-27, -149], [-50, -100], [-40, -76]], 16);
    hand(c, -40, -76, '#c9ccb9', -.2);
    if (scythe) {
      line(c, '#9b825c', [[-42, 7], [-48, -253]], 4);
      c.beginPath(); c.moveTo(-49, -250); c.bezierCurveTo(5, -278, 79, -261, 102, -207);
      c.bezierCurveTo(58, -239, 13, -242, -49, -236); c.closePath(); c.fillStyle = '#b8c7c9'; c.fill();
      line(c, '#f7e9c7', [[-44, -249], [9, -252], [58, -238]], 1);
    }
    c.restore();
  }
  function dancer(c, x, y, s, t, colour, fade = 1, turn = 0) {
    c.save(); c.globalAlpha *= fade; c.translate(x, y); c.scale(s, s); c.rotate(turn);
    const swing = Math.sin(t * 2) * 14;
    oval(c, '#24203266', 0, 4, 44, 8);
    for (const side of [-1, 1]) line(c, '#bdafa4', [[side * 12, -27], [side * 15 + swing * side, 0]], 6);
    c.beginPath(); c.moveTo(-18, -145); c.quadraticCurveTo(-31, -116, -14, -96);
    c.bezierCurveTo(-25, -73, -46, -40, -61 - swing, -20);
    c.quadraticCurveTo(0, 7, 63 - swing, -20); c.quadraticCurveTo(17, -87, 16, -99);
    c.quadraticCurveTo(32, -123, 18, -145); c.closePath(); c.fillStyle = colour; c.fill();
    for (let i = -2; i <= 2; i++) line(c, '#efc9a94a', [[i * 7, -92], [i * 20 - swing, -24]], 1);
    line(c, '#d7bda8', [[0, -147], [0, -160]], 9);
    oval(c, '#704f4a', -4, -174, 22, 28); oval(c, '#dfc9b2', 0, -174, 16, 23);
    oval(c, '#394050', 0, -176, 18, 7, -.07);
    for (const side of [-1, 1]) oval(c, '#f7ddaa', side * 7, -177, 3, 1.8);
    line(c, '#9c5e68', [[-4, -162], [0, -160], [5, -163]], 1.6);
    line(c, '#d2bda8', [[-17, -139], [-37, -114], [-62, -116]], 6);
    line(c, '#d2bda8', [[18, -139], [35, -110], [19, -87]], 6);
    c.restore();
  }
  function waltz(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .53;
    for (let i = -2; i <= 2; i++) {
      const x = i * X * .43, width = X * .17;
      c.beginPath(); c.moveTo(x - width, floor); c.lineTo(x - width, -Y * .42);
      c.bezierCurveTo(x - width, -Y * .86, x + width, -Y * .86, x + width, -Y * .42);
      c.lineTo(x + width, floor); c.strokeStyle = '#d1ab6a66'; c.lineWidth = 3; c.stroke();
    }
    c.fillStyle = '#11192e'; c.fillRect(-X, floor, X * 2, Y);
    for (let i = -7; i <= 7; i++) line(c, '#c6ab7e36', [[i * 35, floor], [i * 180, Y]], 1);
    for (let i = 0; i < 5; i++) line(c, '#c6ab7e25', [[-X, floor + i * 22], [X, floor + i * 22]], 1);
    for (const side of [-1, 1]) {
      const x = side * X * .6, y = -Y * .58;
      line(c, '#d3b27b', [[x, -Y], [x, y]], 1.5);
      for (let i = -2; i <= 2; i++) {
        line(c, '#d3b27b', [[x, y], [x + i * 19, y + 21 + Math.abs(i) * 3]], 1);
        glow(c, x + i * 19, y + 25, 17 + bass * 4, '#efcc91', .2);
        oval(c, '#ffecbc', x + i * 19, y + 25, 2, 5);
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = Math.sin(i * 4.3 + t * .2) * X * .67, y = floor - 37 - (i % 2) * 22;
      dancer(c, x, y, .46, t + i, ['#8b5365', '#52647b'][i % 2], .35);
    }
    const vanish = ease((phase - 14) / 7), reborn = ease((phase - 27) / 5);
    const partnerAlpha = Math.max(1 - vanish, reborn);
    const travel = Math.sin(t * .58) * Math.min(22, X * .06);
    const size = Math.min(1.23, X / 175);
    reaper(c, -41 + travel, floor + 7, size, t, { arm: [68, -120], lean: Math.sin(t * 1.1) * .07 });
    dancer(c, 68 + travel, floor + 4 + Math.sin(t * 2) * bass * 4, size, t, '#ad6477', partnerAlpha, -.07 + Math.sin(t) * .07);
    if (vanish > .01 && reborn < 1) {
      c.save(); c.globalAlpha = vanish * (1 - reborn) * .7;
      for (let i = 0; i < 7; i++) {
        const y = floor - 55 - vanish * 130 - i * 13;
        c.beginPath(); c.moveTo(23 + i * 9, y);
        c.bezierCurveTo(85 + Math.sin(t + i) * 35, y - 30, 20, y - 40, 100, y - 80);
        c.strokeStyle = i % 2 ? '#e1bda0' : '#b97a8d'; c.lineWidth = 2 + i % 3; c.stroke();
      }
      c.restore();
    }
    const pass = ease((phase - 7) / 8);
    const fx = mix(43 + travel, -41 + travel + size * 68, pass), fy = floor - 145 - Math.sin(pass * Math.PI) * 28;
    flower(c, fx, fy, 1.1 + treble * .2, t);
    glow(c, fx, fy, 35, '#edc28a', .2 + mid * .12);
    return { partnerAlpha, handover: pass };
  }
  function root(c, x, y, length, angle, depth, t, colour) {
    if (!depth) return;
    const xx = x + Math.sin(angle) * length, yy = y + Math.cos(angle) * length;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(t * .14 + depth) * 13, yy, xx, yy);
    c.strokeStyle = colour; c.lineWidth = depth * 1.2; c.stroke();
    root(c, xx, yy, length * .65, angle + .45, depth - 1, t, colour);
    root(c, xx, yy, length * .71, angle - .53, depth - 1, t, colour);
  }
  function earth(c, X, Y, t, phase, bass, mid, treble) {
    const descent = phase / 32, drift = descent * 380, surface = -Y * .45 - drift;
    const soil = c.createLinearGradient(0, surface, 0, Y); soil.addColorStop(0, '#6f5548'); soil.addColorStop(1, '#1c3030');
    c.fillStyle = soil; c.fillRect(-X, surface, X * 2, Y - surface);
    for (let i = 0; i < 8; i++) {
      c.beginPath(); c.moveTo(-X, surface + 65 + i * 93);
      for (let j = 0; j <= 24; j++) c.lineTo(-X + j * X / 12, surface + 65 + i * 93 + Math.sin(j + i) * 11);
      c.strokeStyle = i % 2 ? '#b9a47523' : '#181f283c'; c.lineWidth = 12; c.stroke();
    }
    for (let i = -2; i <= 2; i++) root(c, i * X * .42, surface, 90, i * .12, 5, t, '#c0a67588');
    for (let i = 0; i < 7; i++) {
      const x = Math.sin(i * 4.21) * X * .65, y = surface + 170 + i * 96;
      c.save(); c.translate(x, y); c.rotate(Math.sin(i) * .5);
      skull(c, 0, 0, .65);
      for (let j = 0; j < 3; j++) {
        line(c, '#c5c5a978', [[-22, 30 + j * 7], [20, 30 + j * 7]], 2);
        oval(c, '#c5c5a9', -22, 30 + j * 7, 2.5, 3); oval(c, '#c5c5a9', 20, 30 + j * 7, 2.5, 3);
      }
      c.restore();
      const growth = ease((phase - i * 2) / 12), stalk = 22 + growth * 39 + bass * 5;
      line(c, '#9ac09c', [[x + 30, y + 18], [x + 33, y - stalk]], 3);
      oval(c, i % 2 ? '#a583a2' : '#c99871', x + 33, y - stalk, 21 + growth * 10, 7 + growth * 3);
      line(c, '#e6cba486', [[x + 13, y - stalk + 1], [x + 52, y - stalk + 1]], 1);
      for (let j = 0; j < 10; j++) {
        const age = wrap(t * .24 + j * .15 + i, 1);
        const px = x + 33 + Math.sin(j * 2.4 + t * .4) * (9 + age * 35), py = y - stalk + age * 50;
        oval(c, '#e3d3b7', px, py, .7 + treble, .7 + treble);
      }
      if (i % 2 === 0) flower(c, x - 20, y - growth * 48, .5 + growth * .5, t + i, '#c7dba4');
      if (i === 2) {
        c.save(); c.translate(x + 50, y + 22); c.rotate(-.3);
        poly(c, '#b59c68', [[-22, 5], [-27, -10], [-12, -1], [0, -15], [12, 0], [26, -10], [22, 5]]); c.restore();
      }
    }
    const pulse = .5 + mid * .4;
    glow(c, 0, surface + 420, 110, '#9ad9a0', pulse * .2);
    return { descent, growth: ease(phase / 12) };
  }
  function horse(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const bob = Math.sin(t * 3.8) * 3;
    for (const back of [true, false]) {
      for (const leg of [-1, 1]) {
        const hip = leg * 46, stride = Math.sin(t * 3.8 + (back ? 1.8 : 0) + leg) * 17;
        line(c, back ? '#a7b0ad' : '#d9ded0', [[hip, -42 + bob], [hip + stride * .5, -16], [hip - stride, 14]], back ? 7 : 9);
        line(c, '#454d55', [[hip - stride - 5, 15], [hip - stride + 7, 15]], 5);
      }
    }
    oval(c, '#d9ded0', 0, -65 + bob, 67, 26);
    poly(c, '#d9ded0', [[35, -69 + bob], [61, -137 + bob], [79, -134 + bob], [72, -73 + bob]]);
    oval(c, '#e1e3d5', 83, -134 + bob, 24, 11, .25);
    poly(c, '#d9ded0', [[67, -141 + bob], [65, -160 + bob], [76, -146 + bob]]);
    oval(c, '#263c4b', 86, -137 + bob, 2, 2);
    line(c, '#8d9a9f', [[58, -137 + bob], [47, -113 + bob], [35, -99 + bob]], 6);
    c.beginPath(); c.moveTo(-61, -67 + bob); c.quadraticCurveTo(-101, -61, -86 + Math.sin(t * 2) * 7, -22);
    c.strokeStyle = '#a9b5b3'; c.lineWidth = 9; c.stroke();
    line(c, '#414d61', [[65, -128 + bob], [72, -122 + bob], [18, -80 + bob]], 2);
    c.restore();
  }
  function rider(c, X, Y, t, phase, bass, mid, treble) {
    const ground = Y * .54, hx = -X * .17 + Math.sin(t * .12) * X * .08;
    oval(c, '#eee6c2', X * .58, -Y * .43, 43, 43);
    poly(c, '#737b8866', [[-X, 0], [-X * .64, -70], [-X * .28, -12], [X * .25, -91], [X, -12], [X, ground], [-X, ground]]);
    const landscape = c.createLinearGradient(hx - 120, 0, hx + 170, 0);
    landscape.addColorStop(0, '#446d5e'); landscape.addColorStop(.45, '#78887b'); landscape.addColorStop(.65, '#8a8584'); landscape.addColorStop(1, '#545563');
    c.fillStyle = landscape; c.fillRect(-X, ground - 27, X * 2, Y);
    for (let i = 0; i < 9; i++) {
      const x = wrap(i * 149 - t * 15, X * 2 + 180) - X - 90, tall = 56 + i % 3 * 36;
      poly(c, '#41495899', [[x - 27, ground - 25], [x - 27, ground - tall], [x - 4, ground - tall - 12], [x + 3, ground - tall + 13], [x + 26, ground - tall + 9], [x + 26, ground - 25]]);
      for (let j = 0; j < 3; j++) line(c, '#a8a49b44', [[x - 21, ground - 38 - j * 16], [x + 21, ground - 38 - j * 16]], 1);
      if (x < hx) {
        for (let j = 0; j < 3; j++) flower(c, x + (j - 1) * 17, ground + 5 + j * 4, .45 + bass * .1, t + j, '#d3cfa0');
      } else {
        const uniform = i % 3, skin = '#c7baab';
        line(c, ['#79665b', '#4b536b', '#655d5f'][uniform], [[x, ground - 15], [x, ground - 61]], 14);
        oval(c, skin, x, ground - 77, 9, 12);
        if (uniform === 0) poly(c, '#d2b978', [[x - 10, ground - 87], [x - 12, ground - 98], [x, ground - 92], [x + 11, ground - 98], [x + 9, ground - 87]]);
        if (uniform === 1) line(c, '#c8c8ba', [[x + 14, ground - 9], [x + 15, ground - 100]], 2);
      }
    }
    const size = Math.min(1.1, X / 174), hy = ground + 5;
    horse(c, hx, hy, size, t);
    reaper(c, hx - 7, hy - size * 77, size * .64, t, { arm: [46, -95], scythe: true, lean: -.02 + Math.sin(t * 3.8) * .015 });
    const pass = ease((phase % 16 - 4) / 7);
    const lx = hx + mix(50, 115, pass), ly = ground - 112 - Math.sin(pass * Math.PI) * 25;
    glow(c, lx, ly, 28 + mid * 7, '#eee8b8', .5);
    flower(c, lx, ly, .65, t, '#e7e2bd');
    for (let i = 0; i < 20; i++) {
      const x = wrap(i * 71 - t * 39, X * 2 + 60) - X - 30;
      line(c, x < hx ? '#9fbb8c' : '#898385', [[x, ground + 31], [x + 7, ground + 29]], 1 + treble);
    }
    return { handover: pass, restored: true };
  }
  function metamorphosis(c, X, Y, t, phase, bass, mid, treble) {
    const dissolve = ease((phase - 5) / 12), renew = ease((phase - 17) / 12);
    const stopped = phase >= 10 && phase < 15, floor = Y * .6;
    c.save(); c.globalAlpha = 1 - dissolve;
    dancer(c, -X * .5, floor, Math.min(.9, X / 180), t * .2, '#8184ba', 1, 0);
    for (let i = 0; i < 5; i++) {
      const x = X * (.17 + i * .16);
      c.fillStyle = '#7a76a566'; c.fillRect(x, floor - 70 - i % 3 * 55, X * .1, 150);
      for (let j = 0; j < 4; j++) oval(c, '#e6c5ef', x + 10, floor - 60 - j * 12, 2, 3);
    }
    c.restore();
    for (let i = 0; i < 6; i++) {
      const x = X * (.15 + i * .17), height = (70 + i % 3 * 45) * renew;
      line(c, '#96bda9', [[x, floor], [x, floor - height]], 3);
      for (let j = 0; j < 5; j++) {
        const y = floor - height * (.3 + j * .12);
        line(c, '#b2d6bc', [[x, y], [x + (j % 2 ? -1 : 1) * height * .28, y - height * .2]], 1.5);
      }
    }
    const pulse = stopped ? 0 : (.1 + bass * .12 + Math.sin(t * 4.5) ** 6 * .06);
    const heartScale = 1 + pulse;
    c.save(); c.translate(0, -15); c.scale(heartScale, heartScale);
    glow(c, 0, 0, 125, stopped ? '#9278b6' : '#dea5b5', stopped ? .1 : .17 + bass * .15);
    c.save(); c.globalAlpha = 1 - renew * .65;
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(0, 59); c.bezierCurveTo(side * 125, -17, side * 57, -104, 0, -48);
      c.closePath(); c.fillStyle = side < 0 ? '#985d89' : '#6588a1'; c.fill();
      for (let i = 0; i < 9; i++) {
        const a = i * tau / 9 + (stopped ? 0 : t * .3);
        line(c, '#efc8db', [[side * 22 + Math.cos(a) * 12, -19 + Math.sin(a) * 12], [side * 22 + Math.cos(a) * 24, -19 + Math.sin(a) * 24]], 3);
      }
      oval(c, '#d7d1c9', side * 22, -19, 9, 9);
    }
    c.restore(); c.restore();
    for (let i = 0; i < 65; i++) {
      const z = wrap(t * .055 + i * .173, 1), a = i * 2.39996 + t * .18;
      const radius = (18 + z * X * .83) * dissolve;
      const x = Math.cos(a) * radius, y = -35 + Math.sin(a) * radius * .7 - z * 80;
      c.save(); c.globalAlpha = dissolve * Math.sin(z * Math.PI) * .85;
      moth(c, x, y, .35 + (i % 5) * .06 + treble * .08, t + i, i % 3 ? '#b3dcd5' : '#e9b6c9'); c.restore();
    }
    const pass = ease((phase - 18) / 10), lx = mix(-X * .32, X * .26, pass), ly = floor - 24 - Math.sin(pass * Math.PI) * 50;
    hand(c, -X * .32, floor - 7, '#d8d5c5', -.7); hand(c, X * .26, floor - 7, '#c8b6ae', .7);
    glow(c, lx, ly, 30 + mid * 8, '#c4ffe1', .6);
    flower(c, lx, ly, .55 + renew * .35, t, '#c4f4de');
    return { stopped, dissolve, renewal: renew, handover: pass };
  }
  function card(c, x, y, angle, value, colour, scale = 1) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
    c.fillStyle = '#ebe1ca'; c.beginPath(); c.roundRect(-15, -22, 30, 44, 3); c.fill();
    c.strokeStyle = '#b59c75'; c.lineWidth = 1; c.stroke();
    if (value) {
      c.fillStyle = colour; c.textAlign = 'center'; c.font = 'bold 12px Georgia'; c.fillText(value, 0, -4);
      poly(c, colour, [[0, 1], [6, 8], [0, 15], [-6, 8]]);
    } else {
      c.fillStyle = '#38495c'; c.fillRect(-11, -18, 22, 36);
      for (let i = -1; i <= 1; i++) line(c, '#b8ac8e', [[-9, i * 9], [9, i * 9]], 1);
    }
    c.restore();
  }
  function cards(c, X, Y, t, phase, bass, mid, treble) {
    const floor = Y * .64, tableY = floor - 72, spread = Math.min(150, X * .65);
    oval(c, '#bbccd2', X * .65, -Y * .6, 31, 31);
    poly(c, '#112136', [[-X, floor - 45], [-X * .5, floor - 110], [X * .25, floor - 65], [X, floor - 106], [X, Y], [-X, Y]]);
    line(c, '#7a7768', [[0, floor], [0, -Y * .62]], 6);
    poly(c, '#272e39', [[-52, -Y * .6 + 12], [-26, -Y * .7], [26, -Y * .7], [52, -Y * .6 + 12]]);
    glow(c, 0, -Y * .6 + 18, 130 + bass * 10, '#edc58e', .22);
    poly(c, '#eacb8e0c', [[-32, -Y * .6], [32, -Y * .6], [X * .8, floor], [-X * .8, floor]]);
    const reveal = ease((phase - 11) / 3), reprieve = Math.floor(t / 32) % 2 === 0;
    reaper(c, -spread, floor + 10, .83, t * .4, { arm: [62, -98 + reveal * 11], brow: reveal });
    c.save(); c.translate(spread, floor);
    line(c, '#445365', [[-8, -3], [-28, 9]], 13); line(c, '#445365', [[10, -3], [32, 10]], 13);
    poly(c, '#6a6866', [[-23, -118], [19, -118], [28, -4], [-30, -4]]);
    oval(c, '#d1bd9e', 0, -143, 16, 23);
    oval(c, '#363e50', 0, -163, 29, 5); poly(c, '#363e50', [[-18, -165], [-14, -182], [14, -182], [18, -165]]);
    line(c, '#4d4852', [[-10, -150 - reveal * 3], [0, -148]], 1.8);
    oval(c, '#252f43', -7, -143, 2, 2);
    c.beginPath(); c.moveTo(-6, -131); c.quadraticCurveTo(0, -130 + (reprieve ? 4 : -2) * reveal, 5, -133); c.strokeStyle = '#805b5c'; c.lineWidth = 1.5; c.stroke();
    line(c, '#6a6866', [[-20, -112], [-39, -89], [-58, -81]], 11);
    hand(c, -58, -81, '#d1bd9e', -.4);
    c.restore();
    for (const side of [-1, 1]) line(c, '#7b6d58', [[side * spread, floor + 7], [side * spread, floor - 62], [side * (spread + 32), floor - 62]], 4);
    oval(c, '#101d2b', 0, tableY + 19, spread + 29, 33);
    oval(c, '#325d56', 0, tableY, spread + 29, 26);
    c.beginPath(); c.ellipse(0, tableY, spread + 29, 26, 0, 0, tau); c.strokeStyle = '#b4a17c'; c.lineWidth = 3; c.stroke();
    line(c, '#857355', [[-53, tableY + 20], [-68, floor + 12]], 5); line(c, '#857355', [[53, tableY + 20], [68, floor + 12]], 5);
    for (let i = 0; i < 3; i++) card(c, -spread * .38 + i * 12, tableY - 2, -.16 + i * .14, '', '#1e2b3d', .65);
    card(c, mix(spread * .45, 10, reveal), tableY - 5 - Math.sin(reveal * Math.PI) * 23, -.2 * (1 - reveal), reprieve && reveal > .6 ? 'A' : reveal > .6 ? 'XIII' : '', '#6d384e', .78);
    const pass = ease((phase - 17) / 7), coinX = mix(0, reprieve ? spread * .52 : -spread * .5, pass);
    oval(c, '#e8c684', coinX, tableY + 6 - Math.sin(pass * Math.PI) * 19, 7, 2 + Math.abs(Math.cos(pass * Math.PI * 5)) * 5);
    glow(c, coinX, tableY, 25, '#ddbf7a', .16 + treble * .1);
    flower(c, -spread * .6, tableY - 3, .55, t, '#dcb5a2');
    return { reprieve, reveal, handover: pass };
  }
  function draw(c, w, h, time, { form = 'waltz', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)), t = Math.max(0, time / 1000), phase = t % 32;
    const p = palettes[id], s = Math.max(w / 1200, h / 800), X = w / (2 * s), Y = h / (2 * s);
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    const sky = c.createLinearGradient(0, -Y, 0, Y); sky.addColorStop(0, p[0]); sky.addColorStop(1, p[1]);
    c.fillStyle = sky; c.fillRect(-X, -Y, X * 2, Y * 2);
    for (let i = 0; i < 70; i++) {
      const x = Math.sin(i * 71.29) * X, y = Math.sin(i * 43.71) * Y;
      c.save(); c.globalAlpha = .12 + Math.sin(t * .4 + i) ** 2 * .2;
      oval(c, p[2], x, y, .65 + treble * .5, .65 + treble * .5); c.restore();
    }
    const state = [waltz, earth, rider, metamorphosis, cards][id](c, X, Y, t, phase, clamp(bass), clamp(mid), clamp(treble));
    const vignette = c.createRadialGradient(0, 0, Y * .2, 0, 0, Math.max(X, Y) * 1.25);
    vignette.addColorStop(0, '#070d1a00'); vignette.addColorStop(1, '#070d1ab5');
    c.fillStyle = vignette; c.fillRect(-X, -Y, X * 2, Y * 2);
    c.strokeStyle = p[2] + '48'; c.lineWidth = 1; c.strokeRect(-X + 12, -Y + 12, X * 2 - 24, Y * 2 - 24);
    c.fillStyle = p[2]; c.textAlign = 'center'; c.font = `bold ${Math.min(22, X * .095)}px Georgia`;
    if (showTitle) c.fillText('XIII  /  DEATH', 0, -Y * .81);
    c.restore();
    return { scene: forms[id][0], phase, ...state };
  }
  return { forms, recipes, draw };
})();
