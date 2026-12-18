window.Tattoos = (() => {
  // Focus points in the illustrated plates: eyes, ink, detail, parting glance.
  const plates = [
    ['peony', 'Velvet & Thorns', '#ff9565', [523, 83], [411, 302], [328, 330], [546, 147]],
    ['dragon', 'Jade Current', '#52fff0', [609, 89], [433, 179], [376, 336], [573, 151]],
    ['wings', 'The Violet Hour', '#e3a1ff', [306, 74], [489, 311], [458, 374], [281, 145]],
    ['sun', 'A Private Eclipse', '#ffdc7f', [482, 167], [358, 281], [181, 258], [535, 266]],
  ];
  const forms = [['gallery', 'After Hours'], ...plates.map(([id, title]) => [id, title])];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .6 }));
  const { sin, cos, PI } = Math, tau = PI * 2;
  const frac = x => x - Math.floor(x);
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const mix = (a, b, p) => a + (b - a) * p;
  let image;
  function oval(c, x, y, rx, ry, angle, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, tau);
    c.fillStyle = fill;
    c.fill();
  }
  function glow(c, x, y, r, colour, opacity) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, colour);
    light.addColorStop(1, colour + '00');
    c.save();
    c.globalAlpha *= opacity;
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  function star(c, x, y, r) {
    c.fillStyle = '#fff6cc';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const d = i % 2 ? r * .16 : r;
      c.lineTo(x + cos(i * PI / 4) * d, y + sin(i * PI / 4) * d);
    }
    c.fill();
  }
  function peony(c, t, b, m, h) {
    glow(c, 411, 302, 65 + b * 38, '#ff3820', .32 + b * .54);
    for (let i = 0; i < 27; i++) {
      const p = frac(i * .618 + t * .13), a = i * 2.4 + p * 1.2;
      const r = (12 + p * 129) * (1 + b * .09);
      c.save();
      c.globalAlpha *= sin(p * PI) * (.44 + m * .42);
      c.translate(411 + cos(a) * r, 302 + sin(a) * r - p ** 3 * 136);
      c.rotate(a + .42 * sin(t + i));
      c.scale(.34 + p, .27 + p * .55);
      c.fillStyle = i % 2 ? '#f22847' : '#ff6049';
      c.beginPath();
      c.moveTo(-12, 0);
      c.bezierCurveTo(9, -17, 24, -10, 17, 0);
      c.bezierCurveTo(20, 13, 7, 12, -12, 0);
      c.fill();
      oval(c, 4, -3, 10, .7, -.16, '#ffd88d');
      c.restore();
    }
    star(c, 419, 145, 3 + 13 * h);
  }
  const spine = [[516,408],[469,367],[374,391],[395,325],[436,285],[347,259],[282,206],[282,144],[325,119],[377,133],[438,169]];
  function dragon(c, t, b, m, h) {
    for (let i = 0; i < 100; i++) {
      const u = frac(t * .22 - i * .006) * (spine.length - 1);
      const n = Math.floor(u), p = u - n;
      const x = mix(spine[n][0], spine[n+1][0], p), y = mix(spine[n][1], spine[n+1][1], p);
      const a = 1 - i / 100;
      oval(c, x, y + 4 * sin(t * 4 + u * 2), 2 + 5 * a, 2 + m * 4, 0, 'rgba(25,240,225,' + a * .38 + ')');
      if (!(i % 10)) star(c, x, y, 6 * a * (1 + h));
    }
    glow(c, 441, 169, 16 + 17 * b, '#ffb522', .82);
    star(c, 441, 169, 4 + b * 8);
    for (let i = 0; i < 52; i++) {
      const p = frac(t * .41 + i * .391);
      const x = 465 + p * 212, y = 216 + p * (92 * sin(i * 19) + 32 * sin(t + p * 6));
      oval(c, x, y, 6 * (1 - p), 1.2, -.15, i % 2 ? '#ffae57' : '#77ede6');
    }
  }
  function wings(c, t, b, m, h) {
    glow(c, 490, 311, 81, '#8e33f4', .3 + b * .55);
    for (let i = 0; i < 6; i++) {
      const p = i ? frac(i * .232 + t * .108) : 0;
      c.save();
      c.translate(491 - p * 293 + 53 * p * sin(t + i), 313 - p * 336);
      c.rotate(-.27 + p * sin(t + i));
      c.globalAlpha *= i ? sin(p * PI) * .79 : .56;
      const scale = i ? .13 + .36 * p : 1;
      for (const dir of [-1, 1]) {
        c.save();
        c.scale(dir * scale * (.65 + .33 * sin(t * 5 + i) + .17 * m), scale);
        for (let j = 0; j < 5; j++) {
          const a = -.84 + j * .44, r = (j ? 29 : 41) * (1 + h * .11);
          oval(c, r * cos(a), r * sin(a), r, 9, a, j % 2 ? '#9756ff' : '#e35cf7');
          oval(c, 1.7 * r * cos(a), 1.7 * r * sin(a), 4, 2, a, '#ffdaa7');
        }
        c.restore();
      }
      c.restore();
    }
    star(c, 505, 183, 3 + 10 * h);
  }
  function eclipse(c, t, b, m, h) {
    glow(c, 358, 281, 76 + 28 * b, '#ffad23', .31 + b * .5);
    for (let i = 0; i < 48; i++) {
      const a = i * tau / 48, r = 43 + 22 * (1 + sin(a * 6 + t * 2)) * (m + .24);
      oval(c, 358 + r * cos(a), 281 + r * .84 * sin(a), r - 36, .86, a, '#ffcd68');
    }
    for (let j = 0; j < 3; j++) {
      const a = t * (.66 + j * .12) + j * 2;
      const x = 358 + (110 + j * 41) * cos(a), y = 281 + 35 * sin(a) + .1 * (x - 358);
      glow(c, x, y, 13, '#ffbf56', .8);
      star(c, x, y, 4 + 8 * h);
    }
    star(c, 700, 201, 5 + 13 * h);
    star(c, 131, 244, 4 + 10 * b);
  }

  function draw(c, w, h, time, { form, bass = 0, mid = 0, treble = 0 } = {}) {
    if (!w || !h) return;
    if (!image) {
      image = new Image();
      image.src = 'tattoos.jpg';
    }
    const t = time / 1000, cycle = t / 21, turn = Math.floor(cycle), u = frac(cycle);
    const fixed = plates.findIndex(([id]) => id === form);
    const dissolve = ease((u - .86) / .14);
    c.save();
    c.fillStyle = '#160918';
    c.fillRect(0, 0, w, h);
    if (image.naturalWidth) {
      for (let pass = 0; pass <= 1; pass++) {
        if (pass && !dissolve) break;
        const index = fixed < 0 ? (turn + pass) % plates.length : fixed;
        const [, , colour, gaze, ink, detail, lips] = plates[index];
        const p = (u - pass + .14) / 1.14;
        const alt = fixed >= 0 && (turn + pass) % 2;
        const track = alt ? [detail, lips, ink, gaze, detail] : [gaze, ink, detail, ink, lips];
        const q = p * 4, n = Math.floor(q), f = ease(frac(q));
        const x = mix(track[n][0], track[n+1][0], f);
        const y = mix(track[n][1], track[n+1][1], f);
        const push = sin(PI * p) ** 2;
        const zoom = 1.05 + push * (alt ? .59 : .91) + .029 * bass + .016 * sin(t * 1.7);
        const scale = Math.max(w / 818, h / 452) * zoom;
        const left = Math.max(w - 827 * scale, Math.min(-9 * scale, w / 2 - x * scale));
        const top = Math.max(h - 461 * scale, Math.min(-9 * scale, h / 2 - y * scale));
        c.save();
        c.translate(left, top);
        c.scale(scale, scale);
        c.globalAlpha = pass ? dissolve : 1;
        const pw = image.naturalWidth / 2, ph = image.naturalHeight / 2;
        c.drawImage(image, index % 2 * pw, (index >> 1) * ph, pw, ph, 0, 0, 836, 470);
        c.globalCompositeOperation = 'screen';
        c.globalAlpha *= (.26 + .74 * push) * (pass ? 1 : 1 - dissolve);
        [peony, dragon, wings, eclipse][index](c, t, bass, mid, treble);
        for (let i = 1; i < 69; i++) {
          const a = frac(i * .663 + t * .046);
          const X = 836 * frac(i * .618 + .031 * sin(t * .6 + i));
          const Y = 470 * (1 - a);
          const r = sin(PI * a) * (1 + 1.6 * treble);
          oval(c, X, Y, r, r, 0, colour);
          if (i % 8 === 0) star(c, X, Y, r * 3);
        }
        c.restore();
      }
    }
    c.restore();
  }
  return { forms, recipes, draw };
})();
