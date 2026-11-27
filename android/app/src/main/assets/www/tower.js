window.TheTower = (() => {
  const forms = [['london', 'The Ravens Remember'], ['siege', 'Love Above the Siege'], ['church', 'Water After Thunder']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const palettes = { london: ['#151f32', '#8896a4', '#354340'], siege: ['#342338', '#d88c64', '#4e5051'], church: ['#28384e', '#b1beb3', '#536d59'] };
  function oval(c, color, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau); c.fillStyle = color; c.fill();
  }
  function line(c, color, pts, width = 2) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function poly(c, color, pts) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = color; c.fill();
  }
  function rect(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
  function stateAt(time, form = 'london') {
    const phase = Math.max(0, time / 1000) % 48;
    if (form === 'siege') {
      const reveal = ease((phase - 7) / 19) * (1 - ease((phase - 44) / 4));
      return { phase, zoom: mix(7.4, 1, reveal), focus: [600, mix(347, 400, reveal)], reveal };
    }
    if (form === 'church') {
      const approach = ease((phase - 3) / 27), inside = ease((phase - 29) / 5) * (1 - ease((phase - 44) / 4));
      return { phase, zoom: mix(1, 3.3, approach * (1 - ease((phase - 44) / 4))), focus: [600, mix(400, 486, approach)], inside, baptism: ease((phase - 35) / 4) };
    }
    const close = ease((phase - 26) / 4) * (1 - ease((phase - 39) / 5));
    return { phase, zoom: mix(1.2, 6.8, close), focus: [mix(600, 814, close), mix(425, 534, close)], close, strike: ease((phase - 12) / .6), fallen: phase >= 12.6 };
  }
  function person(c, x, y, s, t, { color = '#6b354a', arms = 0, face = '#d8b99d', bowed = false, hat = false, bass = 0 } = {}) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const bob = Math.sin(t * 2.4) * (1 + bass * 2), lean = bowed ? .5 : Math.sin(t * .7) * .035;
    c.rotate(lean); c.translate(0, bob);
    line(c, '#272a36', [[-5, -3], [-7 + Math.sin(t * 3) * 3, 20]], 5);
    line(c, '#272a36', [[5, -3], [8 - Math.sin(t * 3) * 3, 20]], 5);
    poly(c, color, [[-10, -36], [9, -36], [14, 4], [-14, 4]]);
    line(c, color, [[-8, -31], [-17, -17 - arms]], 5);
    line(c, color, [[8, -31], [18, -17 - arms]], 5);
    oval(c, face, -17, -17 - arms, 3, 3); oval(c, face, 18, -17 - arms, 3, 3);
    oval(c, face, 0, -46, 9, 11);
    poly(c, '#3b3031', [[-9, -48], [-8, -57], [4, -59], [10, -49], [3, -53]]);
    const blink = (t % 4.1) < .13;
    line(c, '#262737', [[-5, -47], [-2, -47 + (blink ? 0 : 1)]], 1);
    line(c, '#262737', [[3, -47], [6, -47 + (blink ? 0 : 1)]], 1);
    line(c, '#7d4d52', [[-3, -40], [2, -39], [5, -41]], 1);
    if (hat) { rect(c, '#222739', -12, -59, 24, 4); rect(c, '#222739', -7, -69, 14, 11); }
    c.restore();
  }
  function masonry(c, x, y, w, h, color = '#89909a', crenels = true) {
    rect(c, color, x, y, w, h);
    for (let row = 0; row < h / 22; row++) {
      const yy = y + row * 22;
      line(c, '#222d3b30', [[x, yy], [x + w, yy]], 1);
      for (let xx = x + (row % 2 ? 22 : 0); xx < x + w; xx += 44) line(c, '#222d3b30', [[xx, yy], [xx, Math.min(y + h, yy + 22)]], 1);
    }
    rect(c, '#eef0d52a', x, y, 5, h); rect(c, '#101d3033', x + w - 8, y, 8, h);
    if (crenels) for (let xx = x; xx < x + w; xx += 27) rect(c, color, xx, y - 17, Math.min(16, x + w - xx), 18);
  }
  function arch(c, x, y, w, h, color = '#202538') {
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.quadraticCurveTo(x + w / 2, y - w / 2, x + w, y + w / 2); c.lineTo(x + w, y + h); c.closePath(); c.fillStyle = color; c.fill();
  }
  function flag(c, x, y, t, color, bass) {
    line(c, '#a19a85', [[x, y + 50], [x, y - 10]], 2);
    poly(c, color, [[x, y - 10], [x + 30, y - 9 + Math.sin(t * 2) * (3 + bass * 4)], [x + 24, y + 3], [x + 32, y + 14 + Math.sin(t * 2 + 1) * 4], [x, y + 10]]);
  }
  function raven(c, x, y, s, t, bass, flying = false) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (flying) {
      const flap = Math.sin(t * 6) * (16 + bass * 8);
      poly(c, '#151c2c', [[0, 0], [-26, -18 - flap], [-43, -9 - flap], [-20, 7], [0, 10], [20, 7], [43, -9 - flap], [26, -18 - flap]]);
    } else {
      line(c, '#292335', [[-7, 16], [-9, 29], [-17, 30]], 2); line(c, '#292335', [[8, 16], [10, 29], [18, 30]], 2);
      poly(c, '#171c2b', [[-10, 9], [-34, 26], [-18, -6], [4, -12]]);
    }
    oval(c, '#172131', 0, 1, 17, 24, -.25);
    for (let i = 0; i < 5; i++) line(c, i % 2 ? '#48748a' : '#3d4169', [[-12 + i * 4, -9], [-8 + i * 4, 10], [-6 + i * 4, 17]], .7);
    const nod = Math.sin(t * 1.8) * (2 + bass * 2);
    oval(c, '#121b2a', 9, -23 + nod, 13, 12);
    poly(c, '#444651', [[18, -26 + nod], [36, -20 + nod], [19, -17 + nod]]);
    oval(c, '#d4c9ae', 13, -26 + nod, 2.3, (t % 4.6 < .15 ? .3 : 2.3));
    oval(c, '#080c16', 13.5, -26 + nod, 1.1, 1.2);
    oval(c, '#fff3d5', 14, -27 + nod, .55, .55); c.restore();
  }
  function backdrop(c, t, p, bass, treble, form) {
    const g = c.createLinearGradient(0, -500, 0, 850); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); rect(c, g, -1400, -1400, 4000, 3600);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 211 + t * (3 + i % 3)) % 1900) - 350;
      oval(c, '#d8d6cb12', x, 110 + i % 3 * 50, 160, 26 + i % 2 * 14);
    }
    poly(c, '#314454', [[-1000, 530], [0, 340], [250, 420], [440, 365], [750, 435], [1100, 330], [2200, 550], [2200, 1300], [-1000, 1300]]);
    rect(c, p[2], -1400, 560, 4000, 1800);
    if (form === 'church') {
      const storm = t % 12, flash = storm > 2 && storm < 2.22;
      if (flash) {
        line(c, '#f5ebce', [[240, -100], [290, 95], [255, 180], [330, 265], [305, 350]], 3 + treble * 3);
        rect(c, '#e0e9ff25', -1400, -1400, 4000, 3600);
      }
      c.save(); c.globalAlpha = .3 + bass * .06;
      ['#ed8d8b', '#e7b67f', '#edd7a1', '#9bbba4', '#8cadd4', '#b09dcc'].forEach((color, i) => {
        c.beginPath(); c.arc(700, 520, 430 - i * 7, Math.PI * 1.05, Math.PI * 1.91); c.strokeStyle = color; c.lineWidth = 6; c.stroke();
      }); c.restore();
    }
  }
  function london(c, t, state, bass, mid, treble) {
    masonry(c, 340, 215, 510, 310, '#90989f');
    for (const x of [320, 790]) {
      masonry(c, x, 176, 90, 353, '#a0a4a3'); poly(c, '#50576a', [[x - 8, 176], [x + 45, 98], [x + 98, 176]]);
      line(c, '#7b7e84', [[x + 45, 98], [x + 45, 66]], 2);
    }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) arch(c, 440 + i * 65, 253 + j * 83, 17, 34);
    masonry(c, 280, 485, 650, 62, '#717f88');
    flag(c, 600, 196, t, '#9d4357', bass);
    for (let i = 0; i < 26; i++) person(c, 260 + i * 25, 657 + Math.sin(i * 17) * 16, .55, t + i, { color: ['#433e54', '#6c4b4d', '#526266'][i % 3], bass });
    rect(c, '#5a4040', 440, 582, 230, 18); rect(c, '#332d35', 452, 600, 15, 40); rect(c, '#332d35', 645, 600, 15, 40);
    rect(c, '#352a30', 550, 559, 30, 24);
    person(c, 612, 560, .8, t, { color: '#222532', bass: bass * .3 });
    const axeAngle = mix(.45, -2.25, state.strike);
    c.save(); c.translate(590, 525); c.rotate(axeAngle); line(c, '#aa7e55', [[0, 25], [0, -54]], 4); poly(c, '#b8c5cc', [[0, -54], [26, -52], [22, -31], [0, -36]]); c.restore();
    poly(c, '#b8c3b9', [[485, 565], [490, 542], [535, 547], [550, 563]]);
    line(c, '#343442', [[487, 564], [473, 580], [456, 578]], 6);
    const fall = ease((state.phase - 12.6) / 1.5);
    oval(c, '#cfac91', 550 + fall * 45, 551 + fall * 51 - Math.sin(fall * Math.PI) * 12, 9, 10, fall * 4);
    if (state.fallen) { oval(c, '#762d42', 566, 570, 8, 2); oval(c, '#762d42', 591, 602, 9, 2); }
    for (let i = 0; i < 5; i++) raven(c, 290 + i * 120, 521, .55, t + i * 1.7, bass);
    raven(c, 805, 555, 1.05, t, bass);
    for (let i = 0; i < 6; i++) {
      const a = t * (.13 + i * .014) + i;
      raven(c, 600 + Math.cos(a) * (260 + i * 16), 220 + Math.sin(a * 1.3) * 92, .35 + i * .025, t + i, bass, true);
    }
    // Drifting motes become visible as the camera finds the raven's eye.
    for (let i = 0; i < 18; i++) oval(c, '#d4e3dd66', 760 + Math.sin(i * 9 + t * .3) * 90, 490 + (i * 19 + t * (3 + mid * 4)) % 110, .55 + treble, .55);
  }
  function horse(c, x, y, s, t, bass) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 4; i++) line(c, '#292832', [[-20 + i * 13, 4], [-20 + i * 13 + Math.sin(t * 4 + i * 2) * (5 + bass * 3), 32]], 5);
    oval(c, '#51403d', 0, 0, 35, 16); poly(c, '#51403d', [[17, -3], [21, -38], [34, -40], [37, -10]]);
    oval(c, '#51403d', 35, -34, 17, 8); poly(c, '#3a3033', [[27, -36], [29, -51], [35, -40]]);
    line(c, '#292832', [[-29, -2], [-45, 12 + Math.sin(t * 2) * 7]], 6);
    person(c, -1, -19, .65, t, { color: '#a1a5ab', bass });
    line(c, '#b5aaa0', [[10, -47], [15, -112]], 2); flag(c, 15, -101, t, '#ab3a51', bass); c.restore();
  }
  function siege(c, t, state, bass, mid, treble) {
    poly(c, '#5e6770', [[250, 570], [350, 490], [920, 490], [1000, 580]]);
    masonry(c, 350, 320, 500, 220, '#9a9391');
    for (const x of [330, 780]) { masonry(c, x, 220, 115, 320, '#a4a09b'); flag(c, x + 54, 193, t, '#873955', bass); }
    masonry(c, 525, 228, 150, 280, '#b4aaa0'); arch(c, 568, 301, 64, 85, '#402c43');
    person(c, 589, 369, .47, t, { color: '#c8b2a7', arms: 5, bass: bass * .3 });
    person(c, 613, 369, .47, t + 1.2, { color: '#a34c68', arms: 5, bass: bass * .3 });
    const affection = .5 + .5 * Math.sin(t * .65);
    c.save(); c.globalAlpha = affection * .6; c.fillStyle = '#f0bdb4'; c.font = '18px Georgia'; c.fillText('\u2665', 598, 313 - affection * 10); c.restore();
    rect(c, '#b9aba0', 555, 375, 95, 10); arch(c, 560, 448, 83, 92);
    for (let i = 0; i < 110; i++) {
      const row = Math.floor(i / 22), x = 60 + i % 22 * 51 + Math.sin(t * .5 + row) * 8, y = 590 + row * 34;
      const march = t * 1.5 + i * .7;
      person(c, x, y, .35 + row * .025, march, { color: i % 3 ? '#63555b' : '#984b50', bass });
      line(c, '#c2b5a4', [[x + 6, y - 12], [x + 9, y - 45]], 1.1);
      oval(c, i % 2 ? '#a8a5a0' : '#656574', x, y - 22, 3, 3);
      if (i % 9 === 0) flag(c, x + 9, y - 44, t + i, '#a94d4f', bass);
    }
    for (let i = 0; i < 6; i++) horse(c, 140 + i * 175, 697 + i % 2 * 55, .65, t + i, bass);
    for (let i = 0; i < 3; i++) {
      const x = 190 + i * 390, y = 625 + (i % 2) * 80, cycle = (t + i * 2.1) % 8, release = cycle > 1;
      line(c, '#493e3c', [[x - 37, y], [x + 39, y]], 7);
      for (const side of [-1, 1]) { oval(c, '#352d32', x + side * 28, y + 12, 13, 13); line(c, '#a7805d', [[x + side * 28, y], [x, y - 45]], 6); }
      const swing = ease((cycle - .5) / .5);
      line(c, '#b99a73', [[x - 23 + swing * 43, y - 12], [x + 20 - swing * 43, y - 72 + swing * 30]], 6);
      if (release && cycle < 4.2) {
        const f = (cycle - 1) / 3.2, xx = mix(x, 430 + i * 160, f), yy = mix(y - 40, 400, f) - Math.sin(f * Math.PI) * 200;
        oval(c, '#282b36', xx, yy, 6, 6);
        for (let k = 0; k < 4; k++) oval(c, '#efac6366', xx - k * 6, yy + k * 2, 2, 2);
      }
      if (cycle >= 4.2 && cycle < 6) {
        const f = (cycle - 4.2) / 1.8, xx = 430 + i * 160;
        for (let k = 0; k < 13; k++) {
          const angle = k * 2.4; oval(c, '#a49b8e99', xx + Math.cos(angle) * f * 65, 400 + Math.sin(angle) * f * 50 + f * f * 60, (1 - f) * 6 + 1, 3);
        }
        line(c, '#3c3443', [[xx, 398], [xx + 7, 415], [xx - 2, 424], [xx + 8, 440]], 2);
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = 395 + i * 72, flicker = Math.sin(t * (4 + i % 3)) * (3 + bass * 8);
      if (state.phase > 26) {
        poly(c, '#d17a45aa', [[x - 6, 506], [x - 2, 473 - flicker], [x + 5, 489], [x + 11, 467 + flicker], [x + 14, 506]]);
        for (let j = 0; j < 5; j++) oval(c, '#2b2c3c26', x + Math.sin(t + j) * (5 + j * 4), 480 - ((t * 22 + j * 29) % 160), 9 + j * 4, 13 + mid * 8);
      }
    }
  }
  function churchOutside(c, t, bass, state) {
    poly(c, '#657879', [[260, 590], [410, 480], [800, 500], [990, 610]]);
    for (const x of [280, 930]) {
      line(c, '#403c40', [[x, 590], [x + 8, 380]], 9);
      for (let i = 0; i < 15; i++) oval(c, i % 2 ? '#4a6663' : '#687c67', x + Math.sin(i * 8) * 63, 360 + Math.cos(i * 13) * 78, 37, 26);
    }
    masonry(c, 465, 415, 360, 170, '#b2aba0', false); poly(c, '#555364', [[440, 420], [641, 325], [845, 420]]);
    masonry(c, 510, 240, 145, 345, '#c2b8a5'); poly(c, '#4b4d61', [[490, 240], [582, 85], [674, 240]]);
    line(c, '#e3d2a0', [[582, 93], [582, 52]], 2); line(c, '#e3d2a0', [[572, 65], [592, 65]], 2);
    arch(c, 555, 281, 54, 65); line(c, '#d6c19a', [[568, 298], [568, 337], [593, 337], [593, 298]], 2);
    oval(c, '#dfd3aa', 582, 399, 23, 23); line(c, '#444758', [[582, 381], [582, 399], [596, 407]], 2);
    arch(c, 546, 492, 74, 94); poly(c, '#8f8c7e', [[546, 586], [505, 800], [731, 800], [620, 586]]);
    for (let i = 0; i < 7; i++) {
      const x = 740 + i % 4 * 38, y = 587 + Math.floor(i / 4) * 40;
      rect(c, '#b4b1a1', x, y - 27, 4, 30); rect(c, '#b4b1a1', x - 6, y - 20, 16, 4);
    }
    const procession = ease((state.phase - 3) / 27), py = mix(750, 590, procession), ps = mix(.75, .48, procession);
    for (let i = 0; i < 8; i++) person(c, 580 + (i % 2 ? 37 : -32), py + Math.floor(i / 2) * 26, ps, t + i, { color: '#292b3c', bowed: true, hat: true, bass: bass * .3 });
    poly(c, '#514050', [[553, py - 28], [578, py - 42], [619, py - 37], [626, py - 18], [594, py - 8]]);
    line(c, '#d5bc8e', [[577, py - 30], [610, py - 25]], 2);
    for (let i = 0; i < 55; i++) { const x = (i * 127 + t * 33) % 1400 - 100, y = (i * 71 + t * 190) % 850; line(c, '#dce4e92b', [[x, y], [x - 4, y + 13]], 1); }
  }
  function chapel(c, t, state, bass, mid, treble) {
    const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#252a42'); g.addColorStop(1, '#957b69'); rect(c, g, -1200, -1200, 3600, 3200);
    for (let i = 0; i < 5; i++) {
      arch(c, 90 + i * 220, 70, 145, 600, '#a99a8633');
      line(c, '#ccbaa366', [[90 + i * 220, 665], [90 + i * 220, 170], [163 + i * 220, 40], [235 + i * 220, 170], [235 + i * 220, 665]], 8);
    }
    arch(c, 490, 70, 220, 300, '#b9d5ca');
    for (let i = 0; i < 8; i++) { rect(c, ['#9a7aab', '#e0b58b', '#a6c7ad', '#89b6cd'][i % 4], 501 + i * 26, 200, 20, 158); }
    line(c, '#74768a', [[600, 90], [600, 365]], 6); line(c, '#74768a', [[493, 235], [707, 235]], 5);
    c.save(); c.globalAlpha = .13 + treble * .07; poly(c, '#fff0bf', [[490, 230], [710, 230], [1100, 800], [330, 800]]); c.restore();
    for (let i = 0; i < 16; i++) person(c, 120 + i % 8 * 135, 660 + Math.floor(i / 8) * 110, .8, t + i, { color: ['#454253', '#73606d', '#726861'][i % 3], bass: bass * .2 });
    // Mourners and coffin remain at the side: one life ends as another is welcomed.
    line(c, '#554550', [[250, 526], [250, 565]], 7); line(c, '#554550', [[322, 516], [322, 555]], 7);
    poly(c, '#403443', [[215, 500], [300, 480], [355, 512], [270, 538]]); line(c, '#c7ab83', [[258, 501], [310, 518]], 3);
    person(c, 558, 560, 1.35, t, { color: '#e1d8ba', arms: 22 * state.baptism, bass: bass * .25 });
    line(c, '#d1b575', [[558, 507], [558, 547]], 2);
    person(c, 735, 561, 1.15, t + 2, { color: '#7d6378', arms: 12, bass: bass * .2 });
    person(c, 800, 566, 1.1, t + 3, { color: '#3e5060', bass: bass * .2 });
    rect(c, '#a6aaa7', 602, 514, 27, 79); oval(c, '#b9c1b8', 615, 591, 45, 10);
    oval(c, '#c8cfbf', 615, 500, 67, 22); oval(c, '#628e9a', 615, 496, 55, 13);
    c.save(); c.translate(678, 477); c.rotate(-.13); oval(c, '#f0e6cb', 0, 0, 34, 14); oval(c, '#dfb99b', -24, -2, 10, 10);
    line(c, '#77606a', [[-29, -3], [-25, -2], [-21, -3]], 1); c.restore();
    line(c, '#7d6378', [[727, 524], [704, 495], [679, 491]], 8); oval(c, '#d6b69c', 679, 491, 5, 4);
    const pour = state.baptism * (1 - ease((state.phase - 42) / 2));
    const handX = mix(583, 644, pour), handY = mix(509, 452, pour);
    line(c, '#e1d8ba', [[570, 518], [595, mix(529, 480, pour)], [handX, handY]], 10); oval(c, '#d6b69c', handX, handY, 7, 6);
    oval(c, '#c9bc91', handX + 8, handY - 3, 13, 6);
    if (pour > .7) for (let i = 0; i < 12; i++) {
      const f = ((t * 1.7 + i / 12) % 1); oval(c, '#c8ebf1', mix(handX + 14, 654, f), mix(handY, 478, f), 1.1 + treble, 2.2);
    }
    for (const x of [413, 887]) {
      rect(c, '#e5d7b0', x, 453, 7, 78); oval(c, '#f9d182', x + 3, 442, 4 + bass * 2, 11 + Math.sin(t * 7) * 3);
    }
    for (let i = 0; i < 35; i++) oval(c, '#ffe8bb77', 420 + Math.sin(i * 17 + t * .12) * 340, (i * 31 + t * (4 + mid * 6)) % 650, .8 + treble, .8);
  }
  function draw(c, w, h, time, { form = 'london', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)); form = forms[id][0];
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const state = stateAt(time, form), t = Math.max(0, time / 1000), s = Math.min(w / 1100, h / 760), p = palettes[form];
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, p[0]); sky.addColorStop(1, p[2]); rect(c, sky, 0, 0, w, h);
    c.save(); c.translate(w / 2, h / 2); c.scale(s * state.zoom, s * state.zoom); c.translate(-state.focus[0], -state.focus[1]);
    backdrop(c, t, p, bass, treble, form);
    if (form === 'london') london(c, t, state, bass, mid, treble);
    else if (form === 'siege') siege(c, t, state, bass, mid, treble);
    else churchOutside(c, t, bass, state);
    c.restore();
    if (form === 'church' && state.inside > 0) {
      c.save(); c.globalAlpha = state.inside; c.translate(w / 2, h / 2); c.scale(s * 1.15, s * 1.15); c.translate(-600, -410); chapel(c, t, state, bass, mid, treble); c.restore();
    }
    const vignette = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .72);
    vignette.addColorStop(0, '#11182700'); vignette.addColorStop(1, '#101422aa'); rect(c, vignette, 0, 0, w, h);
    if (showTitle) { c.fillStyle = '#e7d5b3'; c.font = `bold ${Math.min(23, w * .04)}px Georgia`; c.textAlign = 'center'; c.fillText('XVI  /  THE TOWER', w / 2, Math.max(30, h * .085)); }
    c.restore(); return { scene: form, ...state, music: bass + mid + treble };
  }
  return { forms, recipes, stateAt, draw };
})();
