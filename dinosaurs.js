window.Dinosaurs = (() => {
  const forms = [
    ['ages', 'The Lost World'], ['herd', 'Emerald Migration'], ['hunt', 'The Straggler'],
    ['plumes', 'Electric Courtship'], ['nest', 'First Breath'], ['flight', 'Pterodactyl Coast'],
    ['eye', 'Eye of the Tyrant'],
  ];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .6 }));
  const { sin, cos, PI } = Math;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const frac = x => x - Math.floor(x);
  const ink = '#161529', bone = '#fff2bd';
  const skins = [
    ['#aed670', '#338575', '#103342'], ['#ffbd5b', '#d65728', '#401739'],
    ['#80fffa', '#4063b2', '#1b1447'], ['#ffcd94', '#ba496d', '#351841'],
    ['#fff8a5', '#789b42', '#283444'], ['#fee768', '#9d342a', '#2f1222'],
  ];
  let atlas;

  function draw(c, w, h, time, { form, bass = 0, mid = 0, treble = 0 } = {}) {
    if (!w || !h) return;
    if (!atlas) {
      atlas = new Image();
      atlas.src = 'dinosaurs.jpg';
    }
    const t = time / 1000, duration = 16, u = (t % duration) / duration;
    const mode = forms.findIndex(([id]) => id === form);
    const scene = mode > 0 ? mode : 1 + Math.floor(t / duration) % 6;
    const plate = [0, 0, 1, 2, 0, 3, 2][scene];
    const s = Math.min(w / 860, h / 540);
    const oval = (x, y, a, b, colour, angle = 0) => {
      c.fillStyle = colour;
      c.beginPath();
      c.ellipse(x, y, a, b, angle, 0, 2 * PI);
      c.fill();
    };
    function shape(d, colour, outline = 0) {
      const path = new Path2D(d);
      c.fillStyle = colour;
      c.fill(path);
      if (outline) {
        c.lineWidth = outline;
        c.strokeStyle = ink;
        c.stroke(path);
      }
    }
    function colourRamp(colours, y1, y2) {
      const g = c.createLinearGradient(0, y1, 0, y2);
      colours.forEach((v, i) => g.addColorStop(i / (colours.length - 1), v));
      return g;
    }
    function eye(x, y, radius, colour, close = false) {
      c.save();
      c.translate(x, y);
      c.scale(radius, radius);
      oval(0, 0, 1.65, 1.24, ink);
      c.scale(1, 1 - .95 * Math.pow(Math.max(0, cos(t * 1.47)), 110));
      c.shadowColor = colour;
      c.shadowBlur = (close ? 35 : 5) * (1 + bass);
      oval(0, 0, 1.22, 1, colour);
      c.shadowBlur = 0;
      if (close) {
        c.save();
        for (let j = 0; j < 108; j++) {
          c.rotate(PI / 54);
          oval(.7, 0, .24 + .12 * sin(j * 7 + t * 3) + .08 * treble, .014,
            j % 3 ? '#6d260f94' : '#fffbc9c9');
        }
        c.restore();
      }
      oval(.12 * sin(t * 2), 0, .17 + bass * .27, .96, '#09071b');
      oval(-.36, -.43, .23, .14, '#fffdf0', -.45);
      oval(.52, .31, .08, .08, bone);
      c.restore();
    }

    function flyer(x, y, size, phase, facing = 1) {
      c.save();
      c.translate(x, y);
      c.scale(size * facing, size);
      c.rotate(.16 * sin(phase * .43));
      for (const side of [-1, 1]) {
        c.save();
        c.scale(1, side * (.72 + .6 * sin(phase) + mid * .23));
        shape('M-28 4 Q-12 38 -65 101 L22 42 L11 0Z', side < 0 ? '#632346' : '#281935', 2);
        shape('M-22 8 Q-12 42 -55 91 L14 42Z', colourRamp(['#ef9053', '#762444'], 5, 85));
        shape('M-22 7 L16 42 L-40 68 L9 42Z', '#ffc87c88');
        c.restore();
      }
      shape('M-56 -10 L-22 -8 Q-12 -17 22 -6 L5 -29 L36 -15 L82 1 L36 -3 Q13 14 -26 6 L-58 14 L-32 0Z', ink);
      shape('M10 -25 L37 -14 L76 0 L32 -7Z', '#f8ae55');
      oval(32, -11, 2, 2, bone);
      c.restore();
    }

    function plumage(phase) {
      const spread = .77 + .26 * sin(phase) + mid * .4;
      for (let i = -10; i <= 10; i++) {
        c.save();
        c.translate(-30, -9);
        c.rotate(-.93 + i * .092 * spread + .045 * sin(t * 7 + i));
        const l = 117 + 23 * cos(i / 4) + 10 * bass;
        const hue = 166 + i * 10 + 64 * sin(t);
        oval(0, -l / 2, 9, l / 2, 'hsl(' + hue + ',85%,43%)');
        oval(0, -l / 2, .8, l / 2, '#fff8cee0');
        oval(0, 12 - l, 6, 10, '#ffb741');
        oval(0, 12 - l, 4, 7, ink);
        oval(0, 12 - l, 2, 4 + treble * 2, '#80fffc');
        c.restore();
      }
    }

    // Hip is the origin. Head and legs pivot independently of the swaying tail.
    function animal(kind, x, y, size, skin, phase, stride = 1, dip = 0, facing = 1, fall = 0) {
      const rex = kind === 'rex', long = kind === 'long', feather = kind === 'feather';
      const [light, main, dark] = skins[skin];
      c.save();
      c.translate(x, y);
      c.scale(size * facing, size);
      oval(0, 0, 100, 8, '#09092260');
      c.translate(0, -72 + 4 * sin(phase * 2) * stride + fall * 52);
      c.rotate(fall * .25);
      const hide = colourRamp([light, main, dark], -38, 35);
      function leg(x0, side) {
        const swing = sin(phase + side * PI + (x0 > 0 ? PI : 0)) * stride;
        c.save();
        c.translate(x0, 4);
        c.rotate(swing * .44 - fall * 1.32);
        shape('M-15 -9 Q-19 9 1 32 L-8 64 L-6 69 L21 69 Q20 63 5 61 L15 28 L16 -5Z', side ? dark : hide, 1.3);
        if (!side) oval(18, 67, 5, 2, bone, .2);
        c.restore();
      }
      leg(-23, 1);
      if (!rex && !feather) leg(35, 1);
      c.save();
      c.rotate(.07 * sin(phase) - dip * .23);
      shape('M-7 -32 C-86 -32 -99 -1 -189 -26 Q-117 12 -20 16Z', hide, 1.4);
      c.restore();
      if (feather) plumage(phase);
      if (kind === 'stego') {
        for (let i = -5; i <= 4; i++) {
          const a = 1 - .028 * i * i;
          c.save();
          c.translate(15 * i, -30 * a);
          c.scale(a, a);
          shape('M-10 4 L-17 -17 L-10 -34 L5 -25 L10 3Z', '#e96532', 2);
          c.restore();
        }
      }
      oval(0, -2, 64, 36, hide);
      oval(5, 16, 48, 14, '#ffdc883f');
      for (let i = -5; i <= 5; i++) {
        oval(i * 10, -20 + i * i * .44, 3, 14 - i * i * .34, dark, -.25);
        oval(i * 10 + 4, -1 + 4 * sin(i), 2.4, 2, light);
      }
      leg(-24, 0);
      if (!rex && !feather) leg(34, 0);
      else shape('M34 1 L50 18 L67 10 L62 19 L70 15 L57 25 L29 13Z', main, 1);
      c.save();
      c.translate(39, -10);
      c.rotate(dip + .065 * sin(phase));
      if (long) {
        shape('M-8 -18 C62 -20 18 -167 98 -151 L99 -136 C55 -151 99 32 -9 33Z', hide);
        c.translate(104, -144);
      } else {
        shape('M-9 -16 Q15 -48 60 -34 L62 -7 L2 31Z', hide);
        c.translate(55, -24);
      }
      if (rex) {
        c.save();
        c.translate(-9, 6);
        c.rotate(.15 + .46 * (1 + sin(phase * 1.5)) / 2 + mid * .25);
        shape('M-5 -3 L65 -2 Q64 20 24 15 L-5 8Z', main, 2);
        shape('M0 0 Q33 12 57 1Z', '#ff546b');
        c.restore();
        shape('M-27 4 Q-32 -36 2 -31 L45 -24 Q66 -20 59 6 L8 3Z', hide, 2);
        for (let j = 0; j < 8; j++) {
          c.save();
          c.translate(5 + j * 7, 3 + j * .35);
          shape('M0 0 L3 9 L6 0Z', bone);
          c.restore();
        }
        oval(50, -9, 3, 2, ink);
        eye(0, -13, 6, scene === 6 ? 'hsl(' + (35 + 145 * u + 20 * bass) + ',98%,58%)' : '#ffcc35', scene === 6);
      } else {
        if (kind === 'horn') {
          oval(-13, -5, 17, 40, dark, -.32);
          oval(-12, -6, 12, 32, main, -.32);
          shape('M-6 -9 L34 -33 L7 -4 M18 -1 L34 -16 L31 4Z', bone, 1);
        }
        if (feather) shape('M-6 4 Q-55 -41 -22 -23 L-33 -42 L5 -8Z', '#ff386c');
        oval(6, 0, 24, 14, main);
        oval(24, 4, 13, 8, light);
        oval(30, 2, 2, 1, ink);
        eye(3, -4, 4, '#ffee90');
      }
      c.restore();
      c.restore();
    }

    c.save();
    c.lineJoin = 'round';
    c.fillStyle = '#09122a';
    c.fillRect(0, 0, w, h);
    const zoom = scene === 6 ? ease((u - .1) / .32) * ease((.95 - u) / .27) : 0;
    const camera = 1 + .08 * sin(PI * u) + bass * .018;
    c.translate(w / 2, h / 2);
    c.scale(camera, camera);
    c.translate(-w / 2, -h / 2);
    let craterX = 0, craterY = 0;
    if (atlas.naturalWidth) {
      const pw = atlas.naturalWidth / 2, ph = atlas.naturalHeight / 2;
      const scale = 1.09 * Math.max(w / pw, h / ph);
      const sw = w / scale, sh = h / scale;
      const dx = (pw - sw) * (.5 + .21 * sin(t * .29)), dy = (ph - sh) * .52;
      craterX = (.7 * pw - dx) * scale;
      craterY = (.34 * ph - dy) * scale;
      c.drawImage(atlas, (plate % 2) * pw + dx, (plate >> 1) * ph + dy, sw, sh, 0, 0, w, h);
    }
    const p = t * 3;
    for (let i = 0; i < (scene === 5 ? 13 : 4); i++) {
      const f = frac(t * .05 + i * .193);
      flyer((1.24 * f - .12) * w, (.18 + .09 * sin(i * 19 + t * .6) + .014 * i) * h,
        s * (.13 + .045 * (i % 5)), p + i);
    }
    for (let i = 0; i < 80; i++) {
      const a = frac(i * .317 + t * .34);
      if (plate === 1) {
        oval(craterX + a * s * 295 * sin(i * 42), craterY + s * (410 * a * a - (240 + 85 * sin(i) + bass * 75) * a),
          s * 2, s * (2 + 5 * treble), '#ffdf76');
      } else {
        const radius = (.4 + treble + Math.abs(sin(t * 2 + i))) * s;
        oval(w * frac(i * .618 + t * .016), h * frac(i * .347 - t * .038 + 10), radius, radius, plate === 2 ? '#79fff4' : '#ffeb9e');
      }
    }

    if (scene === 1) {
      for (let i = 0; i < 8; i++) {
        const x = w * (frac(u * .62 + i * .39) * 1.6 - .3);
        animal(['long', 'horn', 'stego'][i % 3], x, h * (.65 + i * .033), s * (.63 + i * .112), [0, 4, 3][i % 3], p + i, .65, .21 * sin(t + i));
      }
    } else if (scene === 2) {
      const catchUp = ease((u - .16) / .43), fall = ease((u - .57) / .1);
      const run = t * 9, speed = 1 - fall;
      for (let i = 0; i < 4; i++) {
        animal(i % 2 ? 'horn' : 'stego', w * (.42 + i * .2 + u * 1.68), h * (.63 + i * .039), .86 * s, 4, run + i);
      }
      const target = w * (.44 + .16 * sin(PI * u));
      const feeding = .88 * fall;
      animal('rex', target - s * (440 - catchUp * 255), h * .72, s * 1.27, 5, run + 2, speed, feeding * .7);
      animal('horn', target, h * .81, s * 1.03, 0, run, speed, .13, 1, fall);
      for (let i = 0; i < 2; i++) {
        const side = i ? -1 : 1;
        const x = target - side * s * (i ? 570 - catchUp * 363 : 520 - catchUp * 304);
        animal('rex', x, h * (.85 + .045 * i), s * 1.53, i ? 5 : 1, run + i * 4, speed,
          .12 * catchUp + feeding * (.55 + .22 * sin(t * 6 + i * 3)), side);
      }
      for (let i = 0; i < 60; i++) {
        const a = frac(t * 1.9 + .173 * i);
        oval(target + s * (a * 115 * sin(i * 7) - 60 * speed), h * .82 - s * a * (1 - a) * (180 + mid * 190),
          s * (1 - a) * 5, s * 3, fall > .5 ? '#ac2421' : '#ffc45b99');
      }
    } else if (scene === 3) {
      for (const dir of [-1, 1]) {
        const sway = sin(t * 2 + dir);
        animal('feather', w / 2 - dir * s * (190 + 27 * sway), h * .78 - s * 26 * Math.max(0, sway),
          s * 1.37, dir === 1 ? 2 : 3, p + dir, .42, .38 * sway, dir);
      }
    } else if (scene === 4) {
      const rise = ease((u - .19) * 4);
      animal('long', w / 2 - 300 * s, h * .81, 1.47 * s, 0, p * .45, .05, .7 + .18 * sin(t * .91));
      c.save();
      c.translate(w / 2 + 66 * s, h * .82);
      c.scale(s, s);
      oval(0, 0, 155, 32, '#52352a');
      for (let i = -1; i <= 1; i++) {
        const x = i * 79;
        if (!i && rise > 0) {
          c.save();
          c.translate(100 * rise, 57 * rise);
          c.rotate(rise * 1.3);
          shape('M-34 -39 Q-26 -115 30 -40 L9 -24 L-5 -43 L-16 -23Z', bone);
          c.restore();
          continue;
        }
        oval(x, -32, 32, 44, colourRamp([bone, '#bb8357'], -61, 8), i * .23);
        for (let j = 0; j < 11; j++) oval(x + 21 * sin(j * 9), -33 + 26 * cos(j * 4), 3, 2, '#81503094');
      }
      if (rise > 0) animal('long', 0, -12, .46 * rise, 4, p, .08, .25 * sin(t * 2), -1);
      shape('M-34 -39 L-16 -23 L-5 -43 L9 -24 L27 -40 Q36 10 0 11 Q-33 10 -34 -39', '#efd792');
      for (let i = 0; i < 40; i++) oval(130 * sin(i * 4), 14 + 9 * cos(i), 29, 3, i % 2 ? '#ab7037' : '#624121', .44 * sin(i));
      c.restore();
    } else if (scene === 5) {
      for (let i = 0; i < 3; i++) {
        const f = frac(u + i / 3), dir = i === 1 ? -1 : 1;
        flyer(w * (.5 + dir * (f - .5) * 1.8), h * (.53 + .15 * sin(f * 6 + i)),
          s * (.42 + 2.15 * sin(PI * f) ** 4), t * 3.7 + i, dir);
      }
    } else {
      // Follow the moving socket through the entire pull-in, including the head tilt.
      const tilt = .065 * sin(p);
      const size = s * 2.25;
      const x = w * .36, y = h * .8;
      const ex = x + size * (39 + 55 * cos(tilt) + 37 * sin(tilt));
      const ey = y + size * (-82 + 55 * sin(tilt) - 37 * cos(tilt));
      const magnify = 1 + zoom * Math.min(w, h) / (size * 15);
      c.translate((w / 2 - ex) * zoom + ex, (h / 2 - ey) * zoom + ey);
      c.scale(magnify, magnify);
      c.translate(-ex, -ey);
      animal('rex', x, y, size, 2, p, 0);
    }
    c.restore();
    const veil = ease(1 - Math.min(u, 1 - u) * 32);
    if (veil && t > 1) {
      c.save();
      c.globalAlpha = veil;
      c.fillStyle = ink;
      c.fillRect(0, 0, w, h);
      c.restore();
    }
  }
  return { forms, recipes, draw };
})();
