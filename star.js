window.TheStar = (() => {
  const forms = [['shore', 'A Cup of Starlight'], ['well', 'The Wells of Dawn'], ['cosmos', 'The Sea Above']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .4, smiles: 1, insanity: .6 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, f) => a + (b - a) * f;
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const palettes = {
    shore: { sky: '#07182f', horizon: '#677d9d', water: '#123d58', land: '#263e49', light: '#c8f0f1', gold: '#e8d4ac', dress: '#a7c4d8', hair: '#d3c9b4', ink: '#132c3b', bloom: '#e7bfdd' },
    well: { sky: '#38223e', horizon: '#d08a6e', water: '#46747d', land: '#8f625b', light: '#ffe1a0', gold: '#f6bd7f', dress: '#e5bd9f', hair: '#c49a5b', ink: '#493b4d', bloom: '#f1aca7' },
    cosmos: { sky: '#100c30', horizon: '#50447f', water: '#25235c', land: '#463d68', light: '#ddc6ff', gold: '#89e5e3', dress: '#b0a2e0', hair: '#e9d4ef', ink: '#201d45', bloom: '#d1a8f4' },
  };
  function oval(c, color, x, y, rx, ry, tilt = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, tilt, 0, tau); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, alpha = .2) {
    c.save(); c.globalAlpha *= alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function star(c, x, y, r, color, angle = 0, inner = .25) {
    const points = Array.from({ length: 16 }, (_, i) => { const a = angle + i * tau / 16 - Math.PI / 2, size = i % 2 ? r * inner : r * (i % 4 ? .72 : 1); return [x + Math.cos(a) * size, y + Math.sin(a) * size]; });
    poly(c, color, points);
  }
  function ripple(c, x, y, age, color, size = 1) {
    for (let i = 0; i < 4; i++) {
      const f = (age * .18 + i / 4) % 1, r = (12 + f * 85) * size;
      c.save(); c.globalAlpha *= (1 - f) * .44; c.beginPath(); c.ellipse(x, y, r, r * .21, 0, 0, tau); c.strokeStyle = color; c.lineWidth = .7 + (1 - f) * .5; c.stroke(); c.restore();
    }
  }
  function expressionAt(t) {
    const phase = t % 22;
    const pulse = (a, b) => ease((phase - a) / .5) * (1 - ease((phase - b) / .5));
    const smile = pulse(6, 10) + pulse(18, 21) * .8, pout = pulse(10, 13), away = pulse(13, 18);
    const peek = away * ease(((phase - 13) % 2.4 - 1.35) / .3) * (1 - ease(((phase - 13) % 2.4 - 1.9) / .4));
    const contact = pulse(3, 13) + peek + pulse(18, 21);
    return { phase, name: phase < 3 ? 'noticing' : phase < 6 ? 'eye contact' : phase < 10 ? 'smile' : phase < 13 ? 'pout' : phase < 18 ? 'pretending not to look' : 'suppressed grin', smile, pout, away, peek, contact, gaze: away * (1 - peek) * 2.8 - (1 - Math.min(1, contact)) * .7, wink: phase > 19.1 && phase < 19.5, openness: 1 - pout * .25 - away * .25 };
  }
  function personalityAt(t, who) {
    if (who === 'beaver') {
      const phase = t % 18, outward = ease((phase - 3) / 4), home = ease((phase - 11) / 4);
      return { phase, action: phase < 3 ? 'inspect dam' : phase < 7 ? 'fetch' : phase < 11 ? 'gnaw' : phase < 15.2 ? 'carry home' : phase < 16.3 ? 'place branch' : 'tail slap', travel: (outward - home) * 68, carrying: phase >= 7 && phase < 15.2, chew: phase >= 7 && phase < 11 ? .5 + .5 * Math.sin(t * 12) : 0, slap: ease((phase - 16.3) / .25) * (1 - ease((phase - 17.1) / .6)), delivered: Math.min(6, Math.floor(t / 18) + (phase >= 15.2 ? 1 : 0)), facing: phase > 3 && phase < 7 ? 1 : -1 };
    }
    if (who === 'deer' || who === 'ibex') {
      const phase = t % 24, graze = ease((phase - 7) / 3) * (1 - ease((phase - 15) / 3));
      return { phase, action: graze > .5 ? who === 'ibex' ? 'test footing' : 'browse' : phase < 7 ? 'listen and watch' : 'check the sky', graze: who === 'ibex' ? graze * .3 : graze, hoof: who === 'ibex' ? Math.sin(ease((phase - 9) / 3) * Math.PI) * 10 : 0, ear: Math.sin(t * 5) * (phase < 7 ? .18 : .04) };
    }
    if (who === 'fox' || who === 'fennec') {
      const phase = t % 19, sniff = ease((phase - 4) / 2) * (1 - ease((phase - 9) / 2)), scratch = ease((phase - 10) / .5) * (1 - ease((phase - 12) / .5)), doze = ease((phase - 13) / 2) * (1 - ease((phase - 17) / 2));
      return { phase, action: scratch > .5 ? 'scratch' : doze > .5 ? 'curl up' : sniff > .5 ? 'sniff the flowers' : 'watch', sniff, scratch, doze };
    }
    if (who === 'heron') {
      const phase = t % 26, dip = ease((phase - 14) / .35) * (1 - ease((phase - 15) / .6));
      return { phase, action: phase < 7 ? 'watch the star' : phase < 14 ? 'stalk a fish' : phase < 16 ? 'strike' : phase < 19.5 ? 'catch and swallow' : 'look innocent', dip, caught: phase > 15.7 && phase < 19.5, fish: 1 - ease((phase - 18.3) / 1.2), step: Math.sin(ease((phase - 8) / 2) * Math.PI) * 14 };
    }
    if (who === 'owl') {
      const phase = t % 20, hover = ease((phase - 5) / 1) * (1 - ease((phase - 8) / 1));
      return { phase, action: hover > .5 ? 'inspect the pool' : phase < 13 ? 'patrol and swivel' : 'glide', hover, swivel: Math.sin(t * .6) * .5, closed: phase > 13 && phase < 13.2 };
    }
    if (who === 'manta') {
      const phase = t % 27, bank = ease((phase - 8) / 3) * (1 - ease((phase - 15) / 4));
      return { phase, action: bank > .5 ? 'playful bank' : 'follow the current', bank };
    }
    if (who === 'fish') {
      const phase = t % 12, investigate = ease((phase - 1) / 1) * (1 - ease((phase - 4) / 1)), dart = ease((phase - 7) / .2) * (1 - ease((phase - 7.8) / .4));
      return { phase, action: dart > .5 ? 'dart away' : investigate > .5 ? 'investigate the falling water' : 'cruise', investigate, dart };
    }
    const phase = t % 22;
    return { phase, action: who === 'whale' ? phase > 12 && phase < 15 ? 'breathe' : 'listen and drift' : who === 'seal' ? phase > 5 && phase < 9 ? 'yawn' : 'surface and watch' : 'follow the current', breathe: ease((phase - 12) / .4) * (1 - ease((phase - 14) / 1)), yawn: ease((phase - 5) / .5) * (1 - ease((phase - 8) / 1)) };
  }
  function stateAt(time, form = 'shore', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000), phase = t % 36;
    bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const meteors = [3.5, 14.5, 27].map((start, i) => ({ progress: (phase - start) / (form === 'cosmos' ? 2.1 : 1.7), seed: i })).filter(m => m.progress >= 0 && m.progress < 1);
    const breath = Math.sin(t * .8) * (1.2 + bass * 2);
    const pour = .5 + .5 * Math.sin(t * .46), blink = t % 5.3 < .15;
    const tilt = Math.sin(t * .37) * .045;
    const hands = [[-70 - Math.sin(t * .46) * 6, -85 + breath - pour * 10], [78 + Math.sin(t * .46) * 5, -82 + breath - (1 - pour) * 11]];
    const angles = [-.56 - pour * .17, .56 + (1 - pour) * .17];
    const mouths = hands.map(([x, y], i) => {
      const sx = i ? 19 : -19, sy = -14, a = angles[i];
      return [x + Math.cos(a) * sx - Math.sin(a) * sy, y + Math.sin(a) * sx + Math.cos(a) * sy];
    });
    return { t, phase, meteors, breath, pour, blink, tilt, hands, mouths, angles, expression: expressionAt(t), rayLength: 136 + bass * 56 + treble * 23, twinkle: .44 + Math.sin(t * 1.27) ** 8 * .32 + treble * .24, rayAngle: t * (form === 'cosmos' ? .025 : .008), bass, mid, treble };
  }
  function heavens(c, X, Y, form, p, state, source) {
    const { t, bass, mid, treble } = state;
    const sky = c.createLinearGradient(0, -Y, 0, Y); sky.addColorStop(0, p.sky); sky.addColorStop(.65, p.horizon); sky.addColorStop(1, p.water); c.fillStyle = sky; c.fillRect(-X, -Y, X * 2, Y * 2);
    if (form === 'cosmos') {
      for (let j = 0; j < 5; j++) {
        const points = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [-X + u * X * 2, -Y * (.2 + j * .11) + Math.sin(u * 6 + t * .07 + j) * (30 + mid * 12)]; });
        line(c, ['#9c7bc41c', '#81d4d51c'][j % 2], points, 35 + j * 3);
      }
      c.beginPath(); c.ellipse(-X * .65, -Y * .38, 73, 16, -.45, 0, tau); c.strokeStyle = '#e9c0dc66'; c.lineWidth = 2; c.stroke(); oval(c, '#d7bbd999', -X * .65, -Y * .38, 27, 27);
    }
    for (let i = 0; i < 95; i++) {
      const x = (hash(i) * 2 - 1) * X, y = -Y + hash(i + 200) * Y * 1.17;
      const shimmer = .22 + Math.sin(t * (.4 + hash(i + 11) * .8) + i) ** 8 * (.45 + treble * .25), r = .45 + hash(i + 80) * 1.4;
      c.save(); c.globalAlpha = shimmer; oval(c, p.light, x, y, r, r);
      if (i % 7 === 0) { line(c, p.light, [[x - r * 3, y], [x + r * 3, y]], .65); line(c, p.light, [[x, y - r * 3], [x, y + r * 3]], .65); }
      c.restore();
    }
    const [sx, sy] = source;
    glow(c, sx, sy, 160 + bass * 30, p.light, .3);
    for (let i = 0; i < 16; i++) {
      const a = state.rayAngle + i * tau / 16, r = state.rayLength * (i % 2 ? .7 : 1);
      const outer = [sx + Math.cos(a) * r, sy + Math.sin(a) * r];
      c.save(); c.globalAlpha = .07 + state.twinkle * (i % 2 ? .035 : .09);
      poly(c, i % 3 ? p.light : p.gold, [[sx, sy], [sx + Math.cos(a - .025) * r, sy + Math.sin(a - .025) * r], [outer[0], outer[1]], [sx + Math.cos(a + .025) * r, sy + Math.sin(a + .025) * r]]);
      c.restore(); line(c, p.light + '52', [[sx + Math.cos(a) * 36, sy + Math.sin(a) * 36], outer], .6);
    }
    star(c, sx, sy, 28 + bass * 3 + treble * 2, p.light, Math.sin(t * .08) * .05);
    star(c, sx, sy, 17 + treble * 2, '#fff7df', 0, .35); oval(c, '#ffffff', sx, sy, 4, 4);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + i * Math.PI / 6, x = sx + Math.cos(a) * Math.min(X * .66, 228), y = sy + Math.sin(a) * Math.min(Y * .28, 100) + 24;
      const r = 5 + Math.sin(t * .7 + i) ** 6 * 4 + treble * 2;
      glow(c, x, y, r * 4, p.gold, .15); star(c, x, y, r, p.gold, t * .012);
    }
    for (const meteor of state.meteors) {
      const f = meteor.progress, startX = -X * (.92 - meteor.seed * .13), startY = -Y * (.87 - meteor.seed * .09), endX = X * .8, endY = -Y * .08;
      const x = mix(startX, endX, f), y = mix(startY, endY, f);
      c.save(); c.globalAlpha = Math.sin(f * Math.PI);
      for (let i = 14; i >= 0; i--) {
        const u = Math.max(0, f - i * .012); c.globalAlpha = Math.sin(f * Math.PI) * (1 - i / 15) * .9;
        oval(c, p.light, mix(startX, endX, u), mix(startY, endY, u), 1.5 + (1 - i / 15) * 1.2, .7 + (1 - i / 15));
      }
      star(c, x, y, 4 + treble * 3, '#fff4d8', .2); c.restore();
    }
  }
  function water(c, X, Y, form, p, state, source) {
    const horizon = form === 'cosmos' ? Y * .08 : Y * .25;
    if (form === 'well') {
      poly(c, '#a0746999', [[-X, Y * .28], [-X * .55, -Y * .03], [X * .1, Y * .24], [X * .6, Y * .04], [X, Y * .28], [X, Y], [-X, Y]]);
      poly(c, p.land, [[-X, Y * .48], [-X * .25, Y * .1], [X * .4, Y * .42], [X, Y * .2], [X, Y], [-X, Y]]);
      for (let i = 0; i < 12; i++) {
        const yy = Y * (.6 + i * .04); line(c, '#edbd8a30', [[-X, yy], [-X * .5, yy - 12], [X * .15, yy + 9]], .7);
      }
      oval(c, '#213f51', X * .43, Y * .68, X * .52, Y * .20);
      oval(c, p.water, X * .43, Y * .66, X * .49, Y * .17);
    } else {
      const sea = c.createLinearGradient(0, horizon, 0, Y); sea.addColorStop(0, p.water); sea.addColorStop(1, form === 'cosmos' ? '#121333' : '#0b283e');
      c.fillStyle = sea; c.fillRect(-X, horizon, X * 2, Y - horizon);
      for (let i = 0; i < 48; i++) {
        const f = i / 48, yy = mix(horizon, Y, f * f), width = (8 + f * 95) * (.6 + Math.sin(state.t * .5 + i) ** 2 * .4);
        const xx = source[0] + Math.sin(i * 9 + state.t * .35) * (10 + f * X * .27);
        line(c, i % 3 ? p.light + '46' : p.gold + '65', [[xx - width / 2, yy], [xx + width / 2, yy + Math.sin(state.t + i) * (1 + state.bass * 2)]], .6 + f);
      }
      if (form === 'shore') poly(c, p.land, [[-X, Y * .17], [-X * .8, Y * .3], [-X * .5, Y * .34], [-X * .28, Y * .52], [X * .09, Y * .75], [X * .23, Y], [-X, Y]]);
      else {
        poly(c, '#4b4771', [[-X * .62, Y * .42], [-X * .05, Y * .38], [X * .03, Y * .53], [-X * .2, Y * .7], [-X * .56, Y * .65]]);
        for (let j = 0; j < 6; j++) line(c, p.gold + '40', [[-X * .52, Y * .49 + j * 5], [-X * .25, Y * .5 + j * 5], [-X * .05, Y * .47 + j * 5]], .6);
      }
    }
    return horizon;
  }
  function vessel(c, x, y, angle, side, p) {
    c.save(); c.translate(x, y); c.rotate(angle);
    oval(c, '#233a50', 0, 1, 14, 17); oval(c, p.gold, 0, 0, 12, 16);
    line(c, '#fff3cb8c', [[-5, -8], [-8, -1], [-6, 9]], 1);
    c.beginPath(); c.ellipse(-side * 15, 1, 7, 10, 0, 0, tau); c.strokeStyle = p.gold; c.lineWidth = 3; c.stroke();
    poly(c, p.gold, [[side * 6, -13], [side * 19, -14], [side * 12, -5]]); c.restore();
  }
  function woman(c, x, y, p, state, size) {
    c.save(); c.translate(x, y); c.scale(size, size);
    const { t, breath, hands, mouths, angles } = state, bob = breath;
    oval(c, '#06172c55', 6, 6, 74, 10);
    // The planted knee and the foot in the water stay grounded during breathing.
    poly(c, p.dress, [[-20, -76 + bob], [24, -80 + bob], [44, -15], [71, -3], [46, 7], [10, -15], [-11, 5], [-51, 5], [-43, -19]]);
    line(c, '#d9bca5', [[26, -26], [44, -4], [72, 0]], 6);
    c.beginPath(); c.moveTo(-21, -157 + bob); c.bezierCurveTo(-31, -127, -14, -95, -31, -72); c.quadraticCurveTo(0, -52, 36, -79); c.bezierCurveTo(20, -108, 32, -136, 13, -159 + bob); c.closePath(); c.fillStyle = p.dress; c.fill();
    for (let i = 0; i < 7; i++) line(c, p.light + '55', [[-17 + i * 5, -146 + bob], [-18 + i * 7 + Math.sin(t * .7 + i) * 3, -111], [-23 + i * 8, -78], [-34 + i * 12, -17]], .65);
    line(c, '#e3c5aa', [[-5, -160 + bob], [-5, -177 + bob]], 9);
    const expression = state.expression;
    c.save(); c.translate(-5, -190 + bob); c.rotate(state.tilt - .07 + expression.away * .19 - expression.smile * .05); c.scale(1.13, 1.13);
    oval(c, p.hair, 0, 9, 23, 33);
    c.beginPath(); c.moveTo(-17, -4); c.bezierCurveTo(-31, 20, -20 + Math.sin(t * .6) * 6, 48, -43 + Math.sin(t * .6) * 10, 61); c.bezierCurveTo(-7, 56, 33, 33, 23, -3); c.closePath(); c.fillStyle = p.hair; c.fill();
    oval(c, '#e6c8ad', 0, 0, 17, 23);
    poly(c, p.hair, [[-18, -5], [-20, -19], [-7, -28], [12, -23], [22, -7], [10, -14], [0, -20], [-13, -9]]);
    for (let i = 0; i < 6; i++) line(c, p.light + '68', [[-18 + i * 6, -14], [-21 + i * 8, 17], [-30 + i * 9 + Math.sin(t * .6) * 6, 43]], .55);
    for (const side of [-1, 1]) {
      const ex = side * 7, ey = -1;
      const closed = state.blink || expression.wink && side === 1;
      if (!closed) { oval(c, '#fff3de', ex, ey, 3.8, 2.2 * expression.openness); oval(c, '#405d72', ex + expression.gaze, ey - .2, 1.5, 1.6 * expression.openness); oval(c, '#fff7e4', ex + expression.gaze - .4, ey - .9, .4, .4); }
      line(c, '#5a4352', [[ex - 4, ey - .5], [ex, ey - (closed ? 0 : 2.3 * expression.openness)], [ex + 4, ey - .5]], .8);
      line(c, '#9d7968', [[ex - 4, ey - 7 - expression.pout * (side > 0 ? 1.5 : -1)], [ex + 3, ey - 7.5]], .8);
      for (let i = 0; i < 2; i++) line(c, '#5a4352', [[ex + 2 + i * 2, ey - 1], [ex + 3 + i * 2, ey - 3]], .6);
    }
    line(c, '#be8e83', [[1 + expression.away * 2, 1], [3 + expression.away * 2, 7], [-1 + expression.away * 2, 8]], .8);
    c.save(); c.globalAlpha = .13 + expression.smile * .24; oval(c, '#dd8d99', -11, 9, 4, 2.5); oval(c, '#dd8d99', 11, 9, 4, 2.5); c.restore();
    c.save(); c.globalAlpha = 1 - expression.pout;
    c.beginPath(); c.moveTo(-5, 13); c.quadraticCurveTo(0, 15 + expression.smile * 5, 6, 12 - expression.smile); c.strokeStyle = '#a76379'; c.lineWidth = 1.2; c.stroke(); c.restore();
    if (expression.pout > 0) { c.save(); c.globalAlpha = expression.pout; oval(c, '#b76883', 1, 14, 3.5, 3); oval(c, '#e3a5af', .6, 12.6, 1.9, .8); line(c, '#7f4763', [[-1, 14], [3, 14]], .6); c.restore(); }
    c.restore();
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1, hand = hands[i], shoulder = [side * 17, -146 + bob];
      line(c, '#e3c4a9', [shoulder, [side * 41, -116 + bob], hand], 7);
      oval(c, '#e3c4a9', hand[0], hand[1], 5, 4);
      vessel(c, hand[0] + side * 7, hand[1], angles[i], side, p);
      const origin = [mouths[i][0] + side * 7, mouths[i][1]], target = [i ? 150 : -108, i ? 21 : 10];
      for (let j = 0; j < 28; j++) {
        const u = (j / 28 + t * (.48 + state.mid * .12)) % 1;
        const xx = mix(origin[0], target[0], u), yy = mix(origin[1], target[1], u * u);
        const r = 1 + state.treble * .6; oval(c, i ? p.light + 'cf' : p.gold + 'bc', xx, yy, r, 1.9);
      }
      ripple(c, ...target, t, i ? p.light : p.gold, i ? .78 : .35);
    }
    c.restore();
    return { hands: hands.map(([xx, yy]) => [x + xx * size, y + yy * size]), mouths: mouths.map(([xx, yy], i) => [x + (xx + (i ? 7 : -7)) * size, y + yy * size]), wet: [x + 150 * size, y + 21 * size], earth: [x - 108 * size, y + 10 * size] };
  }
  function eyes(c, x, y, r, p, closed = false) {
    oval(c, p.gold, x, y, r, closed ? .4 : r); if (!closed) { oval(c, p.ink, x + .4, y, r * .5, r * .7); oval(c, '#fff7da', x + .3, y - .5, r * .18, r * .18); }
  }
  function deer(c, x, y, size, t, p, ibex, look) {
    c.save(); c.translate(x, y); c.scale(size, size);
    const mood = personalityAt(t, ibex ? 'ibex' : 'deer'), hx = mix(37, 47, mood.graze), hy = mix(-42, 25, mood.graze);
    for (const dx of [-21, -10, 17, 25]) line(c, p.ink, [[dx, 8], [dx + Math.sin(t * .4 + dx) * 1.5, 48 - (dx === 25 ? mood.hoof : 0)]], 4);
    oval(c, p.ink, 0, 0, 35, 18); line(c, p.ink, [[25, -3], [hx - 3, hy + 5]], 14);
    c.save(); c.translate(hx, hy); c.rotate(mix(look, .65, mood.graze));
    oval(c, p.ink, 4, -2, 16, 10); oval(c, p.ink, 17, 2, 9, 6);
    oval(c, p.ink, -3, -14, 4, 11, -.4 + mood.ear); oval(c, p.ink, 8, -13, 4, 10, .4 - mood.ear * .5);
    if (ibex) {
      for (const sign of [-1, 1]) { c.beginPath(); c.moveTo(sign * 5, -13); c.bezierCurveTo(sign * 23, -57, sign * 8, -64, sign * 2, -30); c.strokeStyle = p.gold; c.lineWidth = 3; c.stroke(); }
    } else for (const sign of [-1, 1]) {
      line(c, p.gold + 'aa', [[sign * 5, -14], [sign * 15, -35], [sign * 12, -49]], 1.7);
      line(c, p.gold + 'aa', [[sign * 12, -31], [sign * 26, -39], [sign * 23, -47]], 1.4);
    }
    eyes(c, 11, -4, 1.9, p, t % 6 < .18);
    if (mood.graze > .5) line(c, p.gold + '88', [[17, 6], [22, 6 + Math.sin(t * 9) * 1.5]], .7);
    c.restore();
    line(c, p.ink, [[-30, -2], [-43, -10 + Math.sin(t) * 2]], 5);
    if (!ibex) for (let i = 0; i < 4; i++) line(c, '#87b5a7aa', [[56 + i * 4, 48], [54 + i * 4, 36 - Math.sin(t * .7 + i) * 2]], .8);
    c.restore();
  }
  function fox(c, x, y, size, t, p, look, fennec) {
    c.save(); c.translate(x, y); c.scale(size, size);
    const mood = personalityAt(t, fennec ? 'fennec' : 'fox');
    oval(c, p.ink, -6, 0, 21, 25, -.2); line(c, p.ink, [[3, 10], [13, 28], [27, 29]], 6);
    c.beginPath(); c.moveTo(-13, 10); c.bezierCurveTo(-65, -11, -61, 35, -17, 31); c.strokeStyle = p.ink; c.lineWidth = 15; c.stroke();
    line(c, p.gold + '88', [[-55, 20], [-49, 25]], 7);
    if (mood.scratch > 0) line(c, p.ink, [[-4, 12], [-18, -8], [3 + Math.sin(t * 16) * 4, -28]], 4);
    c.save(); c.translate(5 + mood.sniff * 10, -25 + mood.sniff * 35 + mood.doze * 18); c.rotate(look + mood.sniff * .8 + mood.doze * .35);
    poly(c, p.ink, [[-17, 4], [-17, fennec ? -37 : -24], [-3, -13], [13, fennec ? -37 : -24], [20, 3], [30, 9], [5, 18]]);
    poly(c, p.dress + '9c', [[-10, 1], [-3, 8], [7, 3], [20, 9], [6, 14]]);
    eyes(c, 3, -1, 1.7, p, mood.doze > .5 || t % 5 < .16); oval(c, p.gold, 27, 8, 2, 1); c.restore(); c.restore();
  }
  function heron(c, x, y, size, t, p, look) {
    c.save(); c.translate(x, y); c.scale(-size, size);
    const mood = personalityAt(t, 'heron'), hx = 18 + mood.dip * 14, hy = -68 + mood.dip * 104;
    line(c, p.gold + '9c', [[-4, 0], [-7, 49]], 2); line(c, p.gold + '9c', [[4, 0], [6 + mood.step, 29 - mood.step], [20 + mood.step, 34 - mood.step]], 2);
    oval(c, p.ink, -2, -12, 14, 26, -.35);
    c.beginPath(); c.moveTo(1, -25); c.bezierCurveTo(29, -37, hx - 22, hy + 11, hx, hy + Math.sin(t * .5) * 2); c.strokeStyle = p.dress; c.lineWidth = 6; c.stroke();
    c.save(); c.translate(hx, hy); c.rotate(mood.phase < 7 || mood.phase > 20 ? look : mix(.12, .4, mood.dip)); oval(c, p.ink, 0, 0, 9, 7); poly(c, p.gold, [[7, -1], [34, -2], [7, 3]]); eyes(c, 2, -1, 1.5, p, t % 7 < .12);
    if (mood.caught) { c.save(); c.translate(31, 6); c.rotate(1.4); fish(c, 0, 0, .4 * mood.fish, t * 4, p); c.restore(); }
    c.restore(); line(c, p.dress + '77', [[-9, -27], [-13, -6], [-4, 8]], 1); c.restore();
    if (mood.dip > .2) ripple(c, x - 37 * size, y + 49 * size, t * 3, p.light, size * .4);
  }
  function beaver(c, x, y, size, t, p) {
    const mood = personalityAt(t, 'beaver');
    for (let i = 0; i < 3 + mood.delivered; i++) {
      const xx = x - 50 * size + (i % 3) * 10 * size, yy = y + (10 - Math.floor(i / 3) * 5) * size;
      line(c, '#8f7864', [[xx - 24 * size, yy - 4 * size], [xx + 22 * size, yy + 5 * size]], 4 * size);
      line(c, '#c3a07d', [[xx - 7 * size, yy - 2 * size], [xx - 2 * size, yy - 10 * size]], 1.3 * size);
    }
    c.save(); c.translate(x + mood.travel * size, y); c.scale(size * mood.facing, size);
    c.save(); c.translate(-32, 14 - mood.slap * 15); c.rotate(mood.slap * -.65); oval(c, '#6d6961', -5, 0, 24, 10);
    for (let i = 0; i < 6; i++) { line(c, '#34434b88', [[-23 + i * 7, -7], [-16 + i * 7, 7]], .6); line(c, '#34434b88', [[-22 + i * 7, 7], [-15 + i * 7, -7]], .6); } c.restore();
    oval(c, '#655d55', -5, 2, 28, 18); oval(c, '#8b7b67', 17, -10 + mood.chew * 2, 17, 17);
    oval(c, '#655d55', 10, -24, 5, 5); oval(c, '#b19c7b', 28, -5, 10, 7); eyes(c, 22, -16, 2, p, t % 5 < .15);
    for (let i = 0; i < 3; i++) line(c, '#d3c8a080', [[31, -4], [47, -10 + i * 5]], .6);
    poly(c, '#ecdfb9', [[29, -1], [36, -1], [35, 6 + mood.chew * 2], [29, 6 + mood.chew * 2]]); line(c, '#655d55', [[32, 0], [32, 6]], .6);
    for (const yy of [8, 15]) line(c, '#857362', [[8, 2], [16, yy], [29, yy - mood.chew * 2]], 4);
    if (mood.carrying) {
      line(c, '#b79c73', [[4, 6], [43, -7]], 3); line(c, '#b79c73', [[23, 0], [27, -13]], 1.2);
      if (mood.chew > .5) for (let i = 0; i < 3; i++) oval(c, p.gold, 32 + i * 4, 7 + ((t * 12 + i * 3) % 14), 1, .8);
    }
    c.restore(); ripple(c, x + mood.travel * size, y + 18 * size, t, p.light, size * .45);
    if (mood.slap > .3) { ripple(c, x + 32 * size, y + 20 * size, t * 4, p.light, size * .75); for (let i = 0; i < 6; i++) oval(c, p.light + '99', x + (25 + i * 3) * size, y + (10 - Math.sin(mood.slap * Math.PI) * (10 + i)) * size, 1, 2); }
  }
  function seal(c, x, y, size, t, p, look) {
    const dive = ease((t % 28 - 19) / 3) * (1 - ease((t % 28 - 24) / 4));
    const mood = personalityAt(t, 'seal');
    c.save(); c.globalAlpha *= 1 - dive * .7; c.translate(x, y + dive * 25); c.scale(-size, size);
    oval(c, '#527886', -17, 4, 39, 15); poly(c, '#527886', [[-48, 4], [-65, -5], [-59, 11], [-69, 17], [-47, 12]]);
    c.save(); c.translate(13, -8); c.rotate(look);
    oval(c, '#72939c', 0, 0, 15, 19); oval(c, '#adb7ad', 9, 5, 10, 8); eyes(c, 5, -5, 2, p, dive > .5 || mood.yawn > .3 || t % 5 < .2);
    oval(c, '#263b51', 11, 12, 4, .6 + mood.yawn * 5);
    for (let i = 0; i < 3; i++) line(c, '#e1d5b0aa', [[13, 5], [30 + i * 2, 1 + i * 5]], .55); c.restore(); c.restore(); ripple(c, x - 12, y + 13, t, p.light, size * .6);
  }
  function fish(c, x, y, size, t, p, flip = 1) {
    const mood = personalityAt(t, 'fish');
    c.save(); c.translate(x + mood.dart * 12 * flip, y - mood.investigate * 3); c.scale(size * flip, size); c.rotate(Math.sin(t) * .06 - mood.investigate * .28);
    const wag = Math.sin(t * (3 + mood.dart * 8)) * (3 + mood.dart * 3);
    oval(c, p.gold + '8a', 0, 0, 17, 6); poly(c, p.bloom + '99', [[-12, 0], [-27, -8 + wag], [-24, 9 + wag]]); eyes(c, 10, -1, 1.1, p); c.restore();
  }
  function manta(c, x, y, size, t, p, bass) {
    const mood = personalityAt(t, 'manta');
    c.save(); c.translate(x, y); c.scale(size, size * (1 - mood.bank * .3)); c.rotate(Math.sin(t * .13) * .12 + mood.bank * .4);
    const flap = Math.sin(t * .8) * (10 + bass * 8);
    c.beginPath(); c.moveTo(0, -17); c.bezierCurveTo(-24, -17, -44, -28 - flap, -73, -12 - flap); c.quadraticCurveTo(-35, 27, 0, 20); c.quadraticCurveTo(35, 27, 73, -12 - flap); c.bezierCurveTo(44, -28 - flap, 24, -17, 0, -17); c.fillStyle = '#4a6586aa'; c.fill();
    line(c, p.light + 'aa', [[-70, -12 - flap], [-28, -6], [0, 20], [28, -6], [70, -12 - flap]], .8);
    line(c, p.gold + 'aa', [[0, 17], [4, 45], [Math.sin(t * .6) * 8, 83]], 1.3);
    for (let i = 0; i < 8; i++) oval(c, p.light + (Math.sin(t * .9 + i) > 0 ? '99' : '35'), (i - 3.5) * 11, 2 + Math.sin(i) * 5, 1.2, .7);
    eyes(c, -12, -11, 2, p, t % 8 < .2); eyes(c, 12, -11, 2, p, t % 8 < .2); c.restore();
  }
  function whale(c, x, y, size, t, p) {
    c.save(); c.translate(x, y); c.scale(-size, size); c.rotate(-.08 + Math.sin(t * .15) * .05);
    c.beginPath(); c.moveTo(-85, 1); c.bezierCurveTo(-37, -32, 65, -43, 81, -12); c.quadraticCurveTo(101, 24, 57, 26); c.quadraticCurveTo(-29, 23, -85, 1); c.fillStyle = '#44677b88'; c.fill();
    poly(c, '#58839988', [[-74, 1], [-114, -21 + Math.sin(t * .6) * 10], [-105, 0], [-118, 20 + Math.sin(t * .6) * 10]]);
    line(c, p.light + '75', [[-47, 7], [21, 13], [61, 14]], 1); line(c, p.light + '9c', [[30, 9], [1, 45 + Math.sin(t) * 5], [47, 21]], 2);
    eyes(c, 65, -5, 2.2, p, t % 9 < .2);
    const mood = personalityAt(t, 'whale');
    if (mood.breathe > 0) for (let i = 0; i < 12; i++) {
      const f = ((t - 12) * .7 + i / 12) % 1;
      c.save(); c.globalAlpha = (1 - f) * mood.breathe * .6;
      oval(c, p.light, 45 + Math.sin(i * 3) * f * 17, -25 - f * 70, 1.4 + f * 4, 2 + f * 7); c.restore();
    }
    c.restore();
  }
  function observers(c, X, Y, form, p, state, source) {
    const { t, bass } = state, look = -.34 + Math.sin(t * .27) * .12, size = Math.min(1, X / 350 + .25);
    if (form === 'shore') {
      deer(c, -X * .72, Y * .64, size * .92, t, p, false, look);
      fox(c, -X * .4, Y * .85, size * .8, t + 2, p, look, false);
      heron(c, X * .65, Y * .51, size * .85, t, p, -.7 - Math.sin(t * .2) * .08);
      beaver(c, X * .42, Y * .79, size * .92, t, p);
      seal(c, X * (.79 + Math.sin(t * .16) * .06), Y * .58, size * .62, t, p, -.4);
      const hunting = personalityAt(t, 'heron');
      for (let i = 0; i < 3; i++) {
        if (i === 2 && hunting.caught) continue;
        const dart = i === 2 ? hunting.dip * 12 : 0;
        fish(c, X * (.18 + i * .24) + Math.sin(t * .2 + i) * 18 + dart, Y * (i === 2 ? .64 : .8 + i % 2 * .1), size * .6, t + i, p, i % 2 ? -1 : 1);
      }
      return ['deer', 'fox', 'heron', 'beaver', 'seal', 'fish'];
    }
    if (form === 'well') {
      deer(c, -X * .69, Y * .61, size, t, p, true, look);
      fox(c, -X * .47, Y * .91, size * .9, t + 1, p, look, true);
      for (let i = 0; i < 4; i++) fish(c, X * .43 + Math.cos(t * .2 + i * 2) * X * .35, Y * .66 + Math.sin(t * .2 + i * 2) * Y * .09, size * .7, t + i, p, Math.sin(t * .2 + i * 2) > 0 ? -1 : 1);
      const bird = personalityAt(t, 'owl');
      const ox = X * .68 + Math.sin(t * .11) * X * .09 * (1 - bird.hover * .7), oy = -Y * .04 + Math.sin(t * .22) * 17 + bird.hover * 14;
      const flap = Math.sin(t * (1.3 + bird.hover * 2)) * (11 + bass * 5);
      poly(c, p.ink, [[ox, oy - 4], [ox - 35, oy - 14 - flap], [ox - 17, oy + 9], [ox, oy + 15], [ox + 17, oy + 9], [ox + 35, oy - 14 - flap]]);
      oval(c, p.ink, ox, oy, 9, 14);
      c.save(); c.translate(ox, oy - 6); c.rotate(bird.swivel);
      oval(c, p.ink, 0, 0, 10, 8); eyes(c, -4, 0, 2, p, bird.closed); eyes(c, 4, 0, 2, p, bird.closed); poly(c, p.gold, [[-1.5, 3], [0, 6], [1.5, 3]]); c.restore();
      return ['ibex', 'fennec', 'owl', 'fish'];
    }
    whale(c, X * .55 + Math.sin(t * .07) * X * .15, Y * .61 + Math.sin(t * .2) * 9, size * 1.3, t, p);
    for (let i = 0; i < 3; i++) manta(c, X * (-.5 + i * .55) + Math.sin(t * .11 + i) * 22, Y * (.8 + i % 2 * .1), size * (.6 + i * .19), t + i * 2, p, bass);
    deer(c, -X * .76, Y * .29, size * .58, t, p, false, look);
    return ['whale', 'manta', 'celestial deer'];
  }
  function blooms(c, origin, p, state, size) {
    for (let i = 0; i < 9; i++) {
      const x = origin[0] + (hash(i + 55) * 2 - 1) * 46 * size, y = origin[1] + hash(i + 33) * 17 * size;
      const grow = .45 + .55 * (.5 + .5 * Math.sin(state.t * .3 - i));
      line(c, '#8fb7a588', [[x, y], [x + Math.sin(state.t * .5 + i) * 3, y - (7 + grow * 13) * size]], .8);
      const yy = y - (7 + grow * 13) * size;
      for (let j = 0; j < 5; j++) oval(c, p.bloom + 'b8', x + Math.cos(j * tau / 5) * 2.7 * size, yy + Math.sin(j * tau / 5) * 2.7 * size, 2.4 * size, 1.3 * size, j * tau / 5);
      oval(c, p.gold, x, yy, 1.2, 1.2);
    }
  }
  function draw(c, w, h, time, { form = 'shore', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    const id = Math.max(0, forms.findIndex(([key]) => key === form)); form = forms[id][0];
    const p = palettes[form], state = stateAt(time, form, { bass, mid, treble });
    const s = Math.max(w / 1200, h / 950), X = w / (2 * s), Y = h / (2 * s), source = [X * (form === 'well' ? .31 : .14), -Y * .57];
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    heavens(c, X, Y, form, p, state, source);
    water(c, X, Y, form, p, state, source);
    const size = Math.min(1.18, X / 250 + .25), x = -X * .13, y = Y * (form === 'well' ? .64 : form === 'cosmos' ? .45 : .62);
    // Rays also touch the earth and water; they are not confined to a halo in the sky.
    c.save(); c.globalAlpha = .025 + state.bass * .025;
    for (const end of [[x - 100 * size, y + 15], [x + 145 * size, y + 25], [X * .62, Y * .72]]) poly(c, p.light, [source, [end[0] - 18, end[1]], [end[0] + 18, end[1]]]);
    c.restore();
    const fauna = observers(c, X, Y, form, p, state, source);
    const pouring = woman(c, x, y, p, state, size); blooms(c, pouring.earth, p, state, size);
    ripple(c, ...pouring.wet, state.t, p.light, size);
    for (let i = 0; i < 13; i++) {
      const f = (state.t * .075 + i / 13) % 1;
      c.save(); c.globalAlpha = Math.sin(f * Math.PI) * .65;
      star(c, pouring.wet[0] + Math.sin(i * 4 + f * 4) * 36 * size, pouring.wet[1] - f * 85 * size, (1.2 + state.treble * 2) * size, p.light, state.t * .2); c.restore();
    }
    const shade = c.createRadialGradient(0, 0, Math.min(X, Y) * .4, 0, 0, Math.max(X, Y) * 1.4); shade.addColorStop(0, '#06112100'); shade.addColorStop(1, '#04101ca6'); c.fillStyle = shade; c.fillRect(-X, -Y, X * 2, Y * 2);
    if (showTitle) { c.fillStyle = p.gold; c.textAlign = 'center'; c.font = `bold ${Math.min(23, X * .09)}px Georgia`; c.fillText('XVII  /  THE STAR', 0, -Y * .85); }
    c.restore(); return { scene: form, phase: state.phase, rays: state.rayLength, twinkle: state.twinkle, rayAngle: state.rayAngle, meteors: state.meteors.length, blink: state.blink, expression: state.expression, personalities: Object.fromEntries(fauna.map(who => [who, personalityAt(state.t, who === 'celestial deer' ? 'deer' : who)])), fauna, source, ...pouring };
  }
  return { forms, recipes, stateAt, expressionAt, personalityAt, draw };
})();
