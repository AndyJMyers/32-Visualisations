const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../android-couture');

const [music, out, layout = 'both'] = process.argv.slice(2);
if (!music || !out) throw Error('Usage: node capture-android-couture-promo.js MUSIC OUTPUT [landscape|portrait|both]');
const ffmpeg = process.env.FFMPEG_PATH || 'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const duration = 45, fps = 30, start = 24, rate = 8000;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const bands = ['lowpass=f=180', 'highpass=f=180,lowpass=f=1800', 'highpass=f=1800'].map(filter => {
  const result = spawnSync(ffmpeg, ['-v', 'error', '-ss', String(start), '-i', music, '-t', String(duration), '-af', filter, '-ar', String(rate), '-ac', '1', '-f', 's16le', 'pipe:1'], { maxBuffer: 2 ** 21, windowsHide: true });
  if (result.status !== 0 || result.stdout.length < duration * rate * 2) throw Error(result.stderr?.toString() || 'Incomplete soundtrack');
  return result.stdout;
});
const levels = Array.from({ length: duration * fps }, (_, f) => bands.map(data => {
  const from = Math.floor(f * rate / fps), to = Math.min(from + 400, data.length / 2);
  let sum = 0;
  for (let i = from; i < to; i++) sum += (data.readInt16LE(i * 2) / 32768) ** 2;
  return Math.sqrt(sum / Math.max(1, to - from));
}));
const gains = bands.map((_, i) => {
  const sorted = levels.map(row => row[i]).sort((a, b) => a - b);
  return .9 / Math.max(.005, sorted[Math.floor(sorted.length * .94)]);
});
const cues = [
  { start: 0, form: 'chrome', offset: 5, rate: .85, title: ['32 VISUALISATIONS', 'AFTER HOURS'], accent: '#b9f3f7' },
  { start: 5, form: 'atelier', offset: 16, rate: 1, title: ['What those bloody', 'androids are wearing..'], accent: '#ffe1a7' },
  { start: 11, form: 'cabaret', offset: 32, rate: 1.05, title: ['VELVET', 'AFTER MIDNIGHT'], accent: '#fba0b9' },
  { start: 17, form: 'chrome', offset: 21, rate: .8, title: ['THE MERCURY', 'RUNWAY'], accent: '#a7edf6' },
  { start: 23, form: 'afterglow', offset: 18, rate: .9, title: ['SILK. CHROME.', 'CONSEQUENCES.'], accent: '#ffcf9a' },
  { start: 28, form: 'cabaret', offset: 43.8, rate: .92, accent: '#c92748' },
  { start: 30.8, form: 'cabaret', offset: 49, rate: 1.15, accent: '#e9bd8f' },
  { start: 34, form: 'afterglow', offset: 56, rate: 1, title: ['CHAMPAGNE', 'AT DAYBREAK'], accent: '#ffdc9d' },
  { start: 40, form: 'cabaret', offset: 58.5, rate: .75, title: ['32 VISUALISATIONS', 'YOUR MUSIC. AFTER HOURS.'], accent: '#ffc6ce' },
];

function makeTitle(words, w, h, accent, portrait) {
  const texture = createCanvas(w, Math.round(h * .25)), c = texture.getContext('2d');
  const unit = Math.min(w, h), lineHeight = unit * (portrait ? .072 : .082);
  const first = Math.min(unit * .061, 80);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  words.forEach((word, i) => {
    let size = i ? first * .77 : first;
    c.font = `bold ${size}px Georgia`;
    const measured = c.measureText(word).width;
    size *= Math.min(1, w * .86 / measured);
    c.font = `bold ${size}px Georgia`;
    c.shadowColor = accent; c.shadowBlur = 9;
    c.fillStyle = i ? accent : '#fff0dc';
    c.fillText(word, w / 2, texture.height / 2 + (i - (words.length - 1) / 2) * lineHeight);
  });
  const fragments = [];
  const tile = Math.round(unit * .034);
  for (let y = 0; y < texture.height; y += tile) for (let x = 0; x < w; x += tile) {
    const tw = Math.min(tile, w - x), th = Math.min(tile, texture.height - y);
    const pixels = c.getImageData(x, y, tw, th).data;
    let visible = false;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 30) { visible = true; break; }
    if (visible) fragments.push({ x, y, w: tw, h: th, seed: fragments.length });
  }
  return { texture, fragments };
}

