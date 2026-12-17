window.Russia = (() => {
  // Plate, date, title, caption, horizontal point of interest.
  const crown = [
    [0, '9th–11th centuries', 'The rivers of Rus', 'Varangian sails on the routes to Kyiv and Byzantium', .35],
    [1, '1547', 'Ivan IV', 'From Caesar to Tsar  /  The crown of Muscovy', .56],
    [2, '1703', 'Peter the Great', 'A new capital rises on the Neva', .32],
    [2, '1762–1796', 'Catherine the Great', 'The Winter Palace  /  Enlightenment and empire', .73],
    [3, '1812', 'The long retreat', 'Napoleon’s army leaves Moscow', .46],
  ];
  const frontier = [
    [4, '1853–1856', 'The Crimean War', 'Sevastopol under siege', .27],
    [5, '19th century', 'The Great Game', 'Russia conquers Central Asia  /  Rivalry with Britain', .58],
    [6, '1905', 'Tsushima', 'Japan defeats the Russian fleet', .44],
    [7, '1905', 'The first revolution', 'Strikes across the empire  /  Nicholas II concedes a Duma', .75],
  ];
  const terror = [
    [7, '1917', 'Two revolutions', 'February ends the monarchy  /  October brings Lenin', .32],
    [8, '1921–1922', 'The Volga famine', 'Civil war, requisition and drought', .74],
    [8, '1932–1933', 'Famine again', 'The Holodomor in Ukraine  /  Hunger across the USSR', .25],
    [9, '1937–1938', 'The Great Terror', 'Stalin’s purges  /  Arrests and executions', .17],
    [9, '1930s–1950s', 'The Gulag', 'Forced labour across the Soviet Union', .68],
    [10, '1942–1943', 'Stalingrad', 'Hitler’s invasion falters on the Volga', .58],
    [10, '1945', 'Victory in Europe', 'The Red Army takes Berlin  /  Nazi Germany falls', .28],
  ];
  const orbit = [
    [12, 'Cold War', 'The nuclear shadow', 'ICBMs  /  Mutually assured destruction', .68],
    [11, '1957', 'Sputnik', 'The first artificial satellite circles Earth', .33],
    [11, '1961', 'One orbit', 'Yuri Gagarin  /  The first human in space', .73],
    [13, '1985–1991', 'Glasnost', 'Openness and restructuring  /  The Soviet Union dissolves', .72],
  ];
  const federation = [
    [14, '1990s', 'Boris Yeltsin', 'The Russian Federation  /  Shock therapy', .24],
    [14, '2000–2008', 'Vladimir Putin', 'Power returns to the centre', .76],
    [14, '2008–2012', 'Dmitry Medvedev', 'President Medvedev  /  Prime Minister Putin', .38],
    [14, '2012 onwards', 'Vladimir Putin', 'Return to the presidency', .84],
    [13, '2022', 'War in Ukraine', 'Russia begins its full-scale invasion', .37],
    [15, 'Beyond the Kremlin', 'Friends, not enemies', 'A wish for peace', .54],
  ];
  const succession = [
    [2, '1894–1917', 'Nicholas II', 'The last tsar'],
    [7, '1917', 'Georgy Lvov', 'Provisional Government'],
    [7, '1917', 'Alexander Kerensky', 'Provisional Government'],
    [7, '1917–1924', 'Vladimir Lenin', 'Bolshevik revolution  /  The USSR is formed'],
    [9, '1924–1953', 'Joseph Stalin', 'The consolidation of power'],
    [13, '1953–1955', 'Georgy Malenkov', 'Premier during the succession struggle'],
    [11, '1953–1964', 'Nikita Khrushchev', 'First Secretary  /  The thaw'],
    [12, '1964–1982', 'Leonid Brezhnev', 'Détente and stagnation'],
    [13, '1982–1984', 'Yuri Andropov', 'General Secretary'],
    [13, '1984–1985', 'Konstantin Chernenko', 'General Secretary'],
    [13, '1985–1991', 'Mikhail Gorbachev', 'The last Soviet leader'],
    [14, '1991–1999', 'Boris Yeltsin', 'First president of the Russian Federation'],
    ...federation.slice(1, 4),
  ];
  const modes = [
    ['river', 'A Thousand Years', [...crown, ...frontier, ...terror, ...orbit, ...federation], 6],
    ['gold', 'Gold on the Neva', crown, 9],
    ['march', 'The Great Game', frontier, 8],
    ['red', 'Red October, Black Winter', terror, 8],
    ['sky', 'The Sky Divided', orbit, 9],
    ['chairs', 'The Moscow Carousel', succession, 4],
    ['birch', 'Beyond the Kremlin', federation, 8],
  ];
  const forms = modes.map(([id, name]) => [id, name]);
  const recipes = forms.map(([form, name]) => ({ form, name, theme: 0, speed: 1, size: 1, count: 8, grasp: .5, smiles: 0, insanity: .6 }));
  const plates = [];
  const tau = Math.PI * 2;
  const { sin, cos } = Math;
  const ease = x => x * x * (3 - 2 * x);
  const fraction = x => x - Math.floor(x);

  function disc(c, x, y, radius, colour) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y, radius, 0, tau);
    c.fill();
  }

  function boat(c, t, beat) {
    c.translate(0, 3 * sin(t * 2));
    c.rotate(.035 * sin(t * 2));
    c.fillStyle = '#211728';
    c.fillRect(-3, -114, 6, 112);
    const swell = 8 * sin(t * 3) + beat * 10;
    for (let i = 0; i < 9; i++) {
      const x = i * 11 - 55;
      c.fillStyle = i % 2 ? '#f8d9a1' : '#9d3028';
      c.beginPath();
      c.moveTo(x, -108);
      c.lineTo(x + 12, -108);
      c.quadraticCurveTo(x + 41 + swell, -66, x + 17, -25);
      c.lineTo(x + 5, -25);
      c.quadraticCurveTo(x + 29 + swell, -66, x, -108);
      c.fill();
    }
    c.fillStyle = '#201626';
    c.fill(new Path2D('M-100 -36 Q-99 4 97 -17 Q110 -20 98 -45 L114 -39 Q107 12 70 14 L-64 14 Q-96 12 -100 -36'));
    c.strokeStyle = '#371d21';
    c.lineWidth = 3;
    for (let i = -5; i <= 5; i++) {
      const x = i * 13;
      c.beginPath();
      c.moveTo(x, 2);
      c.lineTo(x + 28 * sin(t * 3), 21 + 7 * cos(t * 3));
      c.stroke();
      disc(c, x, 0, 6, '#d7a550');
      disc(c, x, 0, 4, '#842922');
    }
  }

  function sky(c, id, u, t, beat, crewed) {
    if (id === 11) {
      c.rotate(-.33);
      c.strokeStyle = '#fce5b9';
      c.lineWidth = 1.4;
      if (crewed) {
        c.fillStyle = '#283749';
        c.fill(new Path2D('M-16 -20 L-58 -37 H-76 L-88 -19 V19 L-76 37 H-58 L-16 20Z'));
        for (let x = -76; x < -31; x += 6) {
          c.fillStyle = x % 12 === -4 ? '#bcbcaf' : '#697a88';
          c.fillRect(x, -31, 3, 62);
        }
      } else for (const y of [-1, -.36, .36, 1]) {
        c.beginPath();
        c.moveTo(0, y * 18);
        c.lineTo(-132, y * 48);
        c.stroke();
      }
      const chrome = c.createRadialGradient(-10, -14, 1, 0, 0, 33);
      ['white', '#b6deee', '#1d3657', '#091331', '#e66139'].forEach((v, i) => chrome.addColorStop(i / 4, v));
      disc(c, 0, 0, 33, chrome);
      if (crewed) {
        disc(c, 7, -5, 14, '#f05332');
        disc(c, 7, -5, 11, '#112333');
        disc(c, 4, -9, 4, '#a3e2ef');
      }
      c.strokeStyle = 'rgba(255,244,197,' + (1 - fraction(t)) + ')';
      c.beginPath();
      c.arc(0, 0, 34 + fraction(t) * 90, 0, tau);
      c.stroke();
    } else {
      c.strokeStyle = '#99fff9aa';
      for (let i = 1; i < 5; i++) {
        c.beginPath();
        c.arc(0, 0, i * 30, 0, tau);
        c.stroke();
      }
      c.fillStyle = '#61ffc838';
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 120, t - .6, t);
      c.fill();
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate((i - 1) * 43, 16 * i - u * 66);
        c.fillStyle = '#101128';
        c.fill(new Path2D('M-10 110 V-28 L0 -60 L10 -28 V110Z'));
        c.fillStyle = '#ef433b';
        c.fillRect(-10, -23, 20, 6 + beat * 5);
        c.restore();
      }
    }
  }

  // Foreground coordinates are in units of a 540-high stage, reduced for phones.
  function foreground(c, id, w, h, u, t, bass, mid, treble, crewed) {
    const s = Math.min(w / 590, h / 540);
    c.save();
    if (id === 0) {
      c.translate(w * (.1 + .85 * u), h * .71);
      c.scale(s, s);
      boat(c, t, mid);
    } else if (id === 11 || id === 12) {
      c.translate(w * (id === 11 ? .09 + .88 * u : .68), h * (.48 - .21 * sin(u * Math.PI)));
      const size = s * (id === 11 ? .55 + 1.25 * sin(Math.PI * u) : .93);
      c.scale(size, size);
      sky(c, id, u, t, bass, crewed);
    } else if (id === 7 || id === 1 || id === 2) {
      c.translate(w * (.78 - .09 * u), h * (.24 + .03 * sin(t)));
      const size = s * (1 + .1 * bass);
      c.scale(size, size);
      c.rotate(.09 * sin(t));
      disc(c, 0, 0, 65, id === 7 ? '#b41312ed' : '#191433db');
      c.strokeStyle = '#ffd48a';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#ffd48a';
      c.textAlign = 'center';
      c.font = '92px "Segoe UI Symbol", serif';
      c.fillText(id === 7 ? '☭' : '♛', 0, 31);
      c.rotate(t * .2);
      for (let i = 0; i < 48; i++) {
        c.rotate(tau / 48);
        c.fillRect(70, 0, 5 + (i % 3 ? 0 : 17 * (1 + treble)), 2);
      }
    } else if (id === 9) {
      c.fillStyle = '#0c111c99';
      for (let i = 0; i < 6; i++) c.fillRect((i - fraction(u * 2)) * w / 4, 0, 11 * s, h);
    }
    c.restore();

    if ([5, 8, 15].includes(id)) {
      c.strokeStyle = id === 15 ? '#fffbea' : '#261e21';
      for (let i = 0; i < 9; i++) {
        const x = w * (1.25 * u - i * .046), y = h * (.24 + .07 * sin(i * 5 + t * .6));
        const wing = (11 + i) * s, flap = wing * sin(5 * t + i) * (.6 + mid);
        c.lineWidth = 2 * s;
        c.beginPath();
        c.moveTo(x - wing, y + flap);
        c.quadraticCurveTo(x - wing * .4, y - 5, x, y);
        c.quadraticCurveTo(x + wing * .4, y - 5, x + wing, y + flap);
        c.stroke();
      }
    }
    const fire = [4, 6, 10].includes(id);
    const snow = [3, 9, 13].includes(id);
    const water = [0, 2, 4, 6, 14].includes(id);
    c.save();
    const opacity = c.globalAlpha;
    for (let i = 1; i <= 105; i++) {
      const z = fraction(i * .618);
      const drift = t * (.03 + z * .085);
      const x = fraction(i * .397 + drift * (snow ? .8 : .23) + .018 * sin(t + i));
      const y = fraction(i * .173 + (fire ? -drift * 2 : snow || id === 15 ? drift : 0));
      const r = s * (1 + 3 * z) * (1 + treble);
      c.globalAlpha = opacity * (.12 + .76 * z) * (snow ? 1 : .5 + .5 * sin(i + t * 3));
      c.fillStyle = fire ? '#ffb338' : snow ? '#ffffff' : '#ffeb9f';
      if (water && i % 2) {
        c.fillRect(x * w, (.68 + .27 * y) * h, r * (3 + bass * 6), s * 1.5);
      } else if (id === 15) {
        c.beginPath();
        c.ellipse(x * w, y * h, r * 2, r * .8, t + i, 0, tau);
        c.fill();
      } else {
        c.fillRect(x * w, y * h, r, fire ? r * 2 : r);
        if (!snow && !fire && z > .8) c.fillRect(x * w - r, y * h + .4 * r, 3 * r, s);
      }
    }
    c.restore();
  }

  function draw(c, w, h, time, { form, bass = 0, mid = 0, treble = 0 } = {}) {
    if (!w || !h) return;
    const [, , reel, seconds] = modes.find(m => m[0] === form) || modes[0];
    const t = time / 1000, frame = t / seconds, n = Math.floor(frame), u = fraction(frame);
    const fade = ease(Math.max(0, (u - .78) / .22));
    c.save();
    c.fillStyle = '#101424';
    c.fillRect(0, 0, w, h);
    for (let pass = 0; pass <= 1; pass++) {
      const index = (n + pass) % reel.length;
      const [id, date, title, caption, focus = index % 2 ? .3 : .7] = reel[index];
      const sheet = Math.floor(id / 4);
      if (!plates[sheet]) {
        plates[sheet] = new Image();
        plates[sheet].src = 'russia-' + (sheet + 1) + '.jpg';
      }
      const image = plates[sheet];
      if (pass && !fade) continue;
      // Start the incoming camera during the dissolve, then carry it across the cut.
      const progress = (u - pass + .22) / 1.22;
      const zoom = 1.04 + .45 * (index % 2 ? 1 - progress : progress) + .042 * bass;
      if (image.naturalWidth) {
        const pw = image.naturalWidth / 2, ph = image.naturalHeight / 2;
        const scale = Math.max(w / pw, h / ph) * zoom;
        const sw = w / scale, sh = h / scale;
        const x = .5 + (focus - .5) * .85 + .14 * sin(progress * Math.PI * 1.5 + index);
        c.globalAlpha = pass ? fade : 1;
        c.drawImage(image, (id % 2) * pw + (pw - sw) * x,
          Math.floor(id % 4 / 2) * ph + (ph - sh) * (.46 + .15 * cos(progress * Math.PI)),
          sw, sh, 0, 0, w, h);
      }
      if (pass && fade < .5) continue;
      c.globalAlpha = pass ? (fade - .5) * 2 : 1 - fade;
      foreground(c, id, w, h, progress, t, bass, mid, treble, date === '1961');
      const shade = c.createLinearGradient(0, h * .55, 0, h);
      shade.addColorStop(0, 'transparent');
      shade.addColorStop(1, '#080919f7');
      c.fillStyle = shade;
      c.fillRect(0, h * .55, w, h * .45);
      const size = Math.min(h * .09, w * .087);
      c.textAlign = 'left';
      c.shadowColor = '#03071a';
      c.shadowBlur = 5;
      c.font = 'bold ' + size * .35 + 'px sans-serif';
      c.fillStyle = '#ffdb91';
      c.fillText(date.toUpperCase(), w * .055, h * .83 - size * 1.1, w * .89);
      c.font = 'italic ' + size + 'px Georgia, serif';
      c.fillStyle = '#fff6db';
      c.fillText(title, w * .055, h * .83, w * .89);
      c.font = size * .42 + 'px Georgia, serif';
      const lines = c.measureText(caption).width > w * .89 ? caption.split('  /  ') : [caption];
      lines.forEach((line, i) => c.fillText(line, w * .055, h * .83 + size * (.68 + i * .53), w * .89));
      c.shadowBlur = 0;
    }
    c.restore();
  }
  return { forms, recipes, draw };
})();
