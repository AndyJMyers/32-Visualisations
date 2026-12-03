const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { createCanvas } = require('@napi-rs/canvas');
global.window = {};
require('../ocean-deep');
const [music, output] = process.argv.slice(2);
if (!music || !output) throw Error('Usage: node tools/capture-ocean-deep-promo.js MUSIC OUTPUT');
const ffmpeg = process.env.FFMPEG_PATH || 'C:/Program Files/CEWE Creator/CEWE Creator/ffmpeg.exe';
const duration = 45, fps = 30, audioStart = 6, sampleRate = 8000;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const cues = [
  { start: 0, form: 'expedition', offset: 0, rate: 1.5 },
  { start: 7, form: 'moonlit', offset: 24, rate: 2 },
  { start: 13, form: 'expedition', offset: 45, rate: 2 },
  { start: 19, form: 'lanterns', offset: 64, rate: 2 },
  { start: 25, form: 'porthole', offset: 84, rate: 2 },
  { start: 31, form: 'expedition', offset: 106, rate: 3 },
  { start: 39, form: 'sonar', offset: 130, rate: 1 },
];
const titles = [
  { at: .35, words: ['OCEAN DEEP', 'A 32 VISUALISATIONS PRODUCTION'], color: '#bce6e2', hold: 2.5, y: .20, size: .075, burstDuration: 1.6 },
  { at: 7.4, words: ['LEAVE THE LIGHT BEHIND'], color: '#e6dec4', hold: 1.8, size: .046, y: .20, burstDuration: 1.4 },
  { at: 19.5, words: ['THE DARKNESS IS ALIVE'], color: '#6ef5d0', hold: 1.8, size: .047, y: .20, burstDuration: 1.5 },
  { at: 25.4, words: ['CREATIVE DIRECTION / MUSIC', 'ANDY J MYERS'], color: '#d9ac67', hold: 1.6, size: .03, y: .20, burstDuration: 1.5 },
  { at: 32, words: ['VISUAL ENGINEERING', 'CODEX'], color: '#75d5d0', hold: 1.6, size: .035, y: .20, burstDuration: 1.5 },
  { at: 39.5, words: ['OCEAN DEEP', 'YOUR MUSIC. AN EXTRAORDINARY VIEW.'], color: '#e5b26e', hold: 20, y: .20, size: .07 },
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
    let size = unit * (i ? .025 : cue.size || .055); c.font = `bold ${size}px Georgia`;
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
  const textures = titles.map(cue => titleTexture(cue, w, h)), file = path.join(output, `Ocean-Deep-Mariana-Blues-${format}.mp4`);
  const child = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${w}x${h}`, '-framerate', String(fps), '-i', 'pipe:0', '-ss', String(audioStart), '-i', music, '-t', String(duration), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libopenh264', '-b:v', '12M', '-threads', '2', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-af', `loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.8,afade=t=out:st=${duration - 2}:d=2`, '-movflags', '+faststart', file], { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  let errors = '', pipeError; child.stderr.on('data', data => { errors += data; }); child.stdin.on('error', err => { pipeError = err; });
  const done = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', code => code === 0 ? resolve() : reject(Error(errors))); }); done.catch(() => {});
  let previous = -1;
  try {
    for (let frame = 0; frame < duration * fps; frame++) {
      if (pipeError) throw pipeError;
      const t = frame / fps, index = cues.findLastIndex(cue => t >= cue.start), cue = cues[index], age = t - cue.start;
      if (index !== previous && previous >= 0) oc.drawImage(art, 0, 0); previous = index;
      const [bass, mid, treble] = levels[frame].map((v, i) => clamp(v * gains[i]));
      ac.save();
      const zoom = 1 + .035 * ease(age / 5);
      ac.translate(w / 2, h / 2); ac.scale(zoom, zoom); ac.translate(-w / 2, -h / 2);
      window.OceanDeep.draw(ac, w, h, (cue.offset + age * cue.rate) * 1000, { form: cue.form, bass, mid, treble, showTitle: false });
      ac.restore();
      c.drawImage(art, 0, 0);
      if (index && age < .85) {
        const f=ease(age/.85); c.save(); c.globalAlpha=1-f; c.drawImage(old,0,0); c.restore();
        c.save(); c.globalAlpha=Math.sin(f*Math.PI)*.8;
        for(let j=0;j<4;j++) { c.beginPath(); c.ellipse(w*.5,h*.6,unit*(.05+f*.9+j*.05),unit*(.015+f*.28+j*.02),0,0,Math.PI*2); c.strokeStyle='#e8e5c4'; c.lineWidth=2; c.stroke(); } c.restore();
      }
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
            const a = j * 2.39996 + burst * .65, radius = burst * unit * (.025 + j % 9 * .007);
            c.save(); c.globalAlpha = 1 - ease(burst / burstDuration); c.translate(p.x + p.w / 2 + Math.cos(a) * radius + burst * unit * .09, y - tex.canvas.height / 2 + p.y + p.h / 2 + Math.sin(a) * radius + -burst * unit * .08); c.rotate(burst * (j % 5 - 2) * .65);
            c.beginPath(); c.ellipse(0,0,p.w*.65,p.h*.38,Math.sin(j)*.5,0,Math.PI*2); c.clip(); c.drawImage(tex.canvas, p.x, p.y, p.w, p.h, -p.w / 2, -p.h / 2, p.w, p.h); c.restore();
          });
        }
        c.restore();
      });
      c.save(); c.textAlign = 'center'; c.fillStyle = '#f0e0c0'; c.shadowColor = '#071421'; c.shadowBlur = 5; c.font = `${Math.round(unit * .014)}px sans-serif`; c.fillText(`${path.basename(music, path.extname(music)).toUpperCase()} / ANDY J MYERS`, w / 2, h * .965);
      if (t >= 40) { c.globalAlpha = ease((t - 40) / 1); c.fillText('FIVE ALCHEMIES / THE DAMNED', w / 2, h * .84); }
      c.restore();
      c.fillStyle = `rgba(5,12,23,${1 - Math.min(ease(t / .9), ease((duration - t) / 1.4))})`; c.fillRect(0, 0, w, h);
      if (frame % fps === 0 && [2, 5, 8, 11, 15, 18, 22, 25, 29, 32, 35, 37, 40, 43].includes(t)) fs.writeFileSync(path.join(output, `preview-${square ? 'square' : 'landscape'}-${t}s.png`), canvas.toBuffer('image/png'));
      if (!child.stdin.write(canvas.data())) await once(child.stdin, 'drain');
      if (frame % (fps * 10) === 0) console.log(`${format}: ${t} / ${duration}s`);
    }
    child.stdin.end(); await done; console.log(file);
  } catch (err) { child.stdin.destroy(); child.kill(); await done.catch(() => {}); throw err; }
}
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'edit-details.json'), JSON.stringify({ duration, fps, music, audioStart, cues, titles }, null, 2));
(async () => { await render(false); await render(true); })().catch(err => { console.error(err); process.exitCode = 1; });
