window.Masterplans = (() => {
  const chapters = [
    ['rand', 'The Unborrowed Skyline', 17, 'AYN RAND', 'The individual', 'Who builds the city?', '#ffdc85'],
    ['trotsky', 'Permanent Revolution', 17, 'LEON TROTSKY', 'Across borders', 'The revolution in exile', '#ff5943'],
    ['snow', 'Christmas Holding Pattern', 18, 'CHRISTMAS EVE', 'All flights holding', 'A runway in the snow', '#65ffed'],
    ['garden', 'Operation Market Garden', 28, 'SEPTEMBER 1944', 'One road north', 'Short of Arnhem', '#ffe293'],
    ['east', 'The Erased Villages', 20, 'HITLER  /  GENERALPLAN OST', 'Conquest and colonisation', 'Deportation and mass murder', '#ffd6aa'],
  ];
  const forms = [['atlas', 'Vision Masterplans'], ...chapters.map(([id, name]) => [id, name])];
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .6 }));
  const { sin, cos, PI } = Math, tau = PI * 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const frac = x => x - Math.floor(x);
  const dark = '#091923', ivory = '#fff6db';
  let plates;

  function draw(c, width, height, time, { form, bass = 0, mid = 0, treble = 0 } = {}) {
    if (!width || !height) return;
    if (!plates) {
      plates = new Image();
      plates.src = 'vision-masterplans.jpg';
    }
    const t = time / 1000;
    let chapter = chapters.find(row => row[0] === form);
    let elapsed = t % (chapter ? chapter[2] : chapters.reduce((sum, row) => sum + row[2], 0));
    if (!chapter) {
      for (const row of chapters) {
        chapter = row;
        if (elapsed < row[2]) break;
        elapsed -= row[2];
      }
    }
    const [id, name, duration, tag, plan, outcome, accent] = chapter;
    const u = elapsed / duration;
    const unit = Math.min(height / 540, width / 560);
    const w = width / unit, h = height / unit;
    c.save();
    c.scale(unit, unit);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    function line(x, y, X, Y, colour, weight = 1) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y);
      c.strokeStyle = colour; c.lineWidth = weight; c.stroke();
    }
    function circle(x, y, r, colour, weight = 0) {
      c.beginPath(); c.arc(x, y, r, 0, tau);
      if (weight) {
        c.lineWidth = weight; c.strokeStyle = colour; c.stroke();
      } else {
        c.fillStyle = colour; c.fill();
      }
    }
    function label(str, x, y, size, colour, align = 'left', max = w * .87) {
      c.font = 'bold ' + size + 'px Consolas, monospace';
      c.textAlign = align;
      c.fillStyle = colour;
      c.fillText(str, x, y, max);
    }
    function grid(colour, step) {
      for (let x = 0; x < w; x += step) line(x, 0, x, h, colour);
      for (let y = 0; y < h; y += step) line(0, y, w, y, colour);
    }
    function plane(x, y, angle, scale, colour) {
      c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
      c.fillStyle = colour;
      c.fill(new Path2D('M31 0 Q28 -4 12 -4 L-3 -32 L-8 -32 L-4 -4 L-22 -2 L-28 -11 L-31 -11 L-28 0 L-31 11 L-28 11 L-22 2 L-4 4 L-8 32 L-3 32 L12 4 Q28 4 31 0'));
      circle(-6, -31, 1 + treble * 2, '#ff583d');
      circle(-6, 31, 1 + treble * 2, '#71ffd0');
      c.restore();
    }

    function skyline() {
      const reveal = ease((u - .16) * 2);
      c.fillStyle = '#082f4aec';
      c.fillRect(0, 0, w * (1 - reveal), h);
      grid('#abe9ff28', 36);
      for (let i = -7; i <= 7; i++) {
        const x = w / 2 + i * w / 14;
        const top = h * (1 - (.88 - Math.abs(i) * .064 + .08 * sin(i * 42)) * ease(5 * u - Math.abs(i) * .16));
        const half = w / 38;
        c.strokeStyle = accent;
        c.globalAlpha = .85 - reveal * .45;
        c.strokeRect(x - half, top + 44, half * 2, h);
        c.strokeRect(x - half * .6, top + 19, half * 1.2, 25);
        line(x, top + 19, x, top - 23 - 13 * bass, accent, 2);
        circle(x, top - 23 - 13 * bass, 2 + treble * 4, ivory);
        for (let j = 0; j < 19; j++) {
          const y = top + 51 + j * 13;
          if (y < h) line(x - half * .68, y, x + half * .68, y, sin(i + j + t * 3) > .3 ? accent : '#ffffff66', 2);
        }
      }
      c.globalAlpha = 1;
      const edge = w * (1 - reveal);
      line(edge, 0, edge, h, ivory, 3);
      for (let i = 0; i < 10; i++) {
        const x = frac(t * .17 - i * .041) * (w + 500) - 200;
        const y = h * .72 - x * .14;
        c.fillStyle = dark;
        c.fillRect(x, y, (w + 500) * .04, 22);
        for (let j = 0; j < 4; j++) {
          c.fillStyle = accent;
          c.fillRect(x + 4 + j * (w + 500) * .009, y + 4, 6, 9);
        }
      }
    }

    function revolution() {
      const r = 130 + mid * 12 + 40 * sin(PI * u);
      c.save();
      c.translate(w * (.7 - .31 * u), h * .44);
      c.rotate(-.27);
      circle(0, 0, r, '#130f18e6');
      circle(0, 0, r, ivory, 3);
      c.strokeStyle = '#e65335'; c.lineWidth = 1.5;
      for (let i = -4; i <= 4; i++) {
        c.beginPath(); c.ellipse(0, 0, r * Math.abs(sin(i * PI / 9 + t * .34)), r, 0, 0, tau); c.stroke();
        const y = i * r / 5, x = Math.sqrt(r * r - y * y);
        line(-x, y, x, y, '#f26941aa');
      }
      for (let i = 0; i < 12; i++) {
        const a = i * tau / 12;
        const length = r * (.48 + 1.42 * ease(3 * u - i * .08)) * (1 - .85 * ease((u - .68) * 4));
        c.save(); c.rotate(a);
        line(0, 0, length, 0, '#f52119', 5 + bass * 6);
        c.translate(length, 0);
        c.fillStyle = ivory; c.fill(new Path2D('M19 0 L-7 -10 L-3 0 L-7 10Z'));
        c.restore();
      }
      circle(0, 0, 26 + 10 * bass, '#f42c17');
      c.restore();
      c.save(); c.rotate(-.22);
      c.fillStyle = '#d62315';
      c.fillRect(-10, h * .34, w * .48, 46);
      label(u < .7 ? 'РЕВОЛЮЦИЯ' : 'ИЗГНАНИЕ', 16, h * .34 + 35, 34, ivory);
      c.restore();
    }

    function airport() {
      const x = w * .32, y = h * .42, r = Math.min(w * .29, h * .32);
      circle(x, y, r, '#001e28d9');
      for (let n = 1; n <= 4; n++) circle(x, y, r * n / 4, '#73ffcd99', 1);
      const angle = t * 1.8;
      c.fillStyle = '#69ffd534';
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, angle - .9, angle); c.fill();
      line(x, y, x + r * cos(angle), y + r * sin(angle), accent, 2);
      for (let i = 0; i < 7; i++) {
        const a = t * .42 + i * 2.4, radius = r * (.44 + .072 * i);
        const X = x + radius * cos(a), Y = y + radius * sin(a);
        circle(X, Y, 3 + mid * 3, accent);
        label('V' + (32 + i), X + 6, Y - 5, 13, ivory);
      }
      for (let i = 0; i < 3; i++) {
        const p = frac(u * 1.45 + i * .32);
        plane(w * (.85 - .55 * p), h * (.12 + .59 * p), 2.35, .29 + 2.1 * (1 - p) ** 3, '#040e22');
      }
      for (let i = 0; i < 190; i++) {
        const X = frac(i * .647 + t * .29) * w, Y = frac(i * .431 + t * .52) * h;
        line(X, Y, X + 4 + treble * 10, Y + 10, '#eafcff99', 1 + i % 2);
      }
      if (u > .58) {
        for (let i = 0; i < 28; i++) {
          const p = frac(t * .81 + i / 28) ** 2;
          for (const side of [-1, 1]) circle(w * (.32 + p * side * .28), h * (.64 + p * .39), 1 + p * 7 + bass * 2, '#ffb34e');
        }
      }
    }

    function garden() {
      c.fillStyle = '#d1c396'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 380; i++) {
        c.fillStyle = ['#73845642', '#feecb340', '#93664724'][i % 3];
        c.fillRect(frac(i * .811) * w, frac(i * .3217) * h, 22 + 35 * sin(i), 23 + i % 53);
      }
      grid('#46402936', 39);
      const red = '#ac2f1e', blue = '#135273';
      const pts = [[-.18,.93,''],[-.14,.72,'Eindhoven'],[-.11,.61,'Son'],[.01,.46,'Grave'],[.11,.33,'Nijmegen'],[.05,.15,'Arnhem']]
        .map(([x,y,n]) => [w * (.5 + x), h * y, n]);
      function point(f) {
        const i = Math.min(4, Math.floor(f)), a = pts[i], b = pts[i+1];
        return [a[0] + (b[0]-a[0]) * (f-i), a[1] + (b[1]-a[1]) * (f-i)];
      }
      const built = ease((u - .32) / .16);
      const actual = u < .32 ? 1.83 * ease(u / .32) : 1.83 + 2.64 * ease((u - .48) / .41);
      c.save();
      const magnify = 1 + .17 * sin(PI * built) + .32 * ease((u - .74) * 5);
      const [cx, cy] = point(actual);
      c.translate(cx, cy); c.scale(magnify, magnify); c.translate(-cx, -cy);
      for (let i = 2; i < 6; i++) {
        const [x,y] = pts[i];
        c.beginPath();
        for (let j = -5; j <= w + 10; j += 5) c.lineTo(j, y + 9 * sin((j-x) * .029) + 6 * sin((j-x) * .064));
        c.strokeStyle = '#578794'; c.lineWidth = i === 2 ? 7 : 12; c.stroke();
        label(['CANAL','MAAS','WAAL','LOWER RHINE'][i-2], w * .78, y - 14, 12, blue);
      }
      for (let i = 1; i < 6; i++) {
        const [x,y,n] = pts[i], [X,Y] = pts[i-1];
        line(X, Y, x, y, '#5e493a', 9);
        line(X, Y, x, y, '#fae5ad', 5);
        const dir = i % 2 ? -1 : 1;
        label(n, x + dir * 22, y - 12, 18, dark, dir > 0 ? 'left' : 'right');
        circle(x, y, 7, ivory); circle(x, y, 6, red, 2);
      }
      c.setLineDash([6,6]);
      for (let i = 0; i < 5; i++) {
        const [x,y] = pts[i], [X,Y] = point(i + clamp(u * 9 - i));
        line(x + 13, y, X + 13, Y, red, 3);
      }
      c.setLineDash([]);
      const [sx,sy] = pts[2];
      c.fillStyle = '#578794'; c.fillRect(sx - 10, sy - 7, 20, 14);
      for (let j = 0; j < 5 * built; j++) {
        const y = sy + 15 - j * 6;
        line(sx - 9,y,sx + 9,y - 6, dark,2);
        line(sx + 9,y,sx - 9,y - 6, dark,2);
        for (const side of [-9,9]) line(sx + side,y,sx + side,y - 6,dark,2);
      }
      if (u > .27 && u < .58) label('BAILEY  /  ' + Math.round(built * 100) + '%', sx + 20, sy + 18, 14, red);
      for (let i = 0; i < 16; i++) {
        const f = actual - i * .112;
        if (f < 0) continue;
        const [x,y] = point(f);
        c.fillStyle = blue; c.fillRect(x-5,y-6,10,12);
        line(x-3,y-3,x+3,y-3,ivory,2);
      }
      for (let i = 0; i < 3; i++) {
        const [x,y] = pts[5-i];
        const p = u * 2.3 - i * .16 - (u > .58 ? 1.32 : 0);
        for (let j = 0; j < 5; j++) {
          const X = x + (p - .47) * w * 1.65 - j * 26;
          if (X > -40 && X < w + 50) plane(X,y + j * 12 - 48, -.12, .53, dark);
        }
        for (let j = 0; j < 12; j++) {
          const a = (p - .4 - j * .019) * 2.6;
          if (a < 0 || a > 1) continue;
          c.save();
          c.translate(x - 100 + j * 16 + 8 * sin(5 * t + j), y - 89 + a * 113);
          c.scale(1 - .63 * a, 1 - .63 * a);
          c.fillStyle = ivory; c.beginPath(); c.arc(0,0,13,PI,tau); c.fill();
          c.strokeStyle = dark; c.lineWidth = 1.3; c.stroke();
          for (let k = -1; k <= 1; k++) line(k*13,0,0,17,dark);
          circle(0,18,3,dark);
          c.restore();
        }
      }
      circle(cx,cy,12 + bass * 8,blue,2);
      circle(pts[5][0],pts[5][1],18 + 10 * sin(t * 3) ** 2,red,3);
      if (u > .8) {
        const bracket = cx + 46;
        line(bracket,pts[5][1],bracket,cy,red,2);
        for (const y of [pts[5][1],cy]) line(bracket-5,y,bracket+5,y,red,2);
        label('GAP',bracket+9,(pts[5][1]+cy)/2+4,13,red);
      }
      c.restore();
      c.fillStyle = dark; c.fillRect(w - 208, h * .65, 185, 71);
      label('MARKET  /  AIR', w-196, h*.65+20, 14, ivory);
      label('GARDEN  /  XXX CORPS', w-196, h*.65+41, 14, '#83d7ff');
      label('PLAN  - - - - -', w-196, h*.65+61, 14, '#ff7965');
    }

    function east() {
      // Schematic west-to-east axis, giving way to the people beneath the plan.
      const clear = ease((u - .56) / .35);
      c.save();
      c.globalAlpha = 1 - clear;
      c.fillStyle = '#141415b8'; c.fillRect(0,0,w,h);
      grid('#fff4dd30', 42);
      const places = [[.12,.47,'BERLIN'],[.32,.42,'WARSAW'],[.5,.32,'MINSK'],[.55,.61,'KYIV'],[.81,.25,'MOSCOW']];
      for (const [x,y,n] of places) {
        circle(w*x,h*y,5,ivory);
        label(n,w*x,h*y-16,16,ivory,'center');
      }
      for (const [x,y] of places.slice(1)) {
        const p = ease(u * 2.2);
        line(w*.12,h*.47,w*(.12+(x-.12)*p),h*(.47+(y-.47)*p),'#cf352bbd',5);
      }
      for (let i = 0; i < 65; i++) {
        const x = .27 + frac(i * .618034)*.61, y = .2 + frac(i*.414214)*.52;
        if (u * 1.6 < x) continue;
        const X = x*w, Y = y*h;
        line(X-6,Y-6,X+6,Y+6,'#ed4e38',2);
        line(X-6,Y+6,X+6,Y-6,'#ed4e38',2);
      }
      c.restore();
      for (let i = 0; i < 78; i++) {
        circle(w*frac(i*.719+t*.018),h*frac(i*.281+t*.056),.6+frac(i*.39)*2,'#fff6de99');
      }
    }

    c.fillStyle = dark; c.fillRect(0,0,w,h);
    if (id === 'garden') garden();
    else {
      if (plates.naturalWidth) {
        const plate = ['rand','trotsky','snow','east'].indexOf(id);
        const pw = plates.naturalWidth/2, ph = plates.naturalHeight/2;
        const z = Math.max(w/pw,h/ph) * (1.05 + .26 * sin(PI*u) + .025*bass);
        const sw = w/z, sh = h/z;
        c.drawImage(plates, (plate%2)*pw + (pw-sw)*(.5+.18*sin(t*.4)),
          Math.floor(plate/2)*ph + (ph-sh)*.5, sw, sh, 0,0,w,h);
      }
      if (id === 'rand') skyline();
      if (id === 'trotsky') revolution();
      if (id === 'snow') airport();
      if (id === 'east') east();
    }
    const shade = c.createLinearGradient(0,h-172,0,h);
    shade.addColorStop(0,'transparent'); shade.addColorStop(.44,'#060d18c7'); shade.addColorStop(1,'#060d18f2');
    c.fillStyle = shade; c.fillRect(0,h-172,w,172);
    const x = w * .05;
    line(x,h-107,x+56+mid*35,h-107,accent,3);
    label(tag,x+102,h-102,16,accent);
    c.fillStyle = ivory; c.font = 'bold 34px Georgia, serif';
    c.fillText(name,x,h-62,w*.9);
    label(u < .66 ? plan : outcome,x,h-32,18,ivory);
    c.fillStyle = accent; c.fillRect(0,h-4,w*u,4);
    if (t > .6) {
      c.globalAlpha = ease(1 - Math.min(elapsed,duration-elapsed)/.44);
      c.fillStyle = dark; c.fillRect(0,0,w,h);
    }
    c.restore();
  }
  return { forms, recipes, draw };
})();
