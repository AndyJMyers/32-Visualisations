const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../tower');
const [music, output] = process.argv.slice(2);
if (!music || !output) throw Error('Usage: node tools/capture-tower-promo.js MUSIC OUTPUT');
const ffmpeg = process.env.FFMPEG_PATH || 'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const fps = 30, duration = 60, speed = .68, audioStart = 10, rate = 8000;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const cues = [
  { at: 0, form: 'london', offset: 8 },
  { at: 10, form: 'london', offset: 28 },
  { at: 17, form: 'siege', offset: 3 },
  { at: 25, form: 'siege', offset: 18 },
  { at: 33, form: 'siege', offset: 29 },
  { at: 39, form: 'church', offset: 4 },
  { at: 46, form: 'church', offset: 24 },
  { at: 52, form: 'church', offset: 35 },
];
const titles = [
  { at: .5, words: ['THE TOWER', 'XVI / MAJOR ARCANA'], color: '#e8d1a9' },
  { at: 17.5, words: ['LOVE ABOVE', 'THE SIEGE'], color: '#e8b4ab' },
  { at: 33.2, words: ['KINGDOMS FALL'], color: '#e5b386', hold: 2 },
  { at: 39.5, words: ['WATER AFTER', 'THUNDER'], color: '#cce1d4' },
  { at: 52.2, words: ['ONE LIFE ENDS', 'ANOTHER BEGINS'], color: '#e8ddb5', hold: 2 },
  { at: 56.3, words: ['32 VISUALISATIONS', 'THE TOWER / v1.0'], color: '#f1e2b9', hold: 9 },
];
const raw = ['lowpass=f=180', 'highpass=f=180,lowpass=f=1800', 'highpass=f=1800'].map(filter => {
  const result = spawnSync(ffmpeg, ['-v', 'error', '-ss', String(audioStart), '-i', music, '-t', '60', '-af', filter, '-ar', String(rate), '-ac', '1', '-f', 's16le', 'pipe:1'], { windowsHide: true, maxBuffer: 2 ** 21 });
  if (result.status !== 0 || result.stdout.length < duration * rate * 2) throw Error(result.stderr.toString() || 'Incomplete audio');
  return result.stdout;
});
const levels = Array.from({ length: duration * fps }, (_, frame) => raw.map(data => {
  const start = Math.floor(frame * rate / fps), end = Math.min(data.length / 2, start + 400);
  let sum = 0; for (let i = start; i < end; i++) sum += (data.readInt16LE(i * 2) / 32768) ** 2;
  return Math.sqrt(sum / (end - start));
}));
const gains = raw.map((_, i) => {
  const sorted = levels.map(row => row[i]).sort((a, b) => a - b);
  return .85 / Math.max(.005, sorted[Math.floor(sorted.length * .94)]);
});
function makeTitle(cue, w, h) {
  const unit = Math.min(w, h), canvas = createCanvas(w, Math.round(unit * .22)), c = canvas.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  cue.words.forEach((word, i) => {
    let size = unit * (i ? .038 : .059);
    c.font = `bold ${size}px Georgia`; size *= Math.min(1, w * .72 / c.measureText(word).width);
    c.font = `bold ${size}px Georgia`; c.fillStyle = i ? cue.color : '#fff0dc'; c.shadowColor = cue.color; c.shadowBlur = 6;
    c.fillText(word, w / 2, canvas.height / 2 + (i - (cue.words.length - 1) / 2) * unit * .067);
  });
  const pieces = [], tile = 24;
  for (let y = 0; y < canvas.height; y += tile) for (let x = 0; x < w; x += tile) {
    const sw = Math.min(tile, w - x), sh = Math.min(tile, canvas.height - y), data = c.getImageData(x, y, sw, sh).data;
    if (data.some((value, i) => i % 4 === 3 && value > 40)) pieces.push({ x, y, w: sw, h: sh });
  }
  return { canvas, pieces };
}
async function render(square) {
  const w = square ? 1080 : 1920, h = 1080, unit = Math.min(w, h), label = square ? 'Instagram-Square-1080x1080' : 'Landscape-1920x1080';
  const canvas = createCanvas(w, h), c = canvas.getContext('2d'), art = createCanvas(w, h), ac = art.getContext('2d'), old = createCanvas(w, h), oc = old.getContext('2d');
  const textures = titles.map(cue => makeTitle(cue, w, h));
  const file = path.join(output, `The-Tower-What-We-Are-1-${label}.mp4`);
  const child = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${w}x${h}`, '-framerate', String(fps), '-i', 'pipe:0', '-ss', String(audioStart), '-i', music, '-t', '60', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libopenh264', '-b:v', '10M', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'afade=t=in:d=0.8,afade=t=out:st=58:d=2', '-movflags', '+faststart', file], { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  let errors = '', pipeError;
  child.stderr.on('data', data => { errors += data; }); child.stdin.on('error', err => { pipeError = err; });
  const done = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', code => code === 0 ? resolve() : reject(Error(errors))); });
  done.catch(() => {});
  let previous = -1;
  try {
    for (let frame = 0; frame < duration * fps; frame++) {
      if (pipeError) throw pipeError;
      const t = frame / fps, index = cues.findLastIndex(cue => t >= cue.at), cue = cues[index], age = t - cue.at;
      const [bass, mid, treble] = levels[frame].map((v, i) => clamp(v * gains[i]));
      if (index !== previous && previous >= 0) oc.drawImage(art, 0, 0);
      previous = index;
      window.TheTower.draw(ac, w, h, (cue.offset + age * speed) * 1000, { form: cue.form, bass, mid, treble, showTitle: false });
      c.drawImage(art, 0, 0);
      if (index > 0 && age < .8) { c.save(); c.globalAlpha = 1 - ease(age / .8); c.drawImage(old, 0, 0); c.restore(); }
      titles.forEach((title, ti) => {
        const age = t - title.at, hold = title.hold ?? 3.2, explosion = age - hold;
        if (age < 0 || explosion > 4.3) return;
        const tex = textures[ti], y = h * (square ? .20 : .16);
        c.save();
        if (explosion < 0) {
          const enter = ease(age / 1.3), slide = (ti % 2 ? 1 : -1) * w * (1 - enter);
          c.globalAlpha = enter;
          const shade = c.createLinearGradient(0, y - 100, 0, y + 100); shade.addColorStop(0, '#12162600'); shade.addColorStop(.5, '#12162699'); shade.addColorStop(1, '#12162600');
          c.fillStyle = shade; c.fillRect(0, y - 100, w, 200); c.drawImage(tex.canvas, slide, y - tex.canvas.height / 2);
        } else {
          tex.pieces.forEach((piece, i) => {
            const a = i * 2.39996, velocity = unit * (.017 + i % 9 * .005), d = explosion;
            c.save(); c.globalAlpha = 1 - ease(d / 4.3);
            c.translate(piece.x + piece.w / 2 + Math.cos(a) * d * velocity, y - tex.canvas.height / 2 + piece.y + piece.h / 2 + Math.sin(a) * d * velocity + d * d * 2);
            c.rotate(d * (i % 7 - 3) * .10);
            c.drawImage(tex.canvas, piece.x, piece.y, piece.w, piece.h, -piece.w / 2, -piece.h / 2, piece.w, piece.h); c.restore();
          });
        }
        c.restore();
      });
      c.save(); c.textAlign = 'center'; c.fillStyle = '#efe0c1'; c.font = `${Math.round(unit * .015)}px sans-serif`;
      c.fillText('WHAT WE ARE - #1', w / 2, h * .91);
      if (t > 56) {
        c.globalAlpha = ease((t - 56) / 1.4);
        c.fillText('CREATIVE DIRECTION & MUSIC / ANDY J MYERS', w / 2, h * .82);
        c.fillText('VISUAL ENGINEERING / CODEX', w / 2, h * .855);
      }
      c.restore();
      c.fillStyle = `rgba(7,10,20,${1 - Math.min(ease(t / 1.1), ease((duration - t) / 1.5))})`; c.fillRect(0, 0, w, h);
      if (frame % fps === 0 && [2, 6, 13, 20, 29, 36, 42, 49, 55, 58].includes(t)) fs.writeFileSync(path.join(output, `preview-${square ? 'square' : 'landscape'}-${t}s.png`), canvas.toBuffer('image/png'));
      if (!child.stdin.write(canvas.data())) await once(child.stdin, 'drain');
      if (frame % (fps * 10) === 0) console.log(`${label}: ${t} / 60s`);
    }
    child.stdin.end(); await done; console.log(file);
  } catch (err) { child.stdin.destroy(); child.kill(); await done.catch(() => {}); throw err; }
}
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'edit-details.json'), JSON.stringify({ duration, fps, speed: 'Rolling / 0.68x', music, audioStart, cues, titles }, null, 2));
(async () => { await render(false); await render(true); })().catch(err => { console.error(err); process.exitCode = 1; });
