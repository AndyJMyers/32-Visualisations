window.DoorGunner = (() => {
  const forms = [['jungle', 'Low over the Canopy'], ['delta', 'The River Runs Gold'], ['monsoon', 'Monsoon Passage'], ['night', 'Phosphor Night'], ['surf', 'Charlie Does Not Surf'], ['orange', 'An Orange-Coloured Sky']];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 1, insanity: .7 }));
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(1, x)), mod = (x, m) => ((x % m) + m) % m;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const mix = (a, b, f) => a + (b - a) * f;
  function colorMix(a, b, f) { return '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(f))).toString(16).padStart(2, '0')).join(''); }
  function cameraAt(t, form) {
    const keys = [
      [0, 1, .5, .5, 0, 0, 'the open doorway'],
      [7, 1.08, .48, .5, -.02, -15, 'leaning into the wind'],
      [15, 1.52, .43, .47, -.12, -65, 'over the treetops'],
      [24, 1.72, .65, .61, -.035, 20, 'the smoking gun'],
      [33, 1.5, .34, .33, .045, 55, 'the wingman'],
      [44, 1, .5, .5, 0, 0, 'back in the doorway'],
    ];
    const phase = mod(t + (form === 'delta' ? 3 : form === 'night' ? 6 : 0), 44);
    const i = keys.findIndex((key, index) => index < keys.length - 1 && phase >= key[0] && phase < keys[index + 1][0]);
    const a = keys[Math.max(0, i)], b = keys[Math.max(0, i) + 1], f = ease((phase - a[0]) / (b[0] - a[0]));
    const zoom = mix(a[1], b[1], f), bound = .5 / zoom;
    return { zoom, x: Math.max(bound, Math.min(1 - bound, mix(a[2], b[2], f))), y: Math.max(bound, Math.min(1 - bound, mix(a[3], b[3], f))), pitch: mix(a[4], b[4], f), lateral: mix(a[5], b[5], f), shot: f < .5 ? a[6] : b[6] };
  }
  const palettes = {
    jungle: { sky: '#637e82', haze: '#bcc1a2', hills: '#536e60', field: ['#546b3a', '#607440', '#3f5d36'], trees: ['#294d31', '#355c37', '#476838'], water: '#81998b', sun: '#ffe4a0' },
    delta: { sky: '#9f6a69', haze: '#efbd85', hills: '#887d66', field: ['#8d924e', '#adb066', '#778d56'], trees: ['#40583f', '#626a40', '#747e48'], water: '#beaf79', sun: '#ffe5ae' },
    monsoon: { sky: '#243943', haze: '#779093', hills: '#405e60', field: ['#3b6160', '#426e67', '#587c70'], trees: ['#244944', '#31574d', '#3b6456'], water: '#819e9c', sun: '#b5ced0' },
    night: { sky: '#040d20', haze: '#1b3342', hills: '#112c32', field: ['#162e29', '#1e3732', '#233e35'], trees: ['#0a211e', '#122d25', '#18382b'], water: '#315351', sun: '#d2e9cb' },
  };
  palettes.surf = { ...palettes.delta, sky: '#6aa6b1', haze: '#e9d6a3', water: '#438d91', field: ['#acaa6a', '#c5b878', '#999d5d'] };
  palettes.orange = { ...palettes.jungle, sky: '#9b826a', haze: '#d9b17d', field: ['#787044', '#96804e', '#6f6543'], trees: ['#534e34', '#625835', '#7b6940'] };
  const flights = new WeakMap();
  function poly(c, color, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); }
  function line(c, color, pts, width = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function oval(c, color, x, y, rx, ry, a = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, tau); c.fillStyle = color; c.fill(); }
  function glow(c, x, y, r, color, opacity = .3) { c.save(); c.globalAlpha *= opacity; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function stateAt(time, form = 'jungle', { bass = 0, mid = 0, treble = 0 } = {}) {
    const t = Math.max(0, time / 1000); bass = clamp(bass); mid = clamp(mid); treble = clamp(treble);
    const phase = t % 14, burst = phase > 4 && phase < 6.4 || phase > 9 && phase < 10.5;
    const firing = burst && (bass + mid > .22), pulse = firing && mod(t, .16) < .048;
    const memoryPhase = mod(t - 15, 29), memory = ease(memoryPhase / .7) * (1 - ease((memoryPhase - 7) / .8));
    const weatherPhase = mod(t + (form === 'delta' ? 22 : form === 'night' ? 11 : 0), 52);
    const shower = ease((weatherPhase - 8) / 5) * (1 - ease((weatherPhase - 27) / 7));
    const rain = form === 'monsoon' ? .35 + shower * .65 : shower * (form === 'delta' ? .65 : .8);
    const sunshine = form === 'night' ? 0 : 1 - rain;
    const smokeAge = phase >= 6.4 && phase < 9 ? phase - 6.4 : phase >= 10.5 ? phase - 10.5 : phase < 3 ? phase + 3.5 : -1;
    const smoke = bass + mid > .08 ? firing ? .5 : smokeAge >= 0 ? (1 - ease(smokeAge / 5)) * .9 : 0 : 0;
    const camera = cameraAt(t, form);
    const speed = form === 'monsoon' ? 36 : 48, encounters = [];
    const strikePhase = mod(t, 67), strikeAt = Math.floor(t / 67) * 67 + 32;
    const strike = { phase: strikePhase, jet: (strikePhase - 28) / 3.6, age: t - strikeAt, row: Math.floor((strikeAt * speed + 500) / 55), title: ease((strikePhase - 31.5) / .9) * (1 - ease((strikePhase - 38) / 2)) };
    for (let cycle = Math.max(0, Math.floor(t / 14) - 2); cycle <= Math.floor(t / 14); cycle++) for (const offset of [5.2, 9.8]) {
      const at = cycle * 14 + offset, age = t - at, row = Math.floor((at * speed + 360) / 55);
      const side = offset < 7 ? -1 : 1, x = form === 'surf' ? 120 + Math.abs(Math.sin(row * .15) * 35) : Math.sin(row * .15) * 115 - 70 + side * 155;
      if (age > -3 && age < 16) encounters.push({ at, age, row, x, side, hit: age >= 0 && bass + mid > .22 });
    }
    return { t, form, bass, mid, treble, firing, pulse, recoil: pulse ? .6 + bass * .4 : 0,
      bank: Math.sin(t * .14) * .065 + Math.sin(t * .39) * .017,
      altitude: (form === 'delta' ? 85 : form === 'night' ? 135 : 115) + Math.sin(t * .12) * 32 + bass * 4,
      travel: t * speed, vibration: Math.sin(t * 37) * (.6 + bass * 1.2), encounters, strike,
      aimX: .46 + Math.sin(t * .31) * .11, aimY: .51 + Math.sin(t * .43) * .035,
      memory, memoryIndex: Math.floor(Math.max(0, t - 15) / 29) % 3, memoryPhase,
      memoryDetail: memoryPhase > 4.6 && memoryPhase < 6.3 ? 'stockinged legs' : 'portrait and dance',
      camera, rain, sunshine, smoke, smokeAge,
      lightning: form === 'monsoon' ? ease((t % 19 - 8) / .12) * (1 - ease((t % 19 - 8.3) / .35)) : 0,
      flare: form === 'night' ? ease((t % 21 - 5) / 2) * (1 - ease((t % 21 - 15) / 4)) : 0,
    };
  }
  function helicopter(c, x, y, s, t, color) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .6) * .055);
    oval(c, color, 0, 0, 34, 13); poly(c, color, [[15, -8], [75, -4], [83, -17], [87, -16], [85, 8], [12, 7]]);
    poly(c, '#9bafb0', [[-28, -4], [-10, -10], [-3, -9], [-3, 4], [-28, 4]]);
    c.fillStyle = '#192a2b'; c.fillRect(1, -7, 17, 15);
    line(c, color, [[-27, 17], [27, 17]], 3); line(c, color, [[-15, 8], [-13, 17]], 2); line(c, color, [[16, 8], [20, 17]], 2);
    line(c, color, [[0, -10], [0, -23]], 3);
    c.save(); c.globalAlpha = .6; line(c, color, [[-69, -23 + Math.sin(t * 42) * 3], [69, -23 - Math.sin(t * 42) * 3]], 3); c.restore();
    line(c, color, [[81, -16], [87, 3]], 1); c.restore();
  }
  function landscape(c, w, h, st, p) {
    const { t, travel, altitude, form } = st, horizon = h * (.28 + st.camera.pitch), f = Math.max(w, h * 1.2) * .65;
    const project = (x, z) => [w * .5 + (x - st.camera.lateral) * f / z, horizon + altitude * f / z], targets = [];
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, colorMix(p.sky, '#344b59', st.rain * .65)); sky.addColorStop(.34, colorMix(p.haze, '#839b9e', st.rain * .75)); sky.addColorStop(1, p.field[0]); c.fillStyle = sky; c.fillRect(-w, -h, w * 3, h * 3);
    glow(c, w * .73, h * .16, h * .32, p.sun, form === 'night' ? .09 : st.sunshine * .48);
    c.save(); c.globalAlpha = form === 'night' ? .8 : .12 + st.sunshine * .88;
    oval(c, p.sun, w * .73, h * .16, h * (form === 'night' ? .025 : .035), h * (form === 'night' ? .025 : .035)); c.restore();
    if (st.sunshine > .3) {
      c.save(); c.globalAlpha = st.sunshine * .055;
      for (let j = 0; j < 5; j++) poly(c, p.sun, [[w * .73, h * .16], [w * (j * .29 - .3), h], [w * (j * .29 - .1), h]]);
      c.restore();
    }
    for (let layer = 0; layer < 3; layer++) {
      const points = [[-w, h]];
      for (let j = -12; j <= 32; j++) { const x = j * w / 20; points.push([x, horizon - (Math.sin(j * .7 + layer * 2 + t * .007) * .025 + .04 - layer * .015) * h]); }
      points.push([w * 2, h]); c.save(); c.globalAlpha = .24 + layer * .2; poly(c, p.hills, points); c.restore();
    }
    for (let i = 0; i < 11; i++) {
      const x = mod(hash(i) * w * 1.6 - t * (2 + i * .13), w * 1.6) - w * .3, y = h * (.08 + hash(i + 40) * .12);
      c.save(); c.globalAlpha = .1 + st.rain * .4; oval(c, st.rain > .4 ? '#304753' : p.sun, x, y, w * (.07 + hash(i + 10) * .1), h * (.018 + st.rain * .025)); c.restore();
    }
    const first = Math.floor(travel / 55);
    // World-seeded rows advance through perspective, so fields and trees travel together.
    for (let row = first + 34; row >= first; row--) {
      const z = row * 55 - travel + 95, next = z + 55, river = Math.sin(row * .15) * 115 - 70, nextRiver = Math.sin((row + 1) * .15) * 115 - 70;
      const riverWidth = form === 'delta' ? 92 : form === 'jungle' ? 30 : 48;
      for (let col = -15; col <= 15; col++) {
        const x = col * 85;
        if (project(x + 85, next)[0] < -w * .2 || project(x, next)[0] > w * 1.2) continue;
        const coastal = form === 'surf' && x < 15 + Math.sin(row * .12) * 65;
        poly(c, coastal ? p.water : p.field[Math.floor(hash(row * 71 + col) * 3)], [project(x, z), project(x + 85, z), project(x + 85, next), project(x, next)]);
        if (coastal) { c.save(); c.globalAlpha = .5; line(c, '#e6ead1', [project(x, z + 20 + Math.sin(t + row) * 8), project(x + 80, z + 24)], Math.max(.5, f / z)); c.restore(); }
        if (form === 'delta' || form === 'monsoon') {
          line(c, '#7d956c', [project(x, z), project(x, next), project(x + 85, next)], Math.max(.4, f / next * .9));
          if (hash(row * 13 + col) > .6) { c.save(); c.globalAlpha = .2; poly(c, p.water, [project(x + 4, z + 3), project(x + 81, z + 3), project(x + 81, next - 3), project(x + 4, next - 3)]); c.restore(); }
        }
      }
      poly(c, p.water, [project(river - riverWidth, z), project(river + riverWidth, z), project(nextRiver + riverWidth, next), project(nextRiver - riverWidth, next)]);
      for (let j = 0; j < 3; j++) {
        const x = river + (hash(row + j * 50) - .5) * riverWidth * 1.5;
        c.save(); c.globalAlpha = .15 + st.treble * .2; line(c, p.sun, [project(x, z + j * 16), project(x + 12, z + j * 16)], .8); c.restore();
      }
      if (form === 'delta' && mod(row, 14) === 3) {
        const [bx, by] = project(river, z + 20), size = f / (z + 20);
        poly(c, '#3e3e2f', [[bx - 13 * size, by], [bx + 17 * size, by - size], [bx + 10 * size, by + 4 * size], [bx - 8 * size, by + 4 * size]]);
      }
      for (let col = -13; col <= 13; col++) {
        const seed = row * 107 + col, x = col * 88 + hash(seed) * 45;
        if (form === 'surf' && x < 90 || Math.abs(x - river) < riverWidth + 12 || hash(seed + 80) < (form === 'jungle' ? .13 : .66)) continue;
        const zz = z + hash(seed + 3) * 50, [tx, ty] = project(x, zz), size = f / zz, height = (16 + hash(seed + 4) * 26) * size;
        if (tx < -height || tx > w + height || ty > h + height) continue;
        const color = p.trees[Math.floor(hash(seed + 6) * 3)];
        const burned = st.strike.age > 0 && Math.abs(row - st.strike.row) < 2 && (form === 'surf' ? x > 90 && x < 530 : Math.abs(x) < 310);
        const damage = st.encounters.find(e => e.hit && Math.abs(e.row - row) < 2 && Math.abs(x - e.x) < 90) || (burned ? { age: st.strike.age + 3 } : null);
        if (damage) {
          line(c, '#4c4030', [[tx, ty], [tx + height * .12, ty - height * .28]], 4 * size);
          if (damage.age < 3) for (let chip = 0; chip < 8; chip++) {
            const a = hash(seed + chip) * tau, age = damage.age, dx = Math.cos(a) * age * 28 * size, dy = -Math.sin(a) * age * 25 * size + age * age * 14 * size;
            line(c, chip % 2 ? color : '#b3a06a', [[tx + dx, ty - height * .6 + dy], [tx + dx + 7 * size, ty - height * .6 + dy + 3 * size]], 3 * size);
          }
          continue;
        }
        line(c, '#4b5238', [[tx, ty], [tx + height * .1, ty - height]], Math.max(.6, 2.5 * size));
        for (let leaf = 0; leaf < 6; leaf++) {
          const angle = leaf * Math.PI / 3 + Math.sin(t * .8 + seed) * .06;
          const crown = [tx + height * .1, ty - height];
          c.beginPath(); c.moveTo(...crown); c.quadraticCurveTo(crown[0] + Math.cos(angle) * height * .5, crown[1] + Math.sin(angle) * height * .2, crown[0] + Math.cos(angle) * height * .7, crown[1] + Math.abs(Math.sin(angle)) * height * .26);
          c.strokeStyle = color; c.lineWidth = Math.max(1, 4 * size); c.stroke();
        }
      }
      for (const encounter of st.encounters.filter(e => e.row === row)) {
        const x = encounter.x, [tx, ty] = project(x, z + 20), size = f / (z + 20);
        targets.push({ x: tx, y: ty - 10 * size, launch: [tx + 13 * size, ty - 24 * size], age: encounter.age, hit: encounter.hit, size });
        for (let j = 0; j < 3; j++) {
          if (encounter.hit) {
            const age = Math.min(2.5, encounter.age), parts = [[0, -16, 0], [0, -9, 1], [-5, -9, 2], [5, -9, 2], [-3, 0, 3], [4, 0, 3], [7, -13, 4]];
            for (const [part, fragment] of parts.entries()) {
              const seed = part + j * 11 + encounter.row, a = hash(seed) * tau, speed = 15 + hash(seed + 8) * 30;
              const dx = Math.cos(a) * speed * age, dy = -Math.abs(Math.sin(a)) * speed * age + 18 * age * age;
              c.save(); c.translate(tx + (j * 14 + fragment[0] + dx) * size, ty + (fragment[1] - j * 3 + dy) * size); c.rotate(a + age * (hash(seed + 4) - .5) * 12);
              if (fragment[2] === 0) { oval(c, '#9e8770', 0, 0, 3 * size, 3.5 * size); line(c, '#36432e', [[-3 * size, -2 * size], [3 * size, -2 * size]], 3 * size); }
              else line(c, fragment[2] === 4 ? '#29332a' : part % 2 ? '#48523a' : '#71644b', [[-3 * size, 0], [4 * size, size]], (fragment[2] === 1 ? 5 : 2.5) * size);
              c.restore();
            }
            continue;
          }
          c.save(); c.translate(tx + j * 14 * size, ty - j * 3 * size);
          oval(c, '#363e30', 0, -15 * size, 3 * size, 3 * size);
          line(c, '#414b32', [[0, -11 * size], [0, -3 * size]], 5 * size);
          line(c, '#2e392d', [[-4 * size, 4 * size], [0, -4 * size], [5 * size, 3 * size]], 2 * size);
          line(c, '#28302a', [[-6 * size, -8 * size], [8 * size, -9 * size]], 2 * size);
          if (j === 0) {
            const raised = ease((encounter.age + 3) / .8);
            line(c, '#3b472f', [[-8 * size, -8 * size], [10 * size, (-8 - raised * 13) * size]], 5 * size);
            line(c, '#a2a382', [[8 * size, (-7 - raised * 13) * size], [13 * size, (-11 - raised * 13) * size]], 2 * size);
            if (encounter.age > -2.2 && encounter.age < -1.9) glow(c, tx - 9 * size, ty - 9 * size, 18 * size, '#ffc56f', .65);
          }
          c.restore();
        }
        if (encounter.hit && encounter.age < 3.5) {
          const age = encounter.age;
          for (let j = 0; j < 25; j++) {
            const a = j * 2.399, d = age * (12 + hash(j) * 30) * size;
            c.save(); c.globalAlpha = 1 - ease(age / 3.5); oval(c, j % 3 ? '#9c8c62' : '#a8423b', tx + Math.cos(a) * d, ty - 6 * size - Math.abs(Math.sin(a)) * d + age * age * 8 * size, (2 + age * 3) * size, (1 + age * 2) * size); c.restore();
          }
        }
      }
      if (form === 'surf' && mod(row, 12) === 2) {
        const [sx, sy] = project(-170 + Math.sin(t * .8 + row) * 25, z + 20), size = f / (z + 20);
        oval(c, '#edd795', sx, sy, 19 * size, 3 * size, -.2);
        line(c, '#bf9a74', [[sx - 5 * size, sy - 2 * size], [sx, sy - 17 * size], [sx + 8 * size, sy - 3 * size]], 3 * size);
        oval(c, '#c9a37c', sx, sy - 22 * size, 3 * size, 4 * size);
        line(c, '#b48e67', [[sx - 10 * size, sy - 14 * size], [sx, sy - 14 * size], [sx + 12 * size, sy - 16 * size]], 2 * size);
      }
      if (row === st.strike.row) {
        for (let j = 0; j < 9; j++) {
          const [fx, fy] = project(form === 'surf' ? 110 + j * 45 : -240 + j * 60, z + 20), size = f / (z + 20), age = st.strike.age - j * .16;
          if (age >= -2.5 && age < 0) {
            const release = (1.5 + j * .16) / 3.6, fall = ease((age + 2.5) / 2.5);
            const bx = mix(w * (-.25 + release * 1.6), fx, fall), by = mix(h * (.2 + Math.sin(release * Math.PI) * .045), fy, fall * fall);
            c.save(); c.translate(bx, by); c.rotate(.6 + fall * 2); oval(c, '#3b4336', 0, 0, 7 * size, 2.5 * size); c.restore();
          }
          if (age < 0 || age > 13) continue;
          const burn = ease(age / .3) * (1 - ease((age - 8) / 5));
          c.save(); c.globalAlpha = burn;
          oval(c, '#352b22', fx, fy, 36 * size, 7 * size);
          glow(c, fx, fy - 12 * size, 65 * size, '#ff822b', .55);
          for (let k = 0; k < 6; k++) {
            const x = fx + (k - 2.5) * 10 * size, height = (18 + hash(j * 7 + k) * 24 + Math.sin(t * 7 + k) * 5 + st.bass * 8) * size;
            poly(c, k % 2 ? '#eb6b29' : '#b84525', [[x - 8 * size, fy], [x - 5 * size, fy - height * .5], [x + Math.sin(t * 4 + j + k) * 9 * size, fy - height], [x + 7 * size, fy - height * .4], [x + 10 * size, fy]]);
            poly(c, '#ffd27a', [[x - 4 * size, fy], [x + Math.sin(t * 3 + k) * 3 * size, fy - height * .55], [x + 5 * size, fy]]);
          }
          for (let puff = 0; puff < 7; puff++) {
            const rise = mod(age * .28 + puff / 7, 1), radius = (9 + rise * 27) * size;
            c.save(); c.globalAlpha = burn * (1 - rise) * .65;
            oval(c, puff % 2 ? '#342d2c' : '#50443c', fx + rise * (24 + Math.sin(j) * 12) * size, fy - (35 + rise * 95) * size, radius, radius * .8); c.restore();
          }
          c.restore();
        }
      }
    }
    if (st.strike.jet >= 0 && st.strike.jet <= 1) {
      const u = st.strike.jet, s = Math.min(w / 1000, h / 700), x = w * (-.25 + u * 1.6), y = h * (.2 + Math.sin(u * Math.PI) * .045);
      c.save(); c.translate(x, y); c.rotate(-.055); c.scale(s, s);
      line(c, '#e1d5ac55', [[-90, 0], [-210, 3], [-300, 9]], 4);
      poly(c, '#394742', [[82, 0], [16, -9], [-43, -7], [-76, -3], [-76, 4], [17, 9]]);
      poly(c, '#4e5c50', [[12, -4], [-38, -43], [-58, -39], [-23, 2], [-58, 39], [-36, 42], [13, 5]]);
      poly(c, '#3b4942', [[-52, -3], [-74, -22], [-84, -20], [-73, 3], [-84, 21], [-74, 23], [-52, 4]]);
      oval(c, '#a3b4b2', 25, -4, 16, 4); glow(c, -78, 0, 17, '#f2b95b', .45); c.restore();
    }
    if (form === 'orange') {
      const px = mod(t * w * .065, w * 1.4) - w * .2, py = h * .2;
      for (let j = 0; j < 18; j++) { c.save(); c.globalAlpha = (1 - j / 18) * .12; oval(c, '#c89957', px - j * w * .025, py + j * h * .017, w * (.025 + j * .007), h * (.01 + j * .006)); c.restore(); }
      poly(c, '#656953', [[px - 32, py], [px + 36, py], [px, py - 7]]); poly(c, '#555d4d', [[px - 3, py - 3], [px + 7, py - 28], [px + 13, py - 26], [px + 9, py + 8]]);
    }
    helicopter(c, w * (.22 + Math.sin(t * .1) * .07), h * (.25 + st.camera.pitch * .6 + Math.sin(t * .3) * .018), Math.min(w / 1200, h / 800) * (.75 + ease((t % 44 - 26) / 5) * (1 - ease((t % 44 - 35) / 5)) * 1.3), t, form === 'night' ? '#304c48' : '#34483b');
    if (st.flare > 0) {
      const fx = w * (.65 + Math.sin(t * .12) * .1), fy = h * (.2 + mod(t - 5, 21) * .01);
      glow(c, fx, fy, h * .6, '#dcf4b9', st.flare * .23); glow(c, fx, fy, 22, '#f6ffd4', st.flare);
      c.save(); c.globalAlpha = st.flare; line(c, '#eef3c7', [[fx - 8, fy - 20], [fx, fy - 24], [fx + 8, fy - 20]], 1); line(c, '#c9d4b3', [[fx - 8, fy - 20], [fx, fy], [fx + 8, fy - 20]], .5); c.restore();
    }
    if (st.lightning > 0) { c.save(); c.globalAlpha = st.lightning * .4; c.fillStyle = '#d8e9ec'; c.fillRect(0, 0, w, h); line(c, '#f1f9fa', [[w * .63, 0], [w * .6, h * .12], [w * .64, h * .11], [w * .59, h * .26]], 2); c.restore(); }
    if (st.rain > .02) for (let j = 0; j < Math.floor(140 * st.rain); j++) {
      const x = mod(hash(j) * w + t * 220, w), y = mod(hash(j + 80) * h + t * (420 + hash(j) * 250), h);
      c.save(); c.globalAlpha = (.15 + hash(j) * .2) * st.rain; line(c, '#c4d6d9', [[x, y], [x - 9, y + 19 + hash(j) * 12]], .7); c.restore();
    }
    return targets;
  }
  function danceAt(t, { bass = 0, mid = 0, treble = 0 } = {}) {
    const beat = t * 3.4;
    return { hip: Math.sin(beat) * (8 + bass * 7), bounce: -Math.abs(Math.sin(beat)) * (2 + bass * 3), roll: Math.sin(beat + .4) * (.045 + mid * .04), shoulder: Math.sin(beat + 1) * .075, step: Math.sin(beat * .5), arms: Math.sin(beat * .5 + 1), wrist: Math.sin(beat * 1.5) * (.2 + treble * .15) };
  }
  function pinup(c, x, y, s, index, t, music = null) {
    const hair = ['#dbb96d', '#49302c', '#ae593b'][index], dress = ['#a93948', '#1f777a', '#292c43'][index], skin = '#efbd9d';
    const d = music ? danceAt(t, music) : { hip: 0, bounce: 0, roll: 0, shoulder: 0, step: .5, arms: 0, wrist: 0 };
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(d.hip, d.bounce); c.rotate(d.roll);
    for (const side of [-1, 1]) {
      const step = d.step * side, hip = [side * 13, 58], knee = [side * (18 + step * 9), 111 - Math.max(0, step) * 7];
      const foot = [side * (22 + step * 18), 167 - Math.max(0, step) * 13];
      line(c, skin, [hip, knee], 17); line(c, skin, [knee, foot], 11);
      const top = [mix(hip[0], knee[0], .43), mix(hip[1], knee[1], .43)];
      line(c, '#70535a', [top, knee], 15); line(c, '#70535a', [knee, foot], 10);
      const a = Math.atan2(knee[1] - hip[1], knee[0] - hip[0]), across = [Math.sin(a), -Math.cos(a)];
      line(c, '#47303e', [[top[0] - across[0] * 8, top[1] - across[1] * 8], [top[0] + across[0] * 8, top[1] + across[1] * 8]], 3);
      for (let j = -3; j <= 3; j++) oval(c, '#563a47', top[0] + across[0] * j * 2.2, top[1] + across[1] * j * 2.2, 1.4, 1.6);
      line(c, '#3e303c', [top, knee, foot], .65);
      c.save(); c.translate(...foot); c.rotate(-side * .12 - Math.max(0, step) * .2);
      poly(c, '#272634', [[-6, -5], [4, -5], [17, 1], [18, 5], [2, 5], [-2, 1], [-3, 11], [-6, 11]]); c.restore();
    }
    for (const side of [-1, 1]) {
      const shoulder = [side * 30, -29], elbow = [side * (46 + d.arms * side * 8), -7 - (d.arms * side + 1) * 20];
      const hand = [side * (45 + d.arms * side * 12), -42 - (d.arms * side + 1) * 24];
      line(c, skin, [shoulder, elbow, hand], 10);
      c.save(); c.translate(...hand); c.rotate(side * .3 + d.wrist); oval(c, skin, 0, -3, 5, 8);
      for (let j = 0; j < 3; j++) line(c, skin, [[j * 2 - 2, -6], [j * 2 - 2 + d.wrist * 3, -13 - j]], 1.5); c.restore();
    }
    poly(c, skin, [[-12, -65], [-13, -40], [-31, -28], [-22, -10], [23, -10], [31, -28], [12, -40], [12, -65]]);
    c.save(); c.translate(-d.hip * .35, 0); c.rotate(d.shoulder);
    oval(c, hair, 0, -91, 42, 51); oval(c, hair, -27, -63, 18, 34); oval(c, hair, 28, -65, 19, 36);
    oval(c, skin, 0, -86, 27, 37);
    poly(c, hair, [[-31, -94], [-18, -126], [21, -124], [34, -95], [8, -109], [-8, -101]]);
    const blink = mod(t + index, 4.5) < .13;
    for (let side of [-1, 1]) {
      line(c, '#4e3636', [[side * 9 - 6, -88], [side * 9 + 5, -89]], 2);
      if (!blink) oval(c, '#4a625d', side * 10, -87, 2.5, 3.3);
      line(c, '#58403b', [[side * 10 - 5, -95], [side * 10 + 5, -96]], 1.2);
    }
    line(c, '#bf8b79', [[1, -86], [5, -76], [0, -75]], 1);
    c.beginPath(); c.moveTo(-9, -65); c.quadraticCurveTo(0, -59 - Math.sin(t) * 1.5, 10, -66); c.strokeStyle = '#b83e52'; c.lineWidth = 3; c.stroke();
    c.restore();
    poly(c, dress, [[-29, -24], [-17, -33], [0, -18], [18, -33], [29, -23], [22, 12], [31, 48], [17, 68], [-18, 68], [-31, 49], [-22, 12]]);
    line(c, dress, [[-24, -24], [-29, -38]], 4); line(c, dress, [[24, -24], [29, -38]], 4);
    c.restore();
  }
  function memory(c, w, h, st, overlay = false) {
    const s = Math.min(w / 1100, h / 740), x = w * .065, y = h * .25;
    // A small taped magazine clipping becomes a brief, warm-coloured reverie.
    if (!overlay) {
      c.save(); c.translate(x, y); c.rotate(-.12); c.fillStyle = '#d8c5a0'; c.fillRect(-38 * s, -65 * s, 76 * s, 100 * s);
      c.fillStyle = '#bd8d6a'; c.fillRect(-33 * s, -60 * s, 66 * s, 88 * s); pinup(c, 0, -18 * s, .27 * s, st.memoryIndex, st.t);
      c.fillStyle = '#8e916d88'; c.fillRect(-21 * s, -71 * s, 42 * s, 13 * s); c.restore();
      return;
    }
    if (st.memory <= 0) return;
    c.save(); c.globalAlpha = st.memory * .85;
    const wash = c.createRadialGradient(w * .4, h * .4, 0, w * .5, h * .5, Math.max(w, h) * .8); wash.addColorStop(0, '#e9b28b'); wash.addColorStop(1, '#4e273a'); c.fillStyle = wash; c.fillRect(0, 0, w, h);
    c.save(); c.globalAlpha *= .3; for (let j = 0; j < 9; j++) oval(c, j % 2 ? '#dca27b' : '#f1d1a0', w * hash(j), h * hash(j + 50), 80 * s, 150 * s, st.t * .025); c.restore();
    const detail = ease((st.memoryPhase - 4.2) / .8) * (1 - ease((st.memoryPhase - 5.6) / .9)), scale = mix(Math.min(w / 190, h / 380), Math.min(w / 190, h / 190) * 1.05, detail);
    const sourceY = 100 + Math.sin(st.memoryPhase * .9) * 6;
    pinup(c, mix(w * .54, w * .5 - 20 * scale, detail), mix(h * .42, h * .5 - sourceY * scale, detail), scale, st.memoryIndex, st.t, st);
    c.textAlign = 'center'; c.fillStyle = '#ffe6c0'; c.font = `italic ${Math.max(11, 19 * s)}px Georgia`; c.fillText('A thousand miles from here...', w * .5, h * .9); c.restore();
  }
  function weaponAt(w, h, st, targets = []) {
    const s = Math.min(w / 1100, h / 740), origin = [w * .76, h * .9 + st.recoil * 7 * s + st.vibration * s];
    const target = targets.find(p => p.age > -1.5 && p.age < 2.5) || targets.find(p => p.age > -3 && p.age < 0);
    const aim = target ? [target.x, target.y] : [w * st.aimX, Math.max(h * st.aimY, origin[1] - 330 * s)];
    const distance = Math.max(1, Math.hypot(aim[0] - origin[0], aim[1] - origin[1])), angle = Math.atan2(aim[1] - origin[1], aim[0] - origin[0]);
    const length = Math.min(Math.hypot(w * .3, 330 * s), distance * .58), axis = [Math.cos(angle), Math.sin(angle)];
    return { origin, angle, length, axis, target, range: distance - length, muzzle: [origin[0] + axis[0] * length, origin[1] + axis[1] * length] };
  }
  function doorway(c, w, h, st, targets = []) {
    const s = Math.min(w / 1100, h / 740);
    const metal = c.createLinearGradient(0, 0, w, h); metal.addColorStop(0, '#333c32'); metal.addColorStop(.45, '#172421'); metal.addColorStop(1, '#071512');
    poly(c, metal, [[0, 0], [w, 0], [w, h * .09], [w * .12, h * .075], [w * .065, h], [0, h]]);
    poly(c, metal, [[w * .94, 0], [w, 0], [w, h], [w * .84, h], [w * .96, h * .17]]);
    poly(c, '#25312b', [[0, h * .92], [w, h * .89], [w, h], [0, h]]);
    line(c, '#79816a', [[w * .1, h * .09], [w * .055, h * .9]], 3 * s);
    line(c, '#0c1918', [[w * .02, h * .83], [w * .98, h * .81]], 13 * s);
    line(c, '#7c8470', [[w * .02, h * .825], [w * .98, h * .805]], 2 * s);
    for (let j = 0; j < 13; j++) { const x = w * (.13 + j * .06); oval(c, '#86907b', x, h * .035, 2.5 * s, 2 * s); line(c, '#4b5849', [[x, h * .95], [x + w * .08, h]], s); }
    for (let j = 0; j < 5; j++) {
      c.save(); c.globalAlpha = .06; const y = mod(st.t * 7 + j / 5, 1) * h; poly(c, '#030b0b', [[0, y], [w, y + h * .1], [w, y + h * .14], [0, y + h * .04]]); c.restore();
    }
    memory(c, w, h, st);
    c.save(); c.translate(w * .86, h * .18); c.rotate(.05); c.scale(s, s);
    c.fillStyle = '#333d32'; c.fillRect(-47, -59, 94, 118);
    c.fillStyle = '#111f1d'; c.fillRect(-41, -52, 82, 99);
    for (const y of [-25, 23]) {
      oval(c, '#697061', 0, y, 28 + st.bass * 3, 23 + st.bass * 3);
      oval(c, '#202d28', 0, y, 18 + st.bass * 4, 16 + st.bass * 3);
      oval(c, '#7a816b', 0, y, 7 + st.mid * 3, 6 + st.mid * 2);
    }
    c.fillStyle = '#d6c99c'; c.font = '8px monospace'; c.textAlign = 'center'; c.fillText('AIR CAV / WAGNER', 0, 55); c.restore();
    const cardPhase = mod(st.t, 26), flyingCard = ease((cardPhase - 18) / 5);
    c.save(); c.translate(w * (.94 - flyingCard * .35), h * (.46 - flyingCard * .24)); c.rotate(-.13 + flyingCard * 5); c.globalAlpha = 1 - ease((cardPhase - 23) / 3); c.scale(s, s);
    c.fillStyle = '#e0d4b7'; c.fillRect(-22, -31, 44, 62); c.fillStyle = '#1b2522'; c.font = '18px Georgia'; c.textAlign = 'left'; c.fillText('A', -18, -12);
    oval(c, '#1b2522', -5, 4, 8, 8); oval(c, '#1b2522', 5, 4, 8, 8); poly(c, '#1b2522', [[-12, 2], [0, -16], [12, 2]]); poly(c, '#1b2522', [[0, 7], [-5, 18], [5, 18]]); c.restore();
    const gun = weaponAt(w, h, st, targets), { muzzle, angle, length, target } = gun, gx = gun.origin[0], gy = gun.origin[1], rounds = [], missiles = [];
    c.save(); c.translate(gx, gy); c.rotate(angle);
    const receiver = Math.min(length * .45, 145 * s);
    line(c, '#111c1b', [[-25 * s, 0], [length, 0]], 21 * s);
    line(c, '#859184', [[receiver, -5 * s], [length, -3 * s]], 2 * s);
    c.fillStyle = '#2c3730'; c.fillRect(-52 * s, -29 * s, receiver + 52 * s, 58 * s);
    c.fillStyle = '#68725b'; c.fillRect(-45 * s, -29 * s, receiver + 35 * s, 9 * s);
    line(c, '#182623', [[-45 * s, -43 * s], [-45 * s, 43 * s]], 10 * s);
    line(c, '#3e4a3b', [[-32 * s, 20 * s], [-18 * s, 83 * s]], 13 * s);
    c.fillStyle = '#b1b297'; c.font = `${9 * s}px monospace`; c.textAlign = 'left'; c.fillText('.50 CAL', 58 * s, 18 * s);
    c.fillStyle = '#0b1616'; c.fillRect(12 * s, -14 * s, 43 * s, 14 * s);
    for (let j = 0; j < 7; j++) c.fillRect(receiver + j * (length - receiver) / 10, -9 * s, 5 * s, 7 * s);
    line(c, '#39463b', [[receiver + 18 * s, -4 * s], [receiver + 20 * s, -26 * s], [receiver - 4 * s, -26 * s]], 5 * s);
    line(c, '#4f5b4d', [[length - 10 * s, -5 * s], [length - 10 * s, -21 * s]], 4 * s);
    c.beginPath(); c.arc(length - 10 * s, -24 * s, 7 * s, 0, tau); c.strokeStyle = '#334338'; c.lineWidth = 2 * s; c.stroke();
    if (st.pulse) {
      glow(c, length, 0, 65 * s, '#ffd76e', .7);
      const points = Array.from({ length: 12 }, (_, i) => { const a = i * tau / 12, r = (i % 2 ? 11 : 31 + hash(Math.floor(st.t * 50) + i) * 25) * s; return [length + Math.cos(a) * r, Math.sin(a) * r]; }); poly(c, '#ffcc65', points); oval(c, '#fff0bc', length, 0, 10 * s, 6 * s);
    }
    c.restore();
    line(c, '#56644c', [[gx - 45 * s, gy + 2 * s], [gx - 72 * s, gy + 70 * s], [gx - 95 * s, h]], 27 * s);
    line(c, '#d1ad89', [[gx - 45 * s, gy + 2 * s], [gx - 23 * s, gy - 12 * s]], 17 * s);
    line(c, '#475640', [[w * .49, h], [gx - 133 * s, gy - 55 * s]], 33 * s);
    oval(c, '#c5a482', gx - 125 * s, gy - 67 * s, 19 * s, 12 * s, -.6);
    for (let j = 0; j < 18; j++) {
      const x = gx + j * 7 * s, y = gy - 6 * s + (j / 18) ** 2 * 54 * s + Math.sin(st.t * 6 + j * .3) * (st.firing ? 3 : 1) * s;
      line(c, '#b5a36e', [[x, y], [x + 10 * s, y + 13 * s]], 4 * s); line(c, '#3d493d', [[x, y + 6 * s], [x + 5 * s, y + 7 * s]], 2 * s);
    }
    if (st.firing) for (let j = 0; j < 5; j++) {
      const u = mod(st.t * 2 + j / 5, 1), x = gx + u * w * .16, y = gy - h * .1 - Math.sin(u * Math.PI) * h * .1 + u * u * h * .24;
      c.save(); c.translate(x, y); c.rotate(u * 10 + j); c.fillStyle = '#c2a260'; c.fillRect(-5 * s, -1.5 * s, 10 * s, 3 * s); c.restore();
    }
    if (st.firing && target) for (let j = 0; j < 4; j++) {
      const u = mod(st.t * 3 + j / 4, 1), tail = Math.max(0, u - .055);
      const a = [muzzle[0] + gun.axis[0] * gun.range * tail, muzzle[1] + gun.axis[1] * gun.range * tail], b = [muzzle[0] + gun.axis[0] * gun.range * u, muzzle[1] + gun.axis[1] * gun.range * u];
      rounds.push([a, b]); line(c, '#ffe1a0', [a, b], 2 * s);
    }
    if (st.bass + st.mid > .22 && target && !target.hit && target.age > -2 && target.age < 0) for (let j = 0; j < 3; j++) {
      const u = mod(st.t * 1.8 + j / 3, 1), tail = Math.max(0, u - .035), end = [w * (.89 + j * .025), h * (.15 + j * .1)];
      line(c, '#ef8565', [[mix(target.x, end[0], tail), mix(target.y, end[1], tail)], [mix(target.x, end[0], u), mix(target.y, end[1], u)]], 1.6 * s);
      if (u > .96) glow(c, end[0], end[1], 13 * s, '#ffc67a', .5);
    }
    if (st.bass + st.mid > .22) for (const crew of targets) {
      const u = (crew.age + 2.1) / 2.3;
      if (u < 0 || u > 1) continue;
      const start = crew.launch, end = [w * .86, -h * .12];
      const point = f => [mix(start[0], end[0], f), mix(start[1], end[1], f) - Math.sin(f * Math.PI) * h * .14];
      c.save(); c.globalAlpha = (1 - u) * .65; c.beginPath();
      for (let j = 0; j <= 20; j++) { const p = point(u * j / 20); if (j) c.lineTo(...p); else c.moveTo(...p); }
      c.strokeStyle = '#d7d0b7'; c.lineWidth = (2 + u * 5) * s; c.stroke(); c.restore();
      const head = point(u), tail = point(Math.max(0, u - .025)); missiles.push({ start, head, age: crew.age });
      glow(c, tail[0], tail[1], 14 * s, '#ffb85a', .6); line(c, '#ffcf7b', [tail, head], 4 * s);
      line(c, '#dfdfca', [head, point(Math.min(1.02, u + .014))], 3 * s);
    }
    if (st.smoke > 0) {
      for (let ribbon = 0; ribbon < 4; ribbon++) {
        c.save(); c.globalAlpha = st.smoke * (.18 - ribbon * .025); c.beginPath();
        for (let j = 0; j <= 24; j++) {
          const u = j / 24, x = muzzle[0] - u * (56 + ribbon * 12) * s + Math.sin(u * 10 - st.t * 2.5 + ribbon) * u * 13 * s;
          const y = muzzle[1] - u * (90 + ribbon * 14) * s + Math.sin(u * 7 + st.t + ribbon) * u * 8 * s;
          if (j) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.strokeStyle = st.form === 'night' ? '#b2c9c5' : '#d6d5c8'; c.lineWidth = (3 + ribbon * 2) * s; c.stroke(); c.restore();
      }
    }
    return { ...gun, rounds, missiles };
  }
  function draw(c, w, h, time, { form = 'jungle', bass = 0, mid = 0, treble = 0, showTitle = true } = {}) {
    if (!palettes[form]) form = 'jungle';
    const st = stateAt(time, form, { bass, mid, treble }), p = palettes[form];
    // Latch fired encounters per canvas: a quieter musical phrase must not revive a hit crew.
    let flight = flights.get(c);
    if (!flight || flight.form !== form || time < flight.time) { flight = { form, time, hits: new Set() }; flights.set(c, flight); }
    flight.time = time;
    for (const encounter of st.encounters) {
      if (encounter.hit || st.firing && encounter.age > -1.5 && encounter.age < 0) flight.hits.add(encounter.at);
      encounter.hit = encounter.age >= 0 && flight.hits.has(encounter.at);
    }
    for (const at of flight.hits) if (st.t - at > 20) flight.hits.delete(at);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(w * .5, h * .5); c.scale(st.camera.zoom, st.camera.zoom); c.translate(-w * st.camera.x, -h * st.camera.y);
    c.save(); c.translate(w * .5, h * .5); c.rotate(st.bank); c.translate(-w * .5 + st.vibration, -h * .5 + Math.sin(st.t * 31)); const terrainTargets = landscape(c, w, h, st, p); c.restore();
    const targets = terrainTargets.map(target => {
      const x = target.x - w * .5 + st.vibration, y = target.y - h * .5 + Math.sin(st.t * 31);
      const lx = target.launch[0] - w * .5 + st.vibration, ly = target.launch[1] - h * .5 + Math.sin(st.t * 31);
      return { ...target, launch: [w * .5 + Math.cos(st.bank) * lx - Math.sin(st.bank) * ly, h * .5 + Math.sin(st.bank) * lx + Math.cos(st.bank) * ly], x: w * .5 + Math.cos(st.bank) * x - Math.sin(st.bank) * y, y: h * .5 + Math.sin(st.bank) * x + Math.cos(st.bank) * y };
    });
    const gun = doorway(c, w, h, st, targets), sourceMuzzle = gun.muzzle;
    c.restore();
    const muzzle = [w * .5 + st.camera.zoom * (sourceMuzzle[0] - w * st.camera.x), h * .5 + st.camera.zoom * (sourceMuzzle[1] - h * st.camera.y)];
    memory(c, w, h, st, true);
    const vignette = c.createRadialGradient(w * .5, h * .45, h * .2, w * .5, h * .5, Math.max(w, h) * .7); vignette.addColorStop(0, '#00000000'); vignette.addColorStop(1, '#03090799'); c.fillStyle = vignette; c.fillRect(0, 0, w, h);
    if (showTitle) { c.fillStyle = '#d4d4b0'; c.globalAlpha = .6; c.textAlign = 'left'; c.font = `${Math.max(10, Math.min(w / 90, h / 65))}px monospace`; c.fillText('DOOR GUNNER', w * .13, h * .045); }
    if (st.strike.title > 0) {
      c.save(); c.globalAlpha = st.strike.title; c.textAlign = 'center';
      let font = Math.min(w * .045, h * .044); c.font = `italic ${font}px Georgia`;
      font *= Math.min(1, w * .8 / c.measureText('I love the smell of napalm').width); c.font = `italic ${font}px Georgia`;
      const shade = c.createLinearGradient(0, h * .08, 0, h * .25); shade.addColorStop(0, '#0b141100'); shade.addColorStop(.5, '#0b1411aa'); shade.addColorStop(1, '#0b141100'); c.fillStyle = shade; c.fillRect(0, h * .08, w, h * .17);
      c.fillStyle = '#f4dbac'; c.shadowColor = '#111a15'; c.shadowBlur = 8;
      c.fillText('I love the smell of napalm', w * .5, h * .15); c.fillText('in the morning', w * .5, h * .15 + font * 1.3); c.restore();
    }
    const screen = point => [w * .5 + st.camera.zoom * (point[0] - w * st.camera.x), h * .5 + st.camera.zoom * (point[1] - h * st.camera.y)];
    c.restore(); return { ...st, scene: form, muzzle, targets, gun: { origin: screen(gun.origin), muzzle, axis: gun.axis }, rounds: gun.rounds.map(round => round.map(screen)), missiles: gun.missiles, weapon: '.50 calibre', incoming: targets.some(target => target.age > -2 && !target.hit) && st.bass + st.mid > .22 };
  }
  return { forms, recipes, cameraAt, stateAt, weaponAt, danceAt, draw };
})();
