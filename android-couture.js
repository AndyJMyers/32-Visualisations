window.AndroidCouture = (() => {
  const forms = [['atelier', 'Silk Before Noon'], ['cabaret', 'Velvet After Midnight'], ['chrome', 'The Mercury Runway'], ['afterglow', 'Champagne at Daybreak']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const palettes = [
    ['#222e48', '#c18f89', '#ffdbad', '#294555', '#f5bf70'],
    ['#120f27', '#663356', '#fc8eae', '#301932', '#77e8f1'],
    ['#060d1e', '#294957', '#bdf4f5', '#182936', '#e1aeff'],
    ['#4d365c', '#d9998c', '#ffe8bd', '#654051', '#efbf80'],
  ];
  const tau = Math.PI * 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const glitterColours = ['#e74555', '#ffd278', '#dcecf6', '#b72349', '#e5ac38', '#ffffff'];
  const glitterSeeds = Array.from({ length: 540 }, (_, i) => {
    const seed = n => { const x = Math.sin(i * 19.71 + n * 73.3) * 43758.545; return x - Math.floor(x); };
    return [seed(1), seed(2), seed(3), seed(4)];
  });
  function oval(c, colour, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau); c.fillStyle = colour; c.fill();
  }
  function line(c, colour, points, width = 2) {
    c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p => c.lineTo(...p));
    c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function shape(c, colour, points) {
    c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function cloth(c, colour, x, y, t, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(Math.sin(t) * .16);
    c.beginPath(); c.moveTo(-45, -10);
    c.bezierCurveTo(-12, -35, 5, 15, 40, -9);
    c.bezierCurveTo(21, 19, 57, 44, 17, 64);
    c.bezierCurveTo(30, 24, -35, 27, -45, -10);
    c.fillStyle = colour; c.fill();
    line(c, '#fff1da66', [[-30, -5], [2, 13], [22, 48]], 1.4); c.restore();
  }
  function chair(c, x, y, t, p) {
    c.save(); c.translate(x, y);
    c.strokeStyle = p[4]; c.lineWidth = 7;
    c.beginPath(); c.roundRect(-38, -120, 76, 95, 24); c.stroke();
    oval(c, p[3], 0, -22, 51, 14);
    for (const side of [-1, 1]) line(c, p[4], [[side * 34, -20], [side * 44, 62]], 4);
    cloth(c, '#e6bdac', -10, -85, t, .8);
    const fall = ease((t % 13 - 4) / 3);
    cloth(c, p[2], 27 + Math.sin(fall * Math.PI) * 20, -45 + fall * 108, t, .65);
    cloth(c, p[3], -30, 64, .2, .8);
    // Shoes left beside the chair.
    for (const side of [-1, 1]) {
      shape(c, p[3], [[side * 23, 77], [side * 23 + 30, 81], [side * 23 + 24, 70], [side * 23 + 8, 62]]);
      line(c, p[4], [[side * 23 + 7, 74], [side * 23 + 5, 84]], 3);
    }
    c.restore();
  }
  function flingGlitter(c, W, H, t, mode, bass, treble) {
    const cycle = Math.floor(t / 14), phase = t % 14;
    const side = (cycle + mode) % 2 ? -1 : 1;
    const age = phase - 2, floor = H * .45;
    const count = W < 550 ? 340 : glitterSeeds.length;
    let visible = 0;
    c.save();
    if (phase > .8 && phase < 3.1) {
      const enter = ease((phase - .8) / .6), exit = ease((phase - 2.5) / .6);
      c.save(); c.translate(side * (-W * .54 + W * .08 * enter - W * .15 * exit), H * .04);
      c.scale(side, 1); c.rotate(-.15 - ease((phase - 1.6) / .55) * 1.1);
      const metal = c.createLinearGradient(-21, 0, 21, 0);
      metal.addColorStop(0, '#8a6c39'); metal.addColorStop(.4, '#fff0bd'); metal.addColorStop(.65, '#b68a48'); metal.addColorStop(1, '#e7c57e');
      shape(c, metal, [[-23, -23], [23, -23], [17, 29], [-15, 29]]);
      oval(c, '#fff0cb', 0, -23, 24, 8);
      oval(c, '#b53e52', 0, -23, 20, 5);
      c.beginPath(); c.ellipse(27, 0, 13, 18, 0, -Math.PI / 2, Math.PI / 2);
      c.strokeStyle = '#e9cf95'; c.lineWidth = 4; c.stroke();
      c.restore();
    }
    if (age >= 0 && age < 8) {
      for (let i = 0; i < count; i++) {
        const [a, b, z, q] = glitterSeeds[i], flight = age - a * .36;
        if (flight < 0) continue;
        // A broad ballistic fan slows horizontally, then gathers on the floor.
        const distance = W * (.36 + b * .30) * (1 - Math.exp(-flight * .38)) / .38;
        const x = side * (-W * .45 + distance) + Math.sin(flight * 4 + i) * z * 8;
        const airborneY = H * .03 - H * (.12 + z * .24) * flight + H * .085 * flight * flight;
        const landed = airborneY > floor + q * 9;
        const y = Math.min(airborneY, floor + q * 9);
        const fade = (1 - ease((age - 5.1) / 2.9)) * (.5 + .5 * Math.sin(t * (2 + q * 5) + i) ** 2);
        const flake = (1.3 + q * 3.3) * Math.min(1, W / 650 + .38);
        c.save(); c.translate(x, y); c.rotate(i + flight * (landed ? .1 : 2 + z * 5));
        c.globalAlpha = fade;
        c.fillStyle = glitterColours[i % glitterColours.length];
        c.fillRect(-flake / 2, -flake / 2, flake, flake * (.22 + .78 * Math.abs(Math.cos(flight * 5 + i))));
        if (Math.sin(flight * 6 + i * 1.7) > .96 - treble * .025 && !landed) {
          const ray = flake * (1.8 + bass);
          line(c, '#fff5df', [[-ray, 0], [ray, 0]], .8);
          line(c, '#fff5df', [[0, -ray], [0, ray]], .8);
        }
        c.restore(); visible++;
      }
    }
    c.restore();
    return { count: visible, side };
  }
  function storyAt(t, mode, role = 0) {
    const cycle = Math.floor(t / 64), moment = Math.floor(t % 64 / 8);
    const requited = (cycle + mode) % 2 === 1;
    const toward = mode === 1 ? -.85 : .65;
    // Smile, worry, gaze, eye openness, tear, tilt, reach, blush, hand-to-heart.
    const states = [
      ['loss', -.85, .9, -.15, .45, .8, -.10, 0, 0, .75],
      ['guarded', -.35, .5, -.45, .65, .2, -.06, 0, 0, .3],
      ['recognition', .12, .25, toward, .98, 0, .035, .12, .1, 0],
      ['hope', .55, .05, toward, .9, 0, .08, .45, .3, .2],
      ['affection', .85, 0, toward, .78, 0, .12, .9, .65, .4],
      requited
        ? ['love returned', 1, 0, toward, .7, 0, .09, .8, .85, .6]
        : ['unanswered', -.68, .75, -.1, .42, .7, -.11, .12, .1, .8],
      requited
        ? ['belonging', .75, 0, toward, .72, 0, .04, .4, .45, .5]
        : ['acceptance', .16, .25, 0, .7, .12, -.02, 0, .1, .7],
      ['redemption', .65, .05, .1, .9, 0, .02, .2, .25, .35],
    ];
    if (role === 1) {
      states[2] = ['noticing', .05, .12, toward, .9, 0, .015, 0, 0, 0];
      states[3] = ['considering', .2, .15, toward, .75, 0, -.04, .12, .1, .3];
      states[4] = requited
        ? ['answering', .75, 0, toward, .78, 0, .1, .75, .6, .4]
        : ['looking away', -.05, .18, -toward, .7, 0, -.08, 0, .05, .1];
      if (!requited) states[5] = ['distant', .05, .12, -toward, .7, 0, -.06, 0, .05, 0];
    }
    const a = states[moment], b = states[(moment + 1) % states.length];
    const blend = ease((t % 8 - 5) / 3);
    const keys = ['smile', 'worry', 'gaze', 'eyes', 'tear', 'tilt', 'reach', 'blush', 'heart'];
    const ending = t % 64;
    const result = { name: a[0], next: b[0], requited, welcome: ease((ending - 56) / 2) * (1 - ease((ending - 62.5) / 1.5)) };
    keys.forEach((key, i) => { result[key] = a[i + 1] + (b[i + 1] - a[i + 1]) * blend; });
    return result;
  }
  function suspenseAt(t) {
    const phase = t % 64;
    const start = phase < 32 ? 10 : 43;
    const age = phase - start;
    const opacity = ease(age / .8) * (1 - ease((age - 4.6) / .9));
    return { age, opacity };
  }
  function interviewCutaway(c, W, H, t, mode) {
    const { age, opacity } = suspenseAt(t);
    if (opacity <= 0) return opacity;
    c.save(); c.globalAlpha *= opacity;
    c.fillStyle = '#080c16'; c.fillRect(-W / 2, -H / 2, W, H);
    const lamp = c.createRadialGradient(-W * .15, -H * .2, 0, 0, 0, W * .8);
    lamp.addColorStop(0, mode === 1 ? '#663d49' : '#3e505f'); lamp.addColorStop(1, '#090b1200');
    c.fillStyle = lamp; c.fillRect(-W / 2, -H / 2, W, H);
    // The other side of the interview remains deliberately unreadable.
    oval(c, '#050710', W * .31, -H * .26, W * .045, H * .09);
    shape(c, '#050710', [[W * .25, -H * .18], [W * .37, -H * .18], [W * .45, H * .2], [W * .18, H * .2]]);
    for (let i = 0; i < 7; i++) {
      shape(c, '#e6c59a0c', [[-W * .5, -H * .4 + i * H * .07], [W * .5, -H * .2 + i * H * .07], [W * .5, -H * .18 + i * H * .07], [-W * .5, -H * .38 + i * H * .07]]);
    }
    const scale = Math.min(W / 580, H / 330) * (1 + ease(age / 4) * .06);
    c.translate(-W * .05, H * .09); c.scale(scale, scale);
    const fabric = c.createLinearGradient(0, -30, 0, 220);
    fabric.addColorStop(0, '#4a515f'); fabric.addColorStop(.3, '#262e40'); fabric.addColorStop(1, '#101626');
    c.beginPath(); c.moveTo(-360, 250); c.bezierCurveTo(-240, 105, -146, 38, -20, 50);
    c.bezierCurveTo(106, 76, 145, 189, 270, 280); c.closePath(); c.fillStyle = fabric; c.fill();
    line(c, '#a8adb333', [[-340, 242], [-145, 85], [-31, 71], [72, 142], [230, 272]], 2);
    const stillness = 1 - ease((age - 3.6) / .65);
    const rock = (Math.sin(age * 5.2) * .065 + Math.sin(age * 17) * .012 * ease((age - 1.5) / 1.6)) * stillness;
    c.save(); c.translate(-10, 9); c.rotate(rock - .07);
    shape(c, fabric, [[-440, -235], [-370, -282], [16, -45], [1, 32], [-80, 7]]);
    for (let i = 0; i < 6; i++) line(c, '#d0d7dd16', [[-400, -220 + i * 10], [-26, -23 + i * 6]], .8);
    shape(c, '#090d18', [[-15, -37], [16, -29], [49, 3], [35, 33], [-3, 25]]);
    const leather = c.createLinearGradient(0, -35, 0, 67);
    leather.addColorStop(0, '#754a48'); leather.addColorStop(.35, '#341f2c'); leather.addColorStop(.6, '#50303a'); leather.addColorStop(1, '#140f1d');
    c.beginPath(); c.moveTo(10, -30); c.bezierCurveTo(48, -21, 54, 3, 112, 4);
    c.bezierCurveTo(172, 3, 215, 13, 223, 37); c.quadraticCurveTo(201, 61, 56, 49);
    c.lineTo(7, 37); c.closePath(); c.fillStyle = leather; c.fill();
    line(c, '#c3a59a77', [[13, -20], [53, 15], [113, 17], [179, 21]], 2);
    line(c, '#080b14', [[4, 39], [50, 53], [162, 56], [220, 44]], 9);
    shape(c, '#0b0c16', [[10, 42], [55, 49], [51, 65], [9, 61]]);
    for (let i = 0; i < 4; i++) line(c, '#b79f91', [[38 + i * 10, -8 + i * 5], [53 + i * 9, -4 + i * 5]], 1);
    c.beginPath(); c.ellipse(171, 24, 31, 4, .1, 0, tau); c.fillStyle = '#e5d9c32d'; c.fill();
    c.restore(); c.restore();
    return opacity;
  }
  function noirConfrontation(c, W, H, t, bass) {
    const age = t % 64 - 48.5;
    const opacity = ease(age / .7) * (1 - ease((age - 4.8) / .8));
    if (opacity <= 0) return opacity;
    c.save(); c.globalAlpha *= opacity;
    c.fillStyle = '#171226'; c.fillRect(-W / 2, -H / 2, W, H);
    for (let i = 0; i < 9; i++) line(c, '#9d6d7544', [[-W * .5, -H * .4 + i * H * .1], [W * .5, -H * .2 + i * H * .1]], H * .024);
    const floor = H * .32, size = Math.min(W / 760, H / 430);
    c.save(); c.translate(-W * .32, floor); c.scale(size, size);
    oval(c, '#080b16', 0, -179, 18, 25);
    shape(c, '#080b16', [[-20, -148], [22, -148], [13, -91], [46, -10], [-42, -10], [-12, -91]]);
    line(c, '#080b16', [[12, -136], [44, -112], [87, -112]], 10);
    line(c, '#080b16', [[80, -116], [104, -116]], 7);
    for (const side of [-1, 1]) line(c, '#080b16', [[side * 12, -13], [side * 22, 17]], 7);
    c.restore();
    for (let i = 0; i < 4; i++) {
      const shot = age - (.7 + i * .9), fall = ease(shot / .65);
      const x = W * (-.02 + i * .14);
      c.save(); c.translate(x, floor); c.scale(size, size); c.rotate(fall * 1.48);
      oval(c, '#080b16', 0, -157, 17, 23);
      line(c, '#080b16', [[-27, -172], [27, -172]], 5);
      shape(c, '#080b16', [[-22, -132], [22, -132], [26, -61], [-26, -61]]);
      for (const side of [-1, 1]) line(c, '#080b16', [[side * 13, -62], [side * 25, 0]], 12);
      c.restore();
      if (shot >= 0 && shot < .12) {
        c.save(); c.globalAlpha *= (1 - shot / .12) * .8;
        const muzzle = -W * .32 + size * 108, y = floor - size * 114;
        shape(c, '#ffdba1', [[muzzle - 8, y], [muzzle + 20, y - 13], [muzzle + 9, y], [muzzle + 26, y + 9]]);
        line(c, '#fbe3b7', [[muzzle + 25, y], [x, floor - size * 104]], 1);
        c.restore();
      }
    }
    c.save(); c.globalAlpha *= .11 + bass * .04;
    for (let i = 0; i < 8; i++) oval(c, '#cab4c9', W * (.1 + Math.sin(i * 3 + age * .3) * .4), H * .13 + Math.sin(i + age) * 24, W * .22, 12 + i * 3, -.1);
    c.restore(); c.restore();
    return opacity;
  }
  function model(c, x, y, size, t, beat, style, p, mirror = 1, emotion = storyAt(t, style)) {
    c.save(); c.translate(x, y); c.scale(size * mirror, size);
    c.rotate(Math.sin(t * .8) * .025 + emotion.tilt * .24);
    const sway = Math.sin(t * 1.7) * (1 - emotion.worry * .6), step = Math.sin(t * 2.4), skin = '#e9e4db';
    const metallic = c.createLinearGradient(-48, 0, 48, 0);
    metallic.addColorStop(0, '#81969d'); metallic.addColorStop(.37, '#f9eee1'); metallic.addColorStop(.7, '#d3d8d4'); metallic.addColorStop(1, '#677b8b');
    oval(c, '#080b1c55', 0, 244, 76, 14);
    // Articulated legs and opaque, embroidered stockings beneath the couture.
    for (const side of [-1, 1]) {
      const knee = side * 21 + step * side * 6, foot = side * 30 - step * side * 13;
      line(c, metallic, [[side * 19, 47], [knee, 133], [foot, 220]], 21);
      line(c, '#242535', [[knee, 115], [foot, 220]], 19);
      line(c, p[4], [[knee - 8, 109], [knee + 8, 110]], 4);
      for (let i = 0; i < 7; i++) oval(c, p[2] + '88', knee + Math.sin(i * 2) * 5, 118 + i * 11, 1, 1.5);
      oval(c, p[3], foot + 5, 226, 19, 6, -.1);
      line(c, p[4], [[foot - 5, 226], [foot - 6, 241]], 3);
      oval(c, p[4], knee, 132, 4, 4);
    }
    const dress = c.createLinearGradient(-50, -110, 65, 95);
    dress.addColorStop(0, p[3]); dress.addColorStop(.5, style === 2 ? '#78999d' : p[3]); dress.addColorStop(.61, p[4]); dress.addColorStop(.67, p[3]); dress.addColorStop(1, '#151a2a');
    c.beginPath(); c.moveTo(-34, -112); c.bezierCurveTo(-57, -82, -22, -43, -26, -20);
    const hem = style === 1 ? 196 : style === 3 ? 103 : 79;
    c.bezierCurveTo(-35, 5, -45, 37, -59 + sway * 8, hem);
    c.quadraticCurveTo(-8, hem + 17 + sway * 5, 60 + sway * 5, style === 1 ? 85 : hem - 4);
    c.bezierCurveTo(46, 29, 28, 3, 24, -22); c.bezierCurveTo(21, -49, 57, -78, 34, -112);
    c.closePath(); c.fillStyle = dress; c.fill();
    for (let i = 0; i < 8; i++) {
      const xx = (i - 3.5) * 11;
      c.beginPath(); c.moveTo(xx * .46, -9);
      c.bezierCurveTo(xx * .9, 27, xx + sway * 5, hem * .65, xx + sway * 7, hem - 4);
      c.strokeStyle = i % 2 ? p[2] + '26' : '#070f263d'; c.lineWidth = i % 2 ? 1.2 : 3; c.stroke();
    }
    line(c, p[4], [[-31, -108], [0, -94], [31, -108]], 2);
    for (let i = 0; i < 15; i++) {
      const xx = (i % 5 - 2) * 10, yy = -81 + Math.floor(i / 5) * 12;
      c.beginPath(); c.ellipse(xx, yy, 5, 4, .4, 0, tau); c.strokeStyle = p[2] + '88'; c.lineWidth = 1; c.stroke();
    }
    line(c, p[4], [[-26, -19], [25, -19]], 4);
    oval(c, p[2], 0, -19, 5 + beat * 2, 6);
    // The transparent outer wrap sits over an opaque dress.
    if (style !== 2) {
      c.globalAlpha = .27;
      cloth(c, p[2], 39, -18, t * .7, 1.5);
      c.globalAlpha = 1;
    }
    for (const side of [-1, 1]) {
      const reach = side === -1 ? emotion.reach : 0;
      const elbow = side * (54 + sway * 7 + reach * 13);
      const handY = (side === 1 ? -12 - Math.sin(t * .7) * 16 - emotion.heart * 66 : 14 - reach * 84) * (1 - emotion.welcome) - 66 * emotion.welcome;
      const handX = (side * (44 + sway * 10 + reach * 39) - (side === 1 ? emotion.heart * 35 : 0)) * (1 - emotion.welcome) + side * 83 * emotion.welcome;
      line(c, metallic, [[side * 38, -100], [elbow, -53], [handX, handY]], 12);
      oval(c, p[4], elbow, -53, 5, 5);
      oval(c, skin, handX, handY, 7, 10, side * .2);
      if (emotion.welcome > .3) {
        for (let finger = 0; finger < 4; finger++) line(c, skin, [[handX - 5 + finger * 3, handY - 4], [handX - 7 + finger * 4, handY - 12 - Math.sin(finger) * 3]], 2);
      }
      line(c, p[2], [[elbow - 4, -56], [elbow + 4, -50]], 1);
    }
    line(c, metallic, [[0, -119], [0, -139]], 18);
    c.save(); c.translate(0, -164); c.rotate(emotion.tilt); c.translate(0, 164);
    const hair = style === 1 ? '#242138' : style === 2 ? '#9ba9b1' : '#dfbd78';
    oval(c, hair, 0, -164, 30, 43);
    oval(c, metallic, 0, -164, 25, 34, Math.sin(t * .4) * .05);
    c.beginPath(); c.moveTo(-28, -167); c.bezierCurveTo(-42, -205, 29, -224, 31, -161);
    c.bezierCurveTo(13, -173, 1, -191, -28, -167); c.fillStyle = hair; c.fill();
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-19 + i * 7, -190 - Math.sin(i) * 6);
      c.quadraticCurveTo(20 + i * 2, -192, 25 + Math.sin(i) * 3, -171 + i * 3);
      c.strokeStyle = '#fff0ce55'; c.lineWidth = .9; c.stroke();
    }
    const blinkPhase = (t + style * .9) % (4.9 - emotion.worry * 1.5);
    const blink = blinkPhase < .15 || (emotion.worry > .6 && blinkPhase > .29 && blinkPhase < .4);
    for (const side of [-1, 1]) {
      const xx = side * 11;
      line(c, '#615b60', [[xx - side * 5, -176 - emotion.worry * 4], [xx + side * 5, -176 + emotion.worry * 2]], 1.7);
      const eyeY = -165 + emotion.worry * 1.4, eyeH = .7 + emotion.eyes * 2.6;
      if (!blink) {
        oval(c, '#fff5e1', xx, eyeY, 5.3, eyeH);
        oval(c, p[4], xx + emotion.gaze * 2.7, eyeY + emotion.worry * .6, 2, eyeH * .88);
        oval(c, '#344553', xx + emotion.gaze * 2.7, eyeY + emotion.worry * .6, .9, eyeH * .65);
        oval(c, '#ffffff', xx + emotion.gaze * 2.7 - .6, eyeY - .6, .65, .65);
      }
      line(c, '#41475b', [[xx - 5.4, eyeY - (blink ? 0 : eyeH * .55)], [xx, eyeY - (blink ? 0 : eyeH)], [xx + 5.4, eyeY - (blink ? 0 : eyeH * .55)]], 1.3);
      oval(c, p[4], side * 27, -151, 2, 5);
      line(c, '#6d949b', [[side * 21, -155], [side * 19, -144]], 1);
      line(c, '#303341', [[xx + side * 4, eyeY - 1], [xx + side * 7, eyeY - 3]], 1);
      c.save(); c.globalAlpha *= emotion.blush * .3;
      oval(c, '#de7e93', side * 17, -151, 5.5, 3.1); c.restore();
    }
    if (emotion.tear > .05) {
      c.save(); c.globalAlpha *= emotion.tear * .75;
      const drop = (t * .35) % 1;
      oval(c, '#bce9f0', 15, -159 + drop * 16, 1.1, 1.8 + drop * 1.2); c.restore();
    }
    line(c, '#a38a81', [[1, -164], [4, -154], [0, -153]], 1);
    const mouthY = -142 + emotion.worry * 1.5;
    c.beginPath(); c.moveTo(-7.5, mouthY); c.quadraticCurveTo(0, mouthY + emotion.smile * 8, 7.5, mouthY - Math.max(0, emotion.smile) * .7);
    c.strokeStyle = emotion.welcome > .1 ? '#c92748' : '#a44e65'; c.lineWidth = 2.6 + emotion.welcome * .7; c.stroke();
    c.restore();
    for (let i = 0; i < 7; i++) oval(c, p[4], (i - 3) * 5, -126 + Math.abs(i - 3) * -1.7, 1.6, 2);
    if (style === 1) {
      for (let i = 0; i < 7; i++) line(c, p[4] + '99', [[26, -186], [45 + i * 3, -220 + i * 5 + sway * 3]], 2);
    }
    c.restore();
  }
  function draw(c, w, h, time, { form = 'atelier', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    const mode = Math.max(0, forms.findIndex(([id]) => id === form)), p = palettes[mode], t = Math.max(0, time / 1000);
    const s = Math.max(w / 1100, h / 760), W = w / s, H = h / s;
    const beat = clamp(bass), shot = t % 32;
    const lead = storyAt(t, mode), companion = storyAt(t, mode, 1);
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s);
    const sky = c.createLinearGradient(0, -H / 2, 0, H / 2);
    sky.addColorStop(0, p[0]); sky.addColorStop(.65, p[1]); sky.addColorStop(1, p[0]);
    c.fillStyle = sky; c.fillRect(-W / 2, -H / 2, W, H);
    for (let i = 0; i < 6; i++) {
      const x = Math.sin(i * 4.7) * W * .55, y = -H * .2 + Math.sin(t * .12 + i) * H * .17;
      const light = c.createRadialGradient(x, y, 0, x, y, H * .38);
      light.addColorStop(0, p[2] + (i % 2 ? '18' : '0e')); light.addColorStop(1, p[2] + '00');
      c.fillStyle = light; c.fillRect(-W / 2, -H / 2, W, H);
    }
    // Architecture changes, rather than merely recolouring a single stage.
    if (mode === 0 || mode === 3) {
      const glow = .75 + Math.sin(t * .09) * .2;
      c.globalAlpha = glow;
      for (let i = -2; i <= 2; i++) {
        c.fillStyle = p[2] + '44'; c.fillRect(i * 180 - 64, -H / 2, 128, H * .7);
        line(c, p[3], [[i * 180, -H / 2], [i * 180, H * .2]], 4);
        shape(c, p[2] + '19', [[i * 180 - 60, H * .2], [i * 180 + 60, H * .2], [i * 180 + 240, H / 2], [i * 180 + 60, H / 2]]);
      }
      c.globalAlpha = 1;
    } else if (mode === 1) {
      for (let i = -5; i <= 5; i++) {
        const x = i * 100;
        shape(c, i % 2 ? '#200e2e' : '#3b1638', [[x - 70, -H / 2], [x + 50, -H / 2], [x + 10 + Math.sin(t * .4 + i) * 16, H / 2], [x - 80, H / 2]]);
      }
      for (const side of [-1, 1]) {
        shape(c, p[2] + '18', [[side * 300, -H / 2], [side * 60 + Math.sin(t * .2) * 140, H / 2], [side * 420, H / 2]]);
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const z = ((i / 9 + t * .027) % 1), rw = 40 + z * W * .7, rh = 55 + z * H * .7;
        c.strokeStyle = p[4] + '66'; c.lineWidth = 1 + z * 2 + beat;
        c.strokeRect(-rw / 2, -rh / 2, rw, rh);
      }
    }
    const floor = H * .29;
    c.fillStyle = '#10152677'; c.fillRect(-W / 2, floor, W, H);
    for (let i = -5; i <= 5; i++) line(c, p[2] + '22', [[i * 42, floor], [i * 230, H / 2]], 1);
    if (mode !== 2) {
      const cx = W * .32, cy = -H * .23;
      line(c, p[4] + '99', [[cx, -H / 2], [cx, cy]], 1);
      for (let i = 0; i < 7; i++) {
        const x = cx + (i - 3) * 17, y = cy + Math.abs(i - 3) * 8;
        line(c, p[4] + '99', [[cx, cy - 12], [x, y], [x, y + 22]], 1);
        oval(c, p[2], x, y + 23, 2 + treble * 2, 4);
      }
    }
    c.save();
    const close = ease((shot - 8) / 5) * (1 - ease((shot - 22) / 5));
    const finale = ease((t % 64 - 55.5) / 1.5) * (1 - ease((t % 64 - 59.5) / 2));
    const zoom = 1 + close * (mode === 2 ? .5 : .75) + finale * 1.8;
    const leadX = mode === 1 ? W * .16 : mode === 2 ? Math.sin(t * .4) * 23 : -W * .12 + Math.sin(t * .3) * 22;
    const pan = Math.sin(t * .16) * (mode === 2 ? 65 : 34);
    c.translate(pan * (1 - finale) - leadX * zoom * finale, close * H * .16 + finale * H * .45); c.scale(zoom, zoom);
    const size = Math.min(H / 590, W / (mode === 2 ? 490 : 600));
    const base = H * .04;
    if (mode === 2) {
      for (const side of [-1, 1]) {
        c.save(); c.globalAlpha = .22;
        model(c, side * W * .32, base - 25, size * .78, t + side * 2, beat, 2, p, -side, companion); c.restore();
      }
      model(c, Math.sin(t * .4) * 23, base + Math.sin(t * 1.4) * 4, size, t, beat, mode, p, 1, lead);
    } else if (mode === 1) {
      model(c, -W * .19, base, size * .92, t + 2, beat, 0, p, -1, companion);
      model(c, W * .16, base + 12, size, t, beat, 1, p, 1, lead);
      chair(c, 0, floor - 45, t, p);
    } else {
      chair(c, W * .23, floor - 40, t, p);
      model(c, -W * .12 + Math.sin(t * .3) * 22, base, size, t, beat, mode, p, 1, lead);
      if (mode === 3) {
        cloth(c, '#f0b9ba', W * .18, floor + 55, t * .1, 1.2);
        line(c, p[4], [[W * .3, floor - 20], [W * .3, floor + 21]], 2);
        oval(c, '#fff3d88a', W * .3, floor - 27, 13, 7);
      }
    }
    c.restore();
    for (let i = 0; i < 48; i++) {
      const x = Math.sin(i * 37.1 + t * .08) * W * .49, y = ((i * 71 + t * (9 + mid * 12)) % H) - H / 2;
      const a = .15 + .5 * Math.sin(t * 1.3 + i) ** 8 + treble * .25;
      c.globalAlpha = a; line(c, p[2], [[x - 2 - beat * 4, y], [x + 2 + beat * 4, y]], 1);
      line(c, p[2], [[x, y - 2], [x, y + 2]], 1);
    }
    c.globalAlpha = 1;
    const vignette = c.createRadialGradient(0, 0, H * .16, 0, 0, Math.max(W, H) * .62);
    vignette.addColorStop(0, '#090c1800'); vignette.addColorStop(1, '#090c18b0');
    c.fillStyle = vignette; c.fillRect(-W / 2, -H / 2, W, H);
    const glitter = flingGlitter(c, W, H, t, mode, beat, clamp(treble));
    const suspense = interviewCutaway(c, W, H, t, mode);
    const confrontation = noirConfrontation(c, W, H, t, beat);
    c.globalAlpha = (1 - suspense) * (1 - confrontation);
    if (showTitle) {
      c.fillStyle = p[2]; c.textAlign = 'center'; c.font = `italic ${Math.min(27, W / 21)}px Georgia`;
      c.fillText('What those bloody androids are wearing..', 0, -H * .37);
      c.font = `${Math.min(11, W / 43)}px sans-serif`; c.fillStyle = '#fff4ddaa';
      c.fillText('C O U T U R E   /   A F T E R   H O U R S', 0, -H * .32);
    }
    c.restore();
    return { form: forms[mode][0], shot, zoom, glitter, suspense, confrontation, story: { lead, companion }, models: mode === 1 ? 2 : mode === 2 ? 3 : 1 };
  }
  return { forms, recipes, draw, storyAt, suspenseAt };
})();