async function render(portrait) {
  const w = portrait ? 1080 : 1920, h = portrait ? 1920 : 1080, unit = Math.min(w, h);
  const canvas = createCanvas(w, h), c = canvas.getContext('2d');
  const art = createCanvas(w, h), ac = art.getContext('2d');
  const old = createCanvas(w, h), oc = old.getContext('2d');
  const file = path.join(out, `What-Those-Bloody-Androids-Are-Wearing-Symbolic-Creatures-${portrait ? 'Portrait-1080x1920' : 'Landscape-1920x1080'}.mp4`);
  const titles = cues.map(cue => cue.title ? makeTitle(cue.title, w, h, cue.accent, portrait) : null);
  const child = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${w}x${h}`, '-framerate', String(fps), '-i', 'pipe:0', '-ss', String(start), '-i', music, '-t', String(duration), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libopenh264', '-b:v', '10M', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'afade=t=in:d=0.6,afade=t=out:st=43.4:d=1.6', '-movflags', '+faststart', file], { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  let errors = '', pipeError;
  child.stderr.on('data', data => { errors += data; });
  child.stdin.on('error', error => { pipeError = error; });
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => code === 0 ? resolve() : reject(Error(errors || `Encoder exited ${code}`)));
  });
  done.catch(() => {});
  function titleBurst(index, age, bass) {
    const title = titles[index];
    if (!title) return;
    const endCard = index === cues.length - 1;
    const hit = endCard ? 3.05 : 2.75;
    const y = h * (portrait ? .22 : .245);
    const approach = ease((age - 1.1) / (hit - 1.1));
    const zoom = .91 + approach * 1.5;
    const delta = age - hit;
    if (delta < 0) {
      c.save(); c.globalAlpha = ease(age / .45);
      const ribbon = c.createLinearGradient(0, y - unit * .14, 0, y + unit * .17);
      ribbon.addColorStop(0, '#100a2000'); ribbon.addColorStop(.4, '#100a2099'); ribbon.addColorStop(.7, '#100a2088'); ribbon.addColorStop(1, '#100a2000');
      c.fillStyle = ribbon; c.fillRect(0, y - unit * .14, w, unit * .31);
      c.translate(w / 2, y); c.scale(zoom, zoom);
      c.drawImage(title.texture, -w / 2, -title.texture.height / 2); c.restore();
    } else if (delta < 1.65) {
      const base = 2.41;
      for (const shard of title.fragments) {
        const i = shard.seed, x0 = (shard.x + shard.w / 2 - w / 2) * base;
        const y0 = (shard.y + shard.h / 2 - title.texture.height / 2) * base;
        const angle = Math.atan2(y0, x0) + Math.sin(i * 3.1) * .4;
        const speed = unit * (.24 + (i % 13) * .04) * (1 + bass * .22);
        c.save(); c.globalAlpha = (1 - ease(delta / 1.65)) * .95;
        c.translate(w / 2 + x0 + Math.cos(angle) * delta * speed, y + y0 + Math.sin(angle) * delta * speed + delta * delta * 70);
        c.rotate(delta * (i % 7 - 3) * .8); c.scale(base * (1 + delta * .35), base * (1 + delta * .35));
        c.drawImage(title.texture, shard.x, shard.y, shard.w, shard.h, -shard.w / 2, -shard.h / 2, shard.w, shard.h); c.restore();
      }
    }
  }
  let previous = -1;
  const previews = new Set([2, 7, 13, 19, 25, 29, 32, 36, 42]);
  try {
    for (let f = 0; f < levels.length; f++) {
      if (pipeError) { await done; throw pipeError; }
      const t = f / fps, index = cues.findLastIndex(cue => t >= cue.start), cue = cues[index], age = t - cue.start;
      const [bass, mid, treble] = levels[f].map((value, i) => clamp(value * gains[i]));
      if (index !== previous && previous >= 0) oc.drawImage(art, 0, 0);
      previous = index;
      window.AndroidCouture.draw(ac, w, h, (cue.offset + age * cue.rate) * 1000, { form: cue.form, bass, mid, treble, showTitle: false });
      c.drawImage(art, 0, 0);
      if (index && age < .55) {
        for (let strip = 0; strip < 8; strip++) {
          const sh = h / 8, progress = ease((age - strip * .018) / .37), shift = (index % 2 ? -1 : 1) * w * progress;
          c.drawImage(old, 0, strip * sh, w, sh + 1, shift, strip * sh, w, sh + 1);
        }
      }
      titleBurst(index, age, bass);
      if (t < 27.5 || t > 34) {
        c.save(); c.globalAlpha = .82;
        c.textAlign = 'center'; c.fillStyle = '#fff2db';
        c.font = `${Math.round(unit * .017)}px Consolas`;
        c.fillText('SYMBOLIC CREATURES  /  ANDY J MYERS', w / 2, h * (portrait ? .89 : .94));
        if (t > 40) {
          c.font = `${Math.round(unit * .017)}px sans-serif`;
          c.fillText('CREATIVE DIRECTION & MUSIC / ANDY J MYERS', w / 2, h * (portrait ? .83 : .85));
          c.fillText('VISUAL ENGINEERING / CODEX', w / 2, h * (portrait ? .856 : .885));
        }
        c.restore();
      }
      c.fillStyle = `rgba(6,4,12,${1 - Math.min(ease(t / .8), ease((duration - t) / 1.15))})`;
      c.fillRect(0, 0, w, h);
      if (f % fps === 0 && previews.has(Math.round(t))) fs.writeFileSync(path.join(out, `preview-${portrait ? 'portrait' : 'landscape'}-${Math.round(t)}s.png`), canvas.toBuffer('image/png'));
      if (!child.stdin.write(canvas.data())) await once(child.stdin, 'drain');
      if (f % (fps * 5) === 0) console.log(`${portrait ? 'Portrait' : 'Landscape'} ${t.toFixed(0)} / ${duration}s`);
    }
    child.stdin.end(); await done; console.log(file);
  } catch (error) {
    child.stdin.destroy(); child.kill();
    await done.catch(() => {}); throw error;
  }
}
fs.mkdirSync(out, { recursive: true });
(async () => {
  if (layout !== 'portrait') await render(false);
  if (layout !== 'landscape') await render(true);
})().catch(error => { console.error(error); process.exitCode = 1; });
