window.TheDevil = (() => {
  const forms = [['orchard', 'The Orchard After Dark'], ['kingdoms', 'All These Kingdoms'], ['ballroom', 'The Infernal Ballroom'], ['casino', 'The House Always Wins'], ['collar', 'The Open Collar']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const palettes = [['#13182d', '#443351', '#e8c794'], ['#151d38', '#7a6677', '#e2c999'], ['#20152e', '#643242', '#e4b47d'], ['#101d2b', '#2b514d', '#ecd093'], ['#181d31', '#4b4556', '#e8d7ad']];
  const innocentPalettes = [['#38575d', '#84937a'], ['#425570', '#b7a18a'], ['#36565b', '#a0787b'], ['#29524b', '#8d875f'], ['#535166', '#8b7a74']];
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const wrap = (x, n) => x - Math.floor(x / n) * n;
  function blend(a, b, f) {
    return '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(f))).toString(16).padStart(2, '0')).join('');
  }
  function orchardBeat(phase) {
    return {
      approach: ease(phase / 3), offer: ease((phase - 2) / 4),
      holder: phase < 7 ? 'devil' : 'guest', release: ease((phase - 7) / 3),
      lift: ease((phase - 8) / 4), bitten: phase >= 13,
      lower: ease((phase - 15) / 4), loss: ease((phase - 13) / 11),
      soulFlight: ease((phase - 14) / 10), price: ease((phase - 16) / 12),
    };
  }
  function moodAt(form, phase) {
    if (form === 'orchard') return { loss: orchardBeat(phase).loss, recovery: 0 };
    const loss = ease((phase - (form === 'kingdoms' ? 11 : form === 'casino' ? 13 : 12)) / (form === 'casino' ? 18 : 16));
    return { loss, recovery: form === 'collar' ? ease((phase - 24) / 11) : 0 };
  }
  function oval(c, colour, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, tau); c.fillStyle = colour; c.fill();
  }
  function line(c, colour, pts, width = 2) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function poly(c, colour, pts) {
    c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function glow(c, x, y, r, colour, alpha = .3) {
    c.save(); c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, colour + '00');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function crown(c, x, y, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, '#d9ba73', [[-17, 6], [-22, -12], [-10, -3], [0, -17], [11, -2], [22, -12], [17, 6]]);
    line(c, '#f5dfa7', [[-16, 2], [16, 2]], 1.5); c.restore();
  }
  function chain(c, a, b, sag, progress = 1, colour = '#a6a09c') {
    if (progress <= 0) return;
    const count = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11));
    for (let i = 0; i <= count; i++) {
      const f = i / count;
      if (f > progress) break;
      const x = mix(a[0], b[0], f), y = mix(a[1], b[1], f) + Math.sin(f * Math.PI) * sag;
      c.beginPath(); c.ellipse(x, y, 6, i % 2 ? 2 : 4, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, tau);
      c.strokeStyle = colour; c.lineWidth = 1.7; c.stroke();
    }
  }
  function apple(c, x, y, s, t, bitten = false) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .35) * .08);
    const flesh = c.createLinearGradient(-12, -10, 13, 13); flesh.addColorStop(0, '#ef817e'); flesh.addColorStop(.38, '#c83c59'); flesh.addColorStop(1, '#631f44');
    c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(-19, -20, -22, 7, -8, 16);
    c.quadraticCurveTo(0, 21, 7, 16);
    if (bitten) {
      c.quadraticCurveTo(15, 10, 14, 7); c.quadraticCurveTo(4, 5, 12, -2); c.quadraticCurveTo(5, -5, 11, -10);
      c.quadraticCurveTo(5, -15, 0, -9);
    } else c.bezierCurveTo(23, 9, 20, -20, 0, -9);
    c.closePath(); c.fillStyle = flesh; c.fill();
    oval(c, '#fff1c899', -8, -5, 3, 5, .4);
    line(c, '#b7a17d', [[0, -9], [3, -19]], 2);
    oval(c, '#86b38a', 8, -18, 7, 2.5, -.4); c.restore();
  }
  function priceMirror(c, x, y, s, t, kind, reveal) {
    c.save(); c.translate(x, y); c.scale(s, s);
    oval(c, '#10172c', 0, 0, 56, 25);
    c.beginPath(); c.ellipse(0, 0, 56, 25, 0, 0, tau); c.strokeStyle = '#bca47577'; c.lineWidth = 1.4; c.stroke();
    c.save(); c.globalAlpha = .45 * (1 - reveal); apple(c, 0, -2, .8, t); c.restore();
    c.save(); c.globalAlpha = reveal * .8;
    if (kind === 'crown') { crown(c, 0, -2, .9); line(c, '#1b1d32', [[-19, -14], [17, 12]], 3); }
    else if (kind === 'clock') {
      c.beginPath(); c.arc(0, -1, 16, 0, tau); c.strokeStyle = '#d4bd92'; c.lineWidth = 2; c.stroke();
      line(c, '#d4bd92', [[0, -13], [0, -1], [11, 4]], 1.5);
    } else chain(c, [-35, -5], [32, 0], 9, 1, '#d5c2a3');
    c.restore(); c.restore();
  }
  function horns(c, y, goat = false, colour = '#cdbf9d') {
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(side * 13, y);
      c.bezierCurveTo(side * 43, y - 39, side * (goat ? 62 : 28), y - 3, side * (goat ? 34 : 25), y + (goat ? 16 : -27));
      c.bezierCurveTo(side * (goat ? 53 : 21), y - 20, side * 23, y - 30, side * 19, y + 3);
      c.closePath(); c.fillStyle = colour; c.fill();
    }
  }
  function trident(c, x, y, scale, angle = 0, colour = '#d8b97c') {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
    line(c, colour, [[0, 35], [0, -140]], 3);
    for (const side of [-1, 1]) line(c, colour, [[0, -106], [side * 19, -114], [side * 19, -140]], 3);
    for (const side of [-1, 0, 1]) poly(c, colour, [[side * 19 - 4, -138], [side * 19, -150], [side * 19 + 4, -138]]);
    c.restore();
  }
  function performerAt(t, { guise = 'guest', loss = 0, recovery = 0, precision = 0, seed = 0 } = {}, { bass = 0, mid = 0, treble = 0 } = {}) {
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const host = guise !== 'guest', focus = 1 - clamp(precision) * .82;
    const fatigue = clamp(loss) * (1 - clamp(recovery) * .8);
    const blinkPhase = wrap(t + seed * 1.7, 3.3 + wrap(seed, 1) * 1.4 - fatigue * .5);
    const closed = ease(blinkPhase / .12) * (1 - ease((blinkPhase - .22) / .2));
    const winkPhase = wrap(t + seed, 8.1);
    const wink = guise === 'hostess' ? ease((winkPhase - 5.5) / .13) * (1 - ease((winkPhase - 5.85) / .2)) : 0;
    return {
      hip: Math.sin(t * 1.3 + seed) * (2 + mid * 5) * focus,
      bounce: (bass * 4.5 + Math.sin(t * 1.7 + seed) * (1 + mid)) * focus,
      bodyTilt: (Math.sin(t * 1.4 + seed) * (.025 + mid * .035) - (host ? 0 : fatigue * .025)) * focus,
      headTilt: (Math.sin(t * 1.9 + seed) * (.075 + treble * .035) + bass * .045 - (host ? 0 : fatigue * .11)) * focus,
      nod: (bass * 3.5 + Math.sin(t * 2.1 + seed) * 2) * focus + fatigue * 6,
      leftOpen: (1 - closed) * (1 - wink), rightOpen: 1 - closed,
      gaze: Math.sin(t * .8 + seed) * (host ? 1.8 : 1 - fatigue) + (host ? 0 : 1.2 - fatigue),
      surprise: host ? 0 : Math.sin(Math.PI * clamp(fatigue * 2)),
      jaw: host ? bass * 1.9 + mid * Math.sin(t * 2 + seed) ** 8 : bass * .65 * (1 - fatigue),
      tailTip: [-96 - bass * 22 + Math.sin(t * 2 + seed) * 9, -30 - bass * 43 + Math.sin(t * 1.7 + seed) * 17],
    };
  }
  function tail(c, pose, colour) {
    const [tx, ty] = pose.tailTip, rootX = pose.hip - 20, rootY = -73 + pose.bounce;
    c.beginPath(); c.moveTo(rootX, rootY);
    c.bezierCurveTo(-69, rootY + 8, tx + 20, ty + 46, tx, ty);
    c.strokeStyle = colour; c.lineWidth = 5.5; c.stroke();
    c.save(); c.translate(tx, ty); c.rotate(Math.atan2(-46, -20));
    poly(c, colour, [[13, 0], [-5, -7], [-2, 0], [-5, 7]]); c.restore();
  }
  function person(c, x, y, s, t, { guise = 'guest', facing = 1, walk = 0, smile = .4, hands = [[-45, -85], [56, -107]], coat = '#635e69', eyebrow = 0, loss = 0, recovery = 0, soul = null, precision = 0, music = {} } = {}) {
    const host = guise !== 'guest', hostess = guise === 'hostess', goat = guise === 'goat', shadow = guise === 'shadow';
    loss = clamp(loss) * (1 - recovery * .8);
    const posedHands = hands.map(([hx, hy], i) => [hx + (!host ? Math.sin(t * 7 + i) * loss * .8 : 0), hy + (!host ? Math.cos(t * 6 + i) * loss * .7 : 0)]);
    const bob = Math.sin(t * 4) * walk * 2;
    const pose = performerAt(t, { guise, loss, precision, seed: x * .013 + y * .002 }, music);
    c.save(); c.translate(x, y + bob); c.scale(s * facing, s);
    const cloth = shadow ? '#101328' : host ? hostess ? '#873e63' : '#3c354e' : blend(coat, '#343344', loss * .7);
    if (host) tail(c, pose, shadow ? '#101328' : hostess ? '#b56c8c' : '#9e6984');
    for (const side of [-1, 1]) {
      const stride = Math.sin(t * 4 + (side > 0 ? Math.PI : 0)) * walk * 18;
      line(c, cloth, [[side * 12 + pose.hip, -62 + pose.bounce], [side * 14 + stride * .45 + pose.hip * .4, -32 + pose.bounce * .4], [side * 16 + stride, -3 - Math.max(0, stride) * .24]], 11);
      const fx = side * 16 + stride, fy = -Math.max(0, stride) * .24;
      poly(c, shadow ? '#101328' : '#272337', [[fx - 8, fy - 5], [fx + 12, fy - 3], [fx + 14, fy + 3], [fx - 9, fy + 3]]);
      if (host && !shadow) line(c, '#b8a8a0', [[fx + 3, fy - 3], [fx + 2, fy + 2]], 1);
    }
    c.save(); c.translate(pose.hip, -62 + pose.bounce); c.rotate(pose.bodyTilt); c.translate(0, 62);
    if (hostess || goat) {
      const swing = Math.sin(t * 1.3) * 10;
      c.beginPath(); c.moveTo(-24, -143); c.quadraticCurveTo(-35, -111, -19, -90);
      c.lineTo(-55 + swing, -7); c.quadraticCurveTo(0, 8, 55 + swing, -7); c.lineTo(18, -89); c.quadraticCurveTo(36, -113, 23, -143);
      c.closePath(); c.fillStyle = cloth; c.fill();
      for (let i = -2; i <= 2; i++) line(c, '#c49a8b44', [[i * 6, -85], [i * 17 + swing, -8]], 1);
    } else poly(c, cloth, [[-24, -143 + loss * 6], [24, -143 + loss * 6], [30, -52], [9, -59], [0, -78], [-12, -53], [-30, -54]]);
    if (!shadow) {
      poly(c, '#e6d5bd', [[-13, -143], [0, -103], [14, -143]]);
      line(c, '#b9a27c', [[-19, -138], [-5, -107], [-17, -109]], 1.5);
      oval(c, '#d2bd8a', 1, -122, 4, 3);
      if (soul !== null) {
        glow(c, 1, -122, 22, host ? '#e7ad80' : '#f3edc5', .35 * clamp(soul));
        oval(c, blend('#525367', '#fff0c9', soul), 1, -122, 3.7, 4.6);
      }
    }
    const skin = shadow ? '#101328' : goat ? '#b5a596' : '#d8bca9';
    line(c, skin, [[0, -145], [0, -156]], 8);
    c.save(); c.translate(0, pose.nod); c.translate(0, -155); c.rotate(pose.headTilt); c.translate(0, 155);
    if (goat) {
      horns(c, -184, true);
      poly(c, skin, [[-24, -185], [24, -185], [16, -157], [0, -142], [-16, -157]]);
      for (const side of [-1, 1]) {
        poly(c, '#9c8e8a', [[side * 16, -179], [side * 38, -184], [side * 25, -164]]);
        const open = side < 0 ? pose.leftOpen : pose.rightOpen;
        oval(c, '#e8cc83', side * 9, -172, 4, .25 + open * 2);
        if (open > .1) oval(c, '#242437', side * 9 + pose.gaze * .5, -172, 1, open * 2);
        line(c, '#554855', [[side * 5, -172 - open * 2], [side * 13, -172 - open * 1.5]], 1);
      }
      poly(c, '#6d6570', [[-8, -151], [0, -133], [9, -151]]);
    } else {
      oval(c, shadow ? skin : host ? '#382b40' : '#655865', 0, -173, 22, 28);
      oval(c, skin, 0, -172, 17, 24);
      if (host) horns(c, -193, false, shadow ? '#101328' : '#c7ac91');
      if (!shadow) {
        c.beginPath(); c.moveTo(-19, -180); c.quadraticCurveTo(-14, -208, 19, -184); c.quadraticCurveTo(1, -190, -19, -180); c.fillStyle = host ? '#302538' : '#655865'; c.fill();
        for (const side of [-1, 1]) {
          const open = side < 0 ? pose.leftOpen : pose.rightOpen, xx = side * 8;
          const eyeY = -173 + loss * 1.4, eyeH = .2 + open * (2.6 + pose.surprise * 1.5 - loss * .6);
          const browLift = eyebrow * 3 + loss * 2 + pose.surprise * 3 + Math.sin(t * 1.3 + side) * (host ? 1.8 : .7);
          c.beginPath(); c.moveTo(side * 4, -180 - browLift); c.quadraticCurveTo(side * 8, -183 - browLift, side * 13, -179 + loss);
          c.strokeStyle = '#554655'; c.lineWidth = hostess ? 1.7 : 1.3; c.stroke();
          if (open > .05) {
            oval(c, '#f0e1cd', xx, eyeY, 4.5, eyeH);
            oval(c, host ? '#b18e63' : blend('#3d4656', '#b6b3bc', loss), xx + pose.gaze, eyeY + loss, 1.8, Math.max(.2, eyeH * .83));
            oval(c, '#202b3c', xx + pose.gaze, eyeY + loss, .8, Math.max(.2, eyeH * .65));
            oval(c, '#fff8e3', xx + pose.gaze - .6, eyeY - .8, .6, .6);
          }
          c.beginPath(); c.moveTo(xx - 5, eyeY); c.quadraticCurveTo(xx, eyeY - eyeH * 1.65, xx + 5, eyeY);
          c.strokeStyle = '#3a3041'; c.lineWidth = hostess ? 1.5 : 1; c.stroke();
          if (hostess) for (let lash = 0; lash < 3; lash++) {
            line(c, '#30253b', [[xx + side * (2 + lash), eyeY - eyeH * .65], [xx + side * (4 + lash * 1.6), eyeY - eyeH - 2 - lash * .35]], 1);
          }
          if (loss > .15 && !host) oval(c, '#68637a55', side * 9, -170, 5, 1.7);
        }
        line(c, '#ad8f81', [[0, -173], [3, -165], [0, -164]], 1);
        const gape = pose.surprise * 4 + pose.jaw, expression = smile + Math.sin(t * 1.2) * .09;
        if (gape > 1.1 && (expression > 0 || pose.surprise > .2)) {
          oval(c, '#693749', 0, -156, pose.surprise > .3 ? 3.8 : 6.2, .5 + gape);
          if (host) line(c, '#e9daca', [[-3.4, -157.5], [3.4, -157.5]], 1.5);
        } else {
          c.beginPath(); c.moveTo(-6, -157); c.quadraticCurveTo(0, -157 + expression * 7, 7, -159);
          c.strokeStyle = hostess ? '#bc607e' : '#855a66'; c.lineWidth = hostess ? 2.1 : 1.7; c.stroke();
        }
      }
    }
    c.restore();
    for (const [i, side] of [-1, 1].entries()) {
      // Reproject the wrist targets into the moving torso so held props do not drift.
      const [hx, hy] = posedHands[i], cos = Math.cos(pose.bodyTilt), sin = Math.sin(pose.bodyTilt);
      const hand = [cos * (hx - pose.hip) + sin * (hy + 62 - pose.bounce), -sin * (hx - pose.hip) + cos * (hy + 62 - pose.bounce) - 62];
      line(c, cloth, [[side * 23, -136 + loss * 6], [mix(side * 23, hand[0], .55) + side * 10, mix(-136, hand[1], .55) + 12], hand], 9);
      oval(c, skin, ...hand, 6, 5);
      if (!shadow) line(c, '#dcc9ac', [[hand[0] - 4, hand[1] - 2], [hand[0] + 4, hand[1] - 1]], 1);
    }
    c.restore();
    c.restore();
    const cos = Math.cos(pose.bodyTilt), sin = Math.sin(pose.bodyTilt);
    const heart = [x + (pose.hip + cos + sin * 60) * s * facing, y + bob + (-62 + pose.bounce + sin - cos * 60) * s];
    return { left: [x + posedHands[0][0] * s * facing, y + bob + posedHands[0][1] * s], right: [x + posedHands[1][0] * s * facing, y + bob + posedHands[1][1] * s], heart, performance: pose };
  }
  function flame(c, x, y, s, t, bass, colour = '#e8ae73') {
    c.save(); c.translate(x, y); c.scale(s, s);
    const height = 25 + Math.sin(t * 2.8) ** 2 * 26 + bass * 30;
    c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-24, -22, 10, -29, 0, -height);
    c.bezierCurveTo(31, -height * .57, 10, -17, 13, -3); c.quadraticCurveTo(0, 8, -12, 0);
    c.fillStyle = colour; c.fill(); oval(c, '#f8df9d', 0, -8, 5, 12 + bass * 5); c.restore();
  }
  function orchard(c, X, Y, t, phase, bass, mid, treble) {
    const music = { bass, mid, treble };
    const floor = Y * .64, s = Math.min(1.13, X / 165), beat = orchardBeat(phase);
    const { approach, offer, release, lift, lower, loss, price, soulFlight } = beat;
    oval(c, blend('#efe6ba', '#b893a8', loss), X * .59, -Y * .5, 37, 37);
    poly(c, blend('#58736d', '#20233b', loss), [[-X, floor - 26], [0, floor - 73], [X, floor - 22], [X, Y], [-X, Y]]);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * X * .32, sway = Math.sin(t * (.3 + loss * .14) + i) * (7 + bass * 4 + loss * 5);
      const trunk = blend(i % 2 ? '#665e66' : '#79666b', i % 2 ? '#29243f' : '#422741', loss);
      c.beginPath(); c.moveTo(x, floor - 30); c.bezierCurveTo(x - 21, floor - 111, x + 25, -Y * .12, x + sway, -Y * .55);
      c.strokeStyle = trunk; c.lineWidth = 10 + i % 3 * 3; c.stroke();
      for (const side of [-1, 1]) {
        const a = [x, -Y * .15], b = [x + side * (57 - loss * 11) + sway, -Y * .44 + loss * 15];
        c.beginPath(); c.moveTo(...a); c.bezierCurveTo(x + side * 53, -Y * .22, b[0] - side * loss * 25, b[1] - loss * 23, ...b);
        c.strokeStyle = trunk; c.lineWidth = 6; c.stroke();
        for (let j = 0; j < 5; j++) {
          const xx = b[0] + Math.sin(j * 2.3) * 26, yy = b[1] + Math.cos(j * 2.3) * 21;
          oval(c, blend('#91ae86', '#6d3b62', loss), xx, yy, 16 - loss * 4, 5, side * .6 + j + Math.sin(t * .7 + j) * .13);
        }
        apple(c, b[0], b[1] + 24 + Math.sin(t * .65 + i) * 3, .45 + loss * .1, t + i);
      }
    }
    const spread = Math.min(X * .38, 118), guestX = spread + (1 - approach) * 29 * s;
    // Both palms meet before ownership changes. Afterwards the fruit stays in the receiving hand.
    const contact = spread / s;
    const givingHand = [mix(mix(54, contact, offer), 42, release), mix(mix(-109, -111, offer), -96, release)];
    const receivingHand = [mix(mix(50, contact, offer), mix(20, 45, lower), lift), mix(mix(-97, -111, offer), mix(-143, -105, lower), lift)];
    const giver = person(c, -spread, floor, s, t, { music, guise: 'gent', hands: [[-43, -84], givingHand], smile: .65 + loss * .35, eyebrow: loss, soul: .15 + loss * .85 });
    const receiver = person(c, guestX, floor, s, t, { music, precision: lift * (1 - lower), facing: -1, walk: (1 - approach) * .65, hands: [[mix(-37, -4, loss), mix(-84, -121, loss)], receivingHand], smile: mix(.75, -.8, loss), eyebrow: loss, loss, soul: 1 - loss });
    const holdingHand = beat.holder === 'devil' ? giver.right : receiver.right;
    const ax = holdingHand[0], ay = holdingHand[1] - 14 * s;
    apple(c, ax, ay, s * (.88 + treble * .05), t, beat.bitten);
    glow(c, ax, ay, 47, blend('#f2d999', '#d57d9e', loss), .12 + mid * .13);
    const soulStart = receiver.heart, soulEnd = giver.heart;
    const soulPosition = [mix(soulStart[0], soulEnd[0], soulFlight), mix(soulStart[1], soulEnd[1], soulFlight) - Math.sin(soulFlight * Math.PI) * 85 * s];
    if (soulFlight > 0 && phase < 27) {
      const trailFade = 1 - ease((phase - 24) / 3);
      for (let i = 12; i >= 0; i--) {
        const f = clamp(soulFlight - i * .018);
        const x = mix(soulStart[0], soulEnd[0], f), y = mix(soulStart[1], soulEnd[1], f) - Math.sin(f * Math.PI) * 85 * s;
        c.save(); c.globalAlpha = (.18 + (1 - i / 13) * .55) * trailFade;
        oval(c, i % 3 ? '#f4dfad' : '#c6e1d1', x, y, (1.2 + (1 - i / 13) * 2.5) * s, (1.7 + (1 - i / 13) * 3) * s); c.restore();
      }
      glow(c, ...soulPosition, 24 + mid * 8, '#f1e3b2', .35 * trailFade);
    }
    for (let i = 0; i < 22; i++) {
      const age = wrap(t * .09 + i * .173, 1), x = Math.sin(i * 9.3 + age * 2) * X * .84, y = mix(-Y * .27, floor + 8, age);
      c.save(); c.globalAlpha = .15 + loss * .28;
      oval(c, blend('#f0dea5', '#987498', loss), x, y, 1 + loss * 2, 1.2 + loss * 2.5, age * 3); c.restore();
    }
    for (const side of [-1, 1]) chain(c, [side * X * .73, floor - 20], [spread + side * 11, floor - 2], 12, price, '#a48a96');
    priceMirror(c, 0, floor + 59, Math.min(1.1, X / 100), t, 'chain', price);
    return { bitten: beat.bitten, entanglement: price, offer, holder: beat.holder, applePosition: [ax, ay], giverHand: giver.right, receiverHand: receiver.right, soulLoss: loss, soulPosition, performance: giver.performance };
  }
  function kingdoms(c, X, Y, t, phase, bass, mid, treble) {
    const music = { bass, mid, treble };
    const floor = Y * .31, claim = ease((phase - 11) / 17), approach = ease(phase / 9);
    oval(c, '#e7d1a2', X * .59, -Y * .48, 45, 45);
    for (let layer = 0; layer < 4; layer++) {
      const base = Y * (.48 + layer * .19), scale = .38 + layer * .22;
      for (let i = 0; i < 18; i++) {
        const x = -X + i * X / 8.5 + Math.sin(t * .045 + layer) * 12, height = (35 + i * 23 % 88) * scale;
        c.fillStyle = ['#57577288', '#53516d', '#3f455f', '#26374d'][layer]; c.fillRect(x, base - height, X * .07 + 3, height);
        if (i % 5 === 0) poly(c, '#b6a17b', [[x - 3, base - height], [x + X * .035, base - height - 19 * scale], [x + X * .075, base - height]]);
        for (let j = 0; j < 3; j++) oval(c, blend('#edce8c', '#bc7d91', claim), x + 7, base - height + 12 + j * 12, 1 + treble, 1.6);
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = wrap(i * 193 + t * (4 + i % 3), X * 2 + 180) - X - 90;
      c.save(); c.globalAlpha = .13; oval(c, '#e5d4be', x, floor + 40 + i * 27, 110, 9 + i * 2); c.restore();
    }
    poly(c, '#30364b', [[-X, floor + 16], [-X * .33, floor - 14], [X * .37, floor], [X * .51, floor + 31], [X * .23, Y], [-X, Y]]);
    line(c, '#9b8c91', [[-X * .9, floor + 24], [-X * .26, floor], [X * .34, floor + 11]], 2);
    const s = Math.min(1.06, X / 190), throne = X * .28;
    c.fillStyle = '#5d4c64'; c.fillRect(throne - 33 * s, floor - 123 * s, 66 * s, 123 * s);
    poly(c, '#b4a07b', [[throne - 36 * s, floor - 122 * s], [throne, floor - 153 * s], [throne + 36 * s, floor - 122 * s]]);
    c.save(); c.globalAlpha = .22 + claim * .55;
    const shadowScale = s * (1.02 + claim * .8);
    person(c, throne, floor + 7, shadowScale, t * .2, { music, guise: 'shadow', hands: [[-40, -97], [57, -110]] }); c.restore();
    const guestX = -X * .66 + approach * X * .26;
    person(c, guestX, floor + 4, s, t, { music, walk: 1 - approach, smile: .7 - claim * 1.4, loss: claim, soul: 1 - claim, hands: [[mix(-45, -5, claim), mix(-85, -122, claim)], [60 + claim * 12, -110 + claim * 18]] });
    const host = person(c, -X * .02, floor + 9, s, t, { music, guise: 'gent', facing: -1, hands: [[-58, -136], [57, -103]], eyebrow: claim, smile: .9, soul: .2 + claim * .8 });
    apple(c, ...host.right, .9, t);
    crown(c, throne, mix(floor - 156 * s, floor + 7 - shadowScale * 209, claim), .65 * s + claim * .2);
    chain(c, [throne, floor - 6], [guestX, floor + 2], 12, claim, '#968a9d');
    priceMirror(c, -X * .19, floor + 54, Math.min(1, X / 130), t, 'crown', claim);
    glow(c, throne, floor - 65, 88, '#b492b7', .08 + mid * .09 + bass * .03);
    return { shadowClaim: claim, approach, performance: host.performance };
  }
  function ballroom(c, X, Y, t, phase, bass, mid, treble) {
    const music = { bass, mid, treble };
    const floor = Y * .6, surrender = ease((phase - 12) / 16), s = Math.min(1.15, X / 150);
    for (let i = -2; i <= 2; i++) {
      const x = i * X * .44, radius = X * .17;
      c.beginPath(); c.moveTo(x - radius, floor - 23); c.lineTo(x - radius, -Y * .4);
      c.bezierCurveTo(x - radius, -Y * .78, x + radius, -Y * .78, x + radius, -Y * .4); c.lineTo(x + radius, floor - 23);
      c.strokeStyle = '#c5a38177'; c.lineWidth = 3; c.stroke();
      poly(c, '#163d4b55', [[x - radius + 7, floor - 23], [x - radius + 7, -Y * .31], [x + radius - 7, -Y * .31], [x + radius - 7, floor - 23]]);
    }
    c.fillStyle = '#252539'; c.fillRect(-X, floor, X * 2, Y);
    for (let i = -5; i <= 5; i++) line(c, '#d2b39a33', [[i * 30, floor], [i * 170, Y]], 1);
    for (let i = 0; i < 13; i++) flame(c, -X + i * X / 6, floor - 10, .4 + i % 3 * .12, t + i * .7, bass, i % 3 ? '#c9847b' : '#9fbfb2');
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * X * .6 + Math.sin(t * .5 + i) * 13, y = floor - 28;
      if (i === 1) continue;
      c.save(); c.globalAlpha = .45;
      person(c, x, y, .55, t + i, { music, guise: 'hostess', walk: .45, hands: [[-44, -90], [58, -130]], smile: .8 });
      trident(c, x + 29, y - 68, .52, Math.sin(t + i) * .13); c.restore();
    }
    const spin = Math.sin(t * .38), left = -48 * Math.cos(t * .38), right = -left;
    const direction = left < right ? 1 : -1, reach = Math.max(12, Math.abs(right - left) / (2 * s));
    const actors = [
      { x: left, y: floor + 5 + spin * 13, host: true },
      { x: right, y: floor + 5 - spin * 13, host: false },
    ].sort((a, b) => a.y - b.y);
    let hand, guestPose;
    for (const actor of actors) {
      const pose = person(c, actor.x, actor.y, s * (1 + (actor.y - floor - 5) * .002), t + (actor.host ? 0 : 1.1), {
        music,
        guise: actor.host ? 'hostess' : 'guest', facing: actor.host ? direction : -direction,
        walk: actor.host ? .6 : .6 * (1 - surrender * .7), hands: [[-52, -94], [reach, -121]],
        eyebrow: actor.host ? 0 : surrender, smile: actor.host ? .8 : .8 - surrender * 1.55,
        loss: actor.host ? 0 : surrender, soul: actor.host ? .2 + surrender * .8 : 1 - surrender,
      });
      if (actor.host) hand = pose;
      else guestPose = pose;
    }
    c.save(); c.globalAlpha = surrender * .65;
    for (const wrist of [guestPose.left, guestPose.right]) chain(c, [wrist[0] + 10 * surrender, -Y * .68], wrist, 4, 1, '#998ca1');
    c.restore();
    trident(c, hand.left[0], hand.left[1], s * .9, -.16 + Math.sin(t * .5) * .07);
    apple(c, 0, floor - 119 * s, .8, t);
    chain(c, [left, floor - 5], [right, floor - 5], 17 + bass * 3, surrender, '#d8b18e');
    priceMirror(c, 0, floor + 60, Math.min(1.15, X / 110), t, 'chain', surrender);
    for (let i = 0; i < 36; i++) {
      const age = wrap(t * .16 + i * .27, 1);
      const x = Math.sin(i * 13.2 + t * .2) * X * .85, y = floor - age * Y * 1.4;
      oval(c, '#e9c18b', x, y, .6 + treble * 1.2, 1.2 + treble);
    }
    return { ledByDevil: surrender, dance: spin, performance: hand.performance };
  }
  function clock(c, x, y, r, angle, colour = '#d1bd91') {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.strokeStyle = colour; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12;
      line(c, colour, [[x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8], [x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9]], 1);
    }
    line(c, colour, [[x + Math.sin(angle * .12) * r * .45, y - Math.cos(angle * .12) * r * .45], [x, y], [x + Math.sin(angle) * r * .7, y - Math.cos(angle) * r * .7]], 1.5);
  }
  function token(c, x, y, kind, t, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    if (kind === 1) apple(c, 0, 0, .55, t);
    else if (kind === 2) {
      c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-20, -2, -6, -16, 0, -6); c.bezierCurveTo(9, -16, 20, -2, 0, 10); c.fillStyle = '#c97d8f'; c.fill();
    } else if (kind === 3) clock(c, 0, 0, 10, t * 4);
    else {
      oval(c, '#d1b779', 0, 0, 12, 5); line(c, '#f1dd9e', [[-8, -1], [8, -1]], 1);
    }
    c.restore();
  }
  function casino(c, X, Y, t, phase, bass, mid, treble) {
    const music = { bass, mid, treble };
    const floor = Y * .65, table = floor - 64, s = Math.min(.96, X / 180), winnings = ease((phase - 2) / 23), cost = ease((phase - 13) / 18);
    for (let i = -2; i <= 2; i++) {
      line(c, '#b9a17844', [[i * X * .44, -Y * .76], [i * X * .44, table]], 2);
      oval(c, '#bfa779', i * X * .44, -Y * .64, 4, 4);
      const x = i * X * .44;
      poly(c, '#c4aa7822', [[x, -Y * .59], [x + X * .14, -Y * .39], [x, -Y * .19], [x - X * .14, -Y * .39]]);
      for (let j = -2; j <= 2; j++) {
        const px = x + j * 12, py = -Y * .63 + Math.abs(j) * 9;
        line(c, '#c0a47966', [[x, -Y * .74], [px, py]], 1);
        oval(c, '#e8cc97', px, py, 1.4 + treble * .6, 3.5);
      }
    }
    clock(c, X * .58, -Y * .42, 34, t * (.3 + cost * 1.5));
    clock(c, -X * .58, -Y * .42, 34, -t * .3, '#a4b7bc');
    const host = person(c, X * .55, floor, s, t, { music, guise: 'hostess', facing: -1, hands: [[-40, -100], [59, -111]], smile: .9, eyebrow: cost, soul: .2 + cost * .8 });
    person(c, -X * .55, floor, s, t, { music, hands: [[mix(-40, -5, cost), mix(-100, -122, cost)], [60 + cost * 10, -99]], smile: .5 + winnings * .4 - cost * 1.6, coat: '#7e9486', loss: cost, soul: 1 - cost, eyebrow: cost });
    apple(c, host.right[0], host.right[1] - 7, .9, t);
    oval(c, '#121f2e', 0, table + 18, X * .93, 47);
    oval(c, '#396b5b', 0, table, X * .93, 37);
    c.beginPath(); c.ellipse(0, table, X * .93, 37, 0, 0, tau); c.strokeStyle = '#c9aa7b'; c.lineWidth = 3; c.stroke();
    const radius = Math.min(85, X * .33), cy = table - 47;
    c.save(); c.translate(0, cy); c.scale(1, .6); c.rotate(t * .43);
    for (let i = 0; i < 24; i++) {
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, radius, i * tau / 24, (i + 1) * tau / 24); c.closePath(); c.fillStyle = i % 2 ? '#a15968' : '#233947'; c.fill();
    }
    c.beginPath(); c.arc(0, 0, radius, 0, tau); c.strokeStyle = '#c7ae78'; c.lineWidth = 4; c.stroke();
    oval(c, '#b7a779', 0, 0, 17, 17); c.restore();
    oval(c, '#f3e4bf', Math.cos(t * -1.8) * radius * .85, cy + Math.sin(t * -1.8) * radius * .51, 3, 3);
    const count = 3 + Math.floor(winnings * 18);
    for (let i = 0; i < count; i++) token(c, -X * .45 + (i % 5) * 13, table - 7 - Math.floor(i / 5) * 7, 0, t, .7);
    for (let i = 0; i < 9; i++) {
      const f = wrap(t * .06 + i / 9, 1), kind = cost > .75 && i % 3 ? 3 : (Math.floor(t / 4) + i) % 4;
      token(c, mix(-X * .43, X * .4, f), table - 84 - Math.sin(f * Math.PI) * (49 + bass * 9), kind, t + i, .65 + treble * .13);
    }
    for (const side of [-1, 1]) {
      const x = side * X * .78, height = 44 - cost * 29;
      c.fillStyle = '#d9c59d'; c.fillRect(x - 3, table - height, 6, height);
      flame(c, x, table - height, .17, t + side, bass);
    }
    priceMirror(c, X * .31, table + 12, .6, t, 'clock', cost);
    chain(c, [-X * .55, floor + 1], [X * .48, floor + 1], 13, cost, '#9f9c91');
    return { winnings: count, timeTaken: cost, candleHeight: 44 - cost * 29, performance: host.performance };
  }
  function collar(c, X, Y, t, phase, bass, mid, treble) {
    const music = { bass, mid, treble };
    const floor = Y * .66, span = Math.min(145, X * .66), s = Math.min(.9, X / 210);
    const notice = ease((phase - 12) / 5), lift = ease((phase - 17) / 6), escape = ease((phase - 24) / 11);
    const loss = moodAt('collar', phase).loss;
    const exit = X * .89, walker = span + escape * (exit - span);
    c.fillStyle = '#bbbbaa'; c.fillRect(X * .73, -Y * .33, X * .2, Y * .74);
    poly(c, '#e8e1be12', [[X * .73, Y * .4], [X * .93, Y * .4], [X * .93, Y], [-X * .25, Y]]);
    poly(c, '#3a3b50', [[-X, floor], [X, floor], [X, Y], [-X, Y]]);
    const pedestal = Math.min(67, X * .28);
    poly(c, '#665c69', [[-pedestal, floor - 65], [pedestal, floor - 65], [pedestal + 13, floor + 12], [-pedestal - 13, floor + 12]]);
    line(c, '#a89783', [[-pedestal - 6, floor - 66], [pedestal + 6, floor - 66]], 4);
    const idol = person(c, 0, floor - 65, Math.min(1.23, X / 155), t * .3, { music, guise: 'goat', hands: [[-54, -94], [54, -94]] });
    trident(c, idol.right[0], idol.right[1], Math.min(1, X / 180), .09);
    glow(c, 0, floor - 265 * Math.min(1.23, X / 155), 58, '#c697b0', .12 + mid * .08);
    person(c, -span, floor + 3, s, t, { music, smile: .65 - loss * 1.25, loss, soul: 1 - loss, hands: [[mix(-40, -8, loss), mix(-95, -121, loss)], [44, -120]], eyebrow: loss });
    const carry = ease((phase - 25) / 5), handHeight = -125 - lift * 86 + carry * 98;
    person(c, walker, floor + 3, s, t, { music, facing: phase > 23 ? 1 : -1, walk: escape > 0 && escape < 1 ? .7 : 0, eyebrow: notice * (1 - escape), smile: .65 - loss * 1.2 + escape * .95, loss, recovery: escape, soul: 1 - loss + escape * .75, hands: [[-23, mix(-86, handHeight, lift)], [23, mix(-114, handHeight, lift)]] });
    const collarY = floor + 3 - 146 * s;
    chain(c, [-pedestal * .7, floor - 53], [-span, collarY], 42, 1);
    chain(c, [pedestal * .7, floor - 53], [mix(span, span * .65, lift), mix(collarY, floor - 2, lift)], 35 + lift * 14, 1);
    for (const [x, y] of [[-span, collarY], [walker, collarY - lift * 66 * s + carry * 98 * s]]) {
      c.beginPath(); c.ellipse(x, y, 21 * s, 8 * s, 0, 0, tau); c.strokeStyle = '#d3c5a7'; c.lineWidth = 2; c.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5 + t * .3, x = -span + Math.cos(a) * 34, y = floor - 105 + Math.sin(a) * 23;
      token(c, x, y, i % 4, t + i, .5);
    }
    apple(c, idol.left[0], idol.left[1] - 9, .9, t);
    priceMirror(c, 0, floor + 58, Math.min(.8, X / 130), t, 'chain', 1 - escape * .8);
    if (escape > 0) glow(c, walker, floor - 90 * s, 31, '#eee3ba', escape * .15);
    return { notice, collarLift: lift, escaped: escape, chainEnd: [mix(span, span * .65, lift), mix(collarY, floor - 2, lift)], performance: idol.performance };
  }
  function serpentShot(t, form) {
    const start = { orchard: 27, kingdoms: 29, ballroom: 28, casino: 29, collar: 3.5 }[form] ?? 27;
    const age = wrap(t, 40) - start;
    const close = ease((age - .8) / 1.6) * (1 - ease((age - 6) / 1.7));
    const front = ease((age + .4) / 1.1) * (1 - ease((age - 7.2) / .8));
    const macro = ease((age - 3.2) / 1.3) * (1 - ease((age - 5.4) / 1));
    return { age, close, front, macro };
  }
  function serpentRoute(t, form, X, Y) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)), a = t * .14 + id * .9;
    if (form === 'kingdoms') return [X * (-.2 + Math.sin(a) * .5), Y * .31 + 33 + Math.sin(a * 2) * 10];
    if (form === 'casino') return [Math.sin(a) * X * .75, Y * .65 - 63 + Math.sin(a * 2) * 14];
    return [Math.sin(a) * X * .76, Y * (form === 'ballroom' ? .6 : form === 'collar' ? .66 : .64) + 31 + Math.sin(a * 2 + .6) * 14];
  }
  function serpentFace(c, x, y, size, angle, front, t, shot, treble, bass) {
    c.save(); c.translate(x, y); c.scale(size, size); c.rotate(angle * (1 - front));
    const profile = [[-20, -7], [-4, -13], [18, -8], [26, 0], [17, 9], [-7, 10], [-20, 4]];
    const facing = [[-26, -15], [-15, -27], [15, -27], [26, -15], [23, 9], [0, 24], [-23, 9]];
    const outline = profile.map((p, i) => [mix(p[0], facing[i][0], front), mix(p[1], facing[i][1], front)]);
    const skin = c.createLinearGradient(-27, -24, 25, 25);
    skin.addColorStop(0, '#b5c59b'); skin.addColorStop(.35, '#628e7b'); skin.addColorStop(.75, '#345a5c'); skin.addColorStop(1, '#bdad76');
    poly(c, skin, outline);
    c.save(); c.clip();
    for (let row = 0; row < 10; row++) for (let col = 0; col < 9; col++) {
      const xx = -28 + col * 7 + row % 2 * 3.5, yy = -29 + row * 6;
      c.beginPath(); c.moveTo(xx - 3, yy); c.quadraticCurveTo(xx, yy + 7, xx + 3, yy);
      c.strokeStyle = (row + col) % 3 ? '#e4d6a933' : '#193f4c66'; c.lineWidth = .45; c.stroke();
    }
    c.restore();
    c.beginPath(); c.moveTo(...outline[0]); outline.slice(1).forEach(p => c.lineTo(...p)); c.closePath();
    c.strokeStyle = '#213e4d'; c.lineWidth = .65; c.stroke();
    const eyes = [[mix(10, -13, front), mix(-4, -8, front), 1], [13, -8, front]];
    for (const [xx, yy, visible] of eyes) {
      if (visible <= 0) continue;
      c.save(); c.globalAlpha *= visible;
      const rx = mix(4.2, 6.3, front), ry = mix(3, 4.6, front);
      const iris = c.createRadialGradient(xx, yy, .2, xx, yy, rx);
      iris.addColorStop(0, '#ecedbd'); iris.addColorStop(.45, '#ddc66c'); iris.addColorStop(.78, '#ab852f'); iris.addColorStop(1, '#294f51');
      oval(c, '#183c46', xx, yy, rx + .8, ry + .8);
      oval(c, iris, xx, yy, rx, ry);
      c.save(); c.beginPath(); c.ellipse(xx, yy, rx, ry, 0, 0, tau); c.clip();
      for (let i = 0; i < 32; i++) {
        const a = i * tau / 32;
        line(c, i % 3 ? '#715e2b88' : '#f8e2a5aa', [[xx + Math.cos(a) * 2, yy + Math.sin(a) * 1.5], [xx + Math.cos(a) * rx, yy + Math.sin(a) * ry]], .18 + i % 2 * .09);
      }
      c.restore();
      oval(c, '#061b26', xx + (1 - front) * 1.2, yy, .45 + (1 - treble) * .55, ry * .95);
      oval(c, '#fff8d9cc', xx - 1.8, yy - 1.6, 1.4, .55, -.5);
      oval(c, '#e4f9efa0', xx + 1.8, yy + 1.5, .7, .3);
      line(c, '#284949', [[xx - rx, yy - .4], [xx - rx * .55, yy - ry], [xx + rx * .5, yy - ry * .88]], .7);
      c.restore();
    }
    for (const side of [-1, 1]) oval(c, '#244a50', mix(20, side * 6, front), mix(side * 2.5, 6, front), .65, .42);
    line(c, '#233d47', [[mix(10, -16, front), mix(6, 10, front)], [mix(22, 0, front), mix(3, 14, front)], [mix(23, 16, front), mix(1, 10, front)]], .7);
    const flickClock = shot.front > .2 ? shot.age : t;
    const gate = wrap(flickClock, 1.7) < .82;
    const tongue = gate ? Math.abs(Math.sin(flickClock * 11)) * (14 + treble * 5 + bass * 2) : 0;
    if (tongue > .5) {
      const base = [mix(25, 0, front), mix(1, 20, front)], dir = [1 - front, front];
      const n = Math.hypot(...dir), vx = dir[0] / n, vy = dir[1] / n;
      const tip = [base[0] + vx * tongue, base[1] + vy * tongue];
      line(c, '#d88ca1', [base, tip], .8);
      for (const side of [-1, 1]) line(c, '#d88ca1', [tip, [tip[0] + vx * 4 - vy * side * 2.3, tip[1] + vy * 4 + vx * side * 2.3]], .65);
    }
    c.restore();
    return tongue;
  }
  function serpent(c, X, Y, t, form, bass, mid, treble) {
    const shot = serpentShot(t, form), head = serpentRoute(t, form, X, Y), ahead = serpentRoute(t + .03, form, X, Y);
    const angle = Math.atan2(ahead[1] - head[1], ahead[0] - head[0]);
    const size = .68, faceScale = Math.min(X / 32, Y / 37), eyeScale = Math.min(X / 6.5, Y / 6.5);
    const zoom = mix(1, faceScale / size, shot.close) * mix(1, eyeScale / faceScale, shot.macro);
    const eye = (Math.floor(t / 40) + forms.findIndex(([key]) => key === form)) % 2 ? 13 : -13;
    const cx = head[0] * (1 - shot.close) - eye * size * zoom * shot.macro;
    const cy = head[1] * (1 - shot.close) + 8 * size * zoom * shot.macro;
    c.save(); c.fillStyle = `rgba(7,13,24,${shot.close * .72})`; c.fillRect(-X, -Y, X * 2, Y * 2);
    c.translate(cx - head[0] * zoom, cy - head[1] * zoom); c.scale(zoom, zoom);
    const points = Array.from({ length: 65 }, (_, i) => {
      const u = 1 - i / 64, p = serpentRoute(t - u * 4, form, X, Y);
      return [p[0], p[1] + Math.sin(u * 15 - t * 2.1) * u * (5 + mid * 4), u];
    });
    for (let i = 1; i < points.length; i++) {
      const [x, y, u] = points[i], width = 1 + (1 - u) * 10;
      line(c, '#173b48', [points[i - 1].slice(0, 2), [x, y]], width + 2);
      line(c, i % 4 ? '#72927c' : '#9ca782', [points[i - 1].slice(0, 2), [x, y]], width);
      if (i % 2 === 0) {
        line(c, '#dacb9877', [[x - width * .28, y - width * .2], [x, y + width * .25], [x + width * .28, y - width * .2]], .6);
      }
    }
    const tongue = serpentFace(c, ...head, size, angle, shot.front, t, shot, treble, bass);
    c.restore();
    return { ...shot, head, zoom, tongue, eye: shot.macro > .5 ? eye : null };
  }
  function draw(c, w, h, time, { form = 'orchard', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)), t = Math.max(0, time / 1000), phase = t % 40;
    const s = Math.max(w / 1200, h / 800), X = w / (2 * s), Y = h / (2 * s), p = palettes[id];
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    const mood = moodAt(forms[id][0], phase), darkness = mood.loss * (1 - mood.recovery * .35);
    const sky = c.createLinearGradient(0, -Y, 0, Y);
    sky.addColorStop(0, blend(innocentPalettes[id][0], p[0], darkness));
    sky.addColorStop(1, blend(innocentPalettes[id][1], p[1], darkness));
    c.fillStyle = sky; c.fillRect(-X, -Y, X * 2, Y * 2);
    for (let i = 0; i < 56; i++) {
      const x = Math.sin(i * 67.3) * X, y = Math.cos(i * 41.7) * Y;
      c.save(); c.globalAlpha = .08 + Math.sin(t * .35 + i) ** 2 * .16;
      oval(c, p[2], x, y, .6 + clamp(treble) * .6, .6 + clamp(treble) * .6); c.restore();
    }
    const state = [orchard, kingdoms, ballroom, casino, collar][id](c, X, Y, t, phase, clamp(bass), clamp(mid), clamp(treble));
    const snake = serpent(c, X, Y, t, forms[id][0], clamp(bass), clamp(mid), clamp(treble));
    const shade = c.createRadialGradient(0, 0, Y * .2, 0, 0, Math.max(X, Y) * 1.3); shade.addColorStop(0, '#080d2000'); shade.addColorStop(1, '#080d20ad');
    c.fillStyle = shade; c.fillRect(-X, -Y, X * 2, Y * 2);
    c.globalAlpha = 1 - snake.close;
    c.strokeStyle = p[2] + '48'; c.lineWidth = 1; c.strokeRect(-X + 12, -Y + 12, X * 2 - 24, Y * 2 - 24);
    c.fillStyle = p[2]; c.textAlign = 'center'; c.font = `bold ${Math.min(22, X * .095)}px Georgia`;
    if (showTitle) c.fillText('XV  /  THE DEVIL', 0, -Y * .81);
    c.restore(); return { scene: forms[id][0], phase, innocence: 1 - mood.loss, recovery: mood.recovery, serpent: snake, ...state };
  }
  return { forms, recipes, draw, orchardBeat, moodAt, performerAt, serpentShot };
})();
