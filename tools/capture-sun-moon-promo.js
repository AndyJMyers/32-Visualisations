const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../moon');
require('../sun');
const [music, output] = process.argv.slice(2);
if (!music || !output) throw Error('Usage: node tools/capture-sun-moon-promo.js MUSIC OUTPUT');
const ffmpeg = process.env.FFMPEG_PATH || 'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const duration = 60, fps = 30, audioStart = 6, sampleRate = 8000;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const cues = [
  { start: 0, visual: 'moon', form: 'lounge', offset: 3.5, rate: 1 },
  { start: 7, visual: 'moon', form: 'reflection', offset: 9.5, rate: 1 },
  { start: 12, visual: 'moon', form: 'eclipse', offset: 1.5, rate: 1.1 },
  { start: 17, visual: 'sun', form: 'sky', offset: 3, rate: 1.1 },
  { start: 34, visual: 'sun', form: 'furnace', offset: 3, rate: 1.3 },
  { start: 42, visual: 'sun', form: 'eclipse', offset: 8, rate: 1.3 },
  { start: 48, visual: 'sun', form: 'wind', offset: 8, rate: 1.1 },
  { start: 54, visual: 'pair', offset: 18, rate: .6 },
];
const titles = [
  { at: .4, words: ['THE SUN & THE MOON', 'XVIII + XIX / MAJOR ARCANA'], color: '#d7d8e5', hold: 3, y: .71, size: .054 },
  { at: 12.2, words: ['THE OTHER SIDE'], color: '#c9b8ec', hold: 1.7, size: .048, y: .73, burstDuration: 1.4 },
  { at: 17.3, words: ['XIX / THE SUN', 'BEYOND OUR LITTLE SKY'], color: '#efcf99', hold: 2, size: .047, y: .085, burstDuration: 1.5 },
  { at: 34.3, words: ['A FURNACE WITHOUT WALLS'], color: '#f3c995', hold: 2.2, size: .044, y: .09 },
  { at: 48.1, words: ['CREATIVE DIRECTION / MUSIC', 'ANDY J MYERS'], color: '#e9d9b2', hold: 1.7, size: .031, y: .2, burstDuration: 1.1 },
  { at: 51, words: ['VISUAL ENGINEERING', 'CODEX'], color: '#bededb', hold: 1.6, size: .034, y: .2, burstDuration: 1.1 },
  { at: 54.2, words: ['THE SUN & THE MOON', 'A 32 VISUALISATIONS PRODUCTION'], color: '#ead5b8', hold: 20, y: .14, size: .055 },
];
const samples = ['lowpass=f=180', 'highpass=f=180,lowpass=f=1800', 'highpass=f=1800'].map(filter => {
  const r = spawnSync(ffmpeg, ['-v', 'error', '-ss', String(audioStart), '-i', music, '-t', String(duration), '-af', filter, '-ar', String(sampleRate), '-ac', '1', '-f', 's16le', 'pipe:1'], { windowsHide: true, maxBuffer: 2 ** 21 });
  if (r.status !== 0 || r.stdout.length < duration * sampleRate * 2) throw Error(r.stderr.toString() || 'Incomplete soundtrack');
  return r.stdout;
});
const levels = Array.from({ length: duration * fps }, (_, frame) => samples.map(data => {
  const from = Math.floor(frame * sampleRate / fps), to = Math.min(data.length / 2, from + 350);
  let sum = 0; for (let i = from; i < to; i++) sum += (data.readInt16LE(i * 2) / 32768) ** 2;
  return Math.sqrt(sum / (to - from));
}));
const gains = samples.map((_, i) => {
  const sorted = levels.map(row => row[i]).sort((a, b) => a - b);
  return .85 / Math.max(.005, sorted[Math.floor(sorted.length * .94)]);
});
function titleTexture(cue, w, h) {
  const unit = Math.min(w, h), canvas = createCanvas(w, Math.round(unit * .24)), c = canvas.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#071421'; c.shadowBlur = 8;
  cue.words.forEach((word, i) => {
    let size = unit * (i ? .027 : cue.size || .055); c.font = `bold ${size}px Georgia`;
    size *= Math.min(1, w * .77 / c.measureText(word).width); c.font = `bold ${size}px Georgia`; c.fillStyle = i ? cue.color : '#fff1dc';
    c.fillText(word, w / 2, canvas.height / 2 + (i - (cue.words.length - 1) / 2) * unit * .065);
  });
  const pieces = [], tile = 26;
  for (let y = 0; y < canvas.height; y += tile) for (let x = 0; x < w; x += tile) {
    const sw = Math.min(tile, w - x), sh = Math.min(tile, canvas.height - y), data = c.getImageData(x, y, sw, sh).data;
    if (data.some((v, i) => i % 4 === 3 && v > 40)) pieces.push({ x, y, w: sw, h: sh });
  }
  return { canvas, pieces };
}
async function render(square) {
  const w = square ? 1080 : 1920, h = 1080, unit = Math.min(w, h), format = square ? 'Instagram-Square-1080x1080' : 'Landscape-1920x1080';
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), art = createCanvas(w, h), ac = art.getContext('2d'), old = createCanvas(w, h), oc = old.getContext('2d');
  const textures = titles.map(cue => titleTexture(cue, w, h)), file = path.join(output, `The-Sun-and-The-Moon-${format}.mp4`);
  const child = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${w}x${h}`, '-framerate', String(fps), '-i', 'pipe:0', '-ss', String(audioStart), '-i', music, '-t', String(duration), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libopenh264', '-b:v', '12M', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'volume=-1dB,afade=t=in:d=0.8,afade=t=out:st=58:d=2', '-movflags', '+faststart', file], { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  let errors = '', pipeError; child.stderr.on('data', data => { errors += data; }); child.stdin.on('error', err => { pipeError = err; });
  const done = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', code => code === 0 ? resolve() : reject(Error(errors))); }); done.catch(() => {});
  let previous = -1;
  try {
    for (let frame = 0; frame < duration * fps; frame++) {
      if (pipeError) throw pipeError;
      const t = frame / fps, index = cues.findLastIndex(cue => t >= cue.start), cue = cues[index], age = t - cue.start;
      if (index !== previous && previous >= 0) oc.drawImage(art, 0, 0); previous = index;
      const [bass, mid, treble] = levels[frame].map((v, i) => clamp(v * gains[i]));
      if (cue.visual === 'pair') {
        for (const [side, visual, form, offset] of [[0, window.TheMoon, 'lounge', 18], [1, window.TheSun, 'furnace', 24]]) {
          ac.save(); ac.beginPath(); ac.rect(side * w / 2, 0, w / 2, h); ac.clip(); ac.translate(side * w / 2, 0);
          visual.draw(ac, w / 2, h, (offset + age * .6) * 1000, { form, bass, mid, treble, showTitle: false }); ac.restore();
        }
        ac.save(); ac.strokeStyle = '#d8d2b855'; ac.lineWidth = 1; ac.beginPath(); ac.moveTo(w / 2, 0); ac.lineTo(w / 2, h); ac.stroke(); ac.restore();
      } else {
        const visual = cue.visual === 'moon' ? window.TheMoon : window.TheSun;
        visual.draw(ac, w, h, (cue.offset + age * cue.rate) * 1000, { form: cue.form, bass, mid, treble, showTitle: false });
      }
      c.drawImage(art, 0, 0);
      if (index && age < .85) { c.save(); c.globalAlpha = 1 - ease(age / .85); c.drawImage(old, 0, 0); c.restore(); }
      titles.forEach((title, i) => {
        const age = t - title.at, burst = age - (title.hold || 2.7), burstDuration = title.burstDuration || 2;
        if (age < 0 || burst > burstDuration) return;
        const tex = textures[i], y = h * (title.y || .17);
        c.save();
        if (burst < 0) {
          c.globalAlpha = ease(age / .6); const x = (1 - ease(age / .65)) * w * (i % 2 ? 1 : -1);
          const shade = c.createLinearGradient(0, y - 120, 0, y + 120); shade.addColorStop(0, '#07142100'); shade.addColorStop(.5, '#07142199'); shade.addColorStop(1, '#07142100'); c.fillStyle = shade; c.fillRect(0, y - 120, w, 240);
          c.drawImage(tex.canvas, x, y - tex.canvas.height / 2);
        } else {
          if (burst < .6) { c.save(); c.globalAlpha = (1 - burst / .6) * .25; c.strokeStyle = title.color; c.lineWidth = 1; c.beginPath(); c.ellipse(w / 2, y, unit * (.03 + burst * .25), unit * (.01 + burst * .09), 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
          tex.pieces.forEach((p, j) => {
            const a = j * 2.39996 + burst * .65, radius = burst * unit * (.018 + j % 9 * .006);
            c.save(); c.globalAlpha = 1 - ease(burst / burstDuration); c.translate(p.x + p.w / 2 + Math.cos(a) * radius, y - tex.canvas.height / 2 + p.y + p.h / 2 + Math.sin(a) * radius - burst * burst * 12); c.rotate(burst * (j % 5 - 2) * .35);
            c.drawImage(tex.canvas, p.x, p.y, p.w, p.h, -p.w / 2, -p.h / 2, p.w, p.h); c.restore();
          });
        }
        c.restore();
      });
      c.save(); c.textAlign = 'center'; c.fillStyle = '#f0e0c0'; c.shadowColor = '#071421'; c.shadowBlur = 5; c.font = `${Math.round(unit * .014)}px sans-serif`; c.fillText('SUN AND MOON (MOVE SLOW WITH ME) / ANDY J MYERS', w / 2, h * .965);
      if (t >= 54) { c.globalAlpha = ease((t - 54) / 1); c.fillText('YOUR MUSIC. AN EXTRAORDINARY VIEW.', w / 2, h * .86); c.fillText('32 VISUALISATIONS / MAJOR ARCANA', w / 2, h * .9); }
      c.restore();
      c.fillStyle = `rgba(5,12,23,${1 - Math.min(ease(t / .9), ease((duration - t) / 1.4))})`; c.fillRect(0, 0, w, h);
      if (frame % fps === 0 && [2, 5, 9, 14, 19, 24, 29, 32, 36, 39, 44, 47, 49, 52, 56, 58].includes(t)) fs.writeFileSync(path.join(output, `preview-${square ? 'square' : 'landscape'}-${t}s.png`), canvas.toBuffer('image/png'));
      if (!child.stdin.write(canvas.data())) await once(child.stdin, 'drain');
      if (frame % (fps * 10) === 0) console.log(`${format}: ${t} / ${duration}s`);
    }
    child.stdin.end(); await done; console.log(file);
  } catch (err) { child.stdin.destroy(); child.kill(); await done.catch(() => {}); throw err; }
}
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'edit-details.json'), JSON.stringify({ duration, fps, music, audioStart, cues, titles }, null, 2));
(async () => { await render(false); await render(true); })().catch(err => { console.error(err); process.exitCode = 1; });
