// =====================================================================
//  styles/neon-grid/kit.js — cinematic kinetic-type motion graphics on a dark blueprint grid.
//  Learned from a "Claude motion" reference reel (studied locally, not copied): navy stage, a 2D blueprint grid,
//  a perspective 3D floor that scrolls, heavy white glowing type with a hair of chromatic split, ONE hot accent
//  (orange = action / the thing that ships), outlined geometric shapes, drifting dust, a bloom pass. Motion on 1s.
//  Built on kit/core.js. Helpers are prefixed `ng`. Needs from the piece head: CX (caption centre x).
// =====================================================================
const NG = {
  ground: '#070b14', navy: '#0c1628', deep: '#04070d',
  grid: 'rgba(110,160,255,0.11)', gridHi: 'rgba(130,180,255,0.22)', floor: 'rgba(120,170,255,0.30)',
  ink: '#f2f5ff', dim: 'rgba(200,214,240,0.55)', accent: '#ff6a3d', accentHex: '#ff6a3d', hot: '#ffb08f',
};
const NG_SANS = '"Segoe UI Black", "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif';
const NG_SANS_LIGHT = '"Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif';

// ---- the stage: vignette + blueprint grid (+ optional perspective floor)
function ngStage(o = {}) {
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.5, H * 0.75);
  g.addColorStop(0, o.core ?? NG.navy); g.addColorStop(1, NG.deep);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore();
  ngGrid(o.cell ?? 90, o.gridAlpha ?? 1, o.drift ?? 0);
  if (o.floor !== false) ngFloor(o.horizon ?? H * 0.58, o.speed ?? 1, o.floorAlpha ?? 1, o.vx ?? W / 2);
}
function ngGrid(cell, al = 1, drift = 0) {
  ctx.save(); ctx.globalAlpha = al; ctx.lineWidth = 1.2;
  const ox = mod(drift * TT * 20, cell), oy = mod(drift * TT * 12, cell);
  for (let x = -W; x < W * 2; x += cell) { ctx.strokeStyle = (Math.round((x + W) / cell) % 4 === 0) ? NG.gridHi : NG.grid; ctx.beginPath(); ctx.moveTo(x + ox, -H); ctx.lineTo(x + ox, H * 2); ctx.stroke(); }
  for (let y = -H; y < H * 2; y += cell) { ctx.strokeStyle = (Math.round((y + H) / cell) % 4 === 0) ? NG.gridHi : NG.grid; ctx.beginPath(); ctx.moveTo(-W, y + oy); ctx.lineTo(W * 2, y + oy); ctx.stroke(); }
  ctx.restore();
}
// a perspective floor below the horizon: rails converge on (vx, horizon), rungs scroll toward the viewer
function ngFloor(hy, speed = 1, al = 1, vx = W / 2) {
  ctx.save(); ctx.globalAlpha = al;
  const fade = ctx.createLinearGradient(0, hy, 0, H * 1.3);
  fade.addColorStop(0, 'rgba(120,170,255,0)'); fade.addColorStop(0.25, NG.floor); fade.addColorStop(1, 'rgba(120,170,255,0.55)');
  ctx.strokeStyle = fade; ctx.lineWidth = 1.6;
  for (let i = -24; i <= 24; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 6, hy); ctx.lineTo(vx + i * 260, H * 1.4); ctx.stroke(); }
  const ph = mod(TT * speed * 0.9, 1);
  for (let k = 0; k < 26; k++) { const z = 26 - k - ph; if (z <= 0.3) continue; const y = hy + (H * 0.9) / z; if (y > H * 1.4) continue; ctx.beginPath(); ctx.moveTo(-W, y); ctx.lineTo(W * 2, y); ctx.stroke(); }
  // the horizon glow line
  const hg = ctx.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, 'rgba(255,106,61,0)'); hg.addColorStop(0.5, 'rgba(255,106,61,0.55)'); hg.addColorStop(1, 'rgba(255,106,61,0)');
  ctx.strokeStyle = hg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-W, hy); ctx.lineTo(W * 2, hy); ctx.stroke();
  ctx.restore();
}
// drifting dust: n motes in a box, seeded; idle life for every held frame
function ngDust(key, n, x0, y0, x1, y1, o = {}) {
  const R = RNG('dust', key);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const bx = R.r(x0, x1), by = R.r(y0, y1), sp = R.r(8, 40), ph = R.r(0, TAU), s = R.r(1.2, 3.6);
    const x = bx + Math.sin(TT * 0.7 + ph) * 18, y = y0 + mod(by - y0 - TT * sp * (o.rise ?? 1), y1 - y0);
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(TT * 3 + ph * 3));
    ctx.globalAlpha = tw * (o.al ?? 0.7); ctx.fillStyle = i % 7 === 0 ? NG.accent : NG.ink;
    ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---- kinetic type: heavy, glowing, a hair of chromatic split. o.frac writes on per glyph (each glyph springs up)
function ngText(str, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight ?? 900} ${size}px ${o.font ?? NG_SANS}`; ctx.textBaseline = 'alphabetic';
  const track = (o.track ?? -0.02) * size, chars = [...str];
  const ws = chars.map((c) => ctx.measureText(c).width), total = ws.reduce((a, b) => a + b, 0) + track * (chars.length - 1);
  let cx = x - (o.align === 'center' ? total / 2 : o.align === 'right' ? total : 0);
  const n = chars.length, frac = clamp(o.frac ?? 1), col = o.color ?? NG.ink, glow = o.glow ?? 0.8;
  for (let i = 0; i < n; i++) {
    const k = clamp(frac * n - i);   // this glyph's own 0..1
    if (k > 0 && chars[i] !== ' ') {
      const u = springEase(k * 0.45, 260, 18), dy = (1 - u) * size * 0.55, al = clamp(k * 3);
      ctx.save(); ctx.translate(cx, y + dy); ctx.globalAlpha = al * (o.al ?? 1);
      if (o.split !== 0) {   // chromatic split
        const sp = (o.split ?? 0.035) * size * (1 - u * 0.6);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,60,60,0.35)'; ctx.fillText(chars[i], -sp, 0);
        ctx.fillStyle = 'rgba(60,160,255,0.35)'; ctx.fillText(chars[i], sp, 0);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (glow) { ctx.shadowColor = o.glowColor ?? (col === NG.accent ? 'rgba(255,106,61,0.9)' : 'rgba(170,200,255,0.75)'); ctx.shadowBlur = size * 0.22 * glow; }
      ctx.fillStyle = col; ctx.fillText(chars[i], 0, 0);
      ctx.restore();
    }
    cx += ws[i] + track;
  }
  ctx.restore();
  return total;
}
// a mono "terminal" line with a blinking caret; o.count types it on
function ngMono(str, x, y, size, o = {}) {
  ctx.save(); ctx.font = `600 ${size}px ${MONO}`; ctx.textBaseline = 'alphabetic';
  const n = Math.min(o.count ?? str.length, str.length), s = str.slice(0, n);
  ctx.shadowColor = 'rgba(170,200,255,0.6)'; ctx.shadowBlur = 10;
  if (o.prompt) { ctx.fillStyle = NG.accent; ctx.fillText(o.prompt, x, y); x += ctx.measureText(o.prompt + ' ').width; }
  ctx.fillStyle = o.color ?? NG.ink; ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width;
  if (o.caret !== false && (o.caretOn ?? (Math.floor(TT * 2.2) % 2 === 0 || n < str.length))) { ctx.fillStyle = NG.accent; ctx.shadowColor = 'rgba(255,106,61,0.9)'; ctx.fillRect(x + w + 6, y - size * 0.8, size * 0.52, size * 0.95); }
  ctx.restore(); return w;
}
// a thin panel whose border draws on (frac 0..1), with a faint fill
function ngPanel(x, y, w, h, o = {}) {
  const P = rrectPts(x, y, w, h, o.r ?? 18, 8), frac = clamp(o.frac ?? 1);
  ctx.save();
  if (frac >= 1 && o.fill !== false) { trace(P, true); ctx.fillStyle = o.fill ?? 'rgba(12,22,40,0.72)'; ctx.fill(); }
  const S = subPath(resample(P, true, 6), frac);
  ctx.beginPath(); S.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.lineWidth = o.lw ?? 2.5; ctx.strokeStyle = o.color ?? 'rgba(160,195,255,0.65)'; ctx.shadowColor = o.glowColor ?? 'rgba(120,170,255,0.6)'; ctx.shadowBlur = 12; ctx.stroke();
  ctx.restore();
}
// outlined geometric shapes: 'circle' | 'diamond' | 'square' | 'tri' | 'hex' | 'plus'
function ngShapePts(type, x, y, r, rot = 0) {
  const poly = (n, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + rot + i / n * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  if (type === 'circle') return ellipsePts(x, y, r, r, 0, 56);
  if (type === 'diamond') return poly(4, -Math.PI / 2);
  if (type === 'square') return poly(4, -Math.PI / 4);
  if (type === 'tri') return poly(3, -Math.PI / 2);
  if (type === 'hex') return poly(6, 0);
  const a = r * 0.32; return [[x - a, y - r], [x + a, y - r], [x + a, y - a], [x + r, y - a], [x + r, y + a], [x + a, y + a], [x + a, y + r], [x - a, y + r], [x - a, y + a], [x - r, y + a], [x - r, y - a], [x - a, y - a]];
}
function ngShape(type, x, y, r, o = {}) {
  const P = ngShapePts(type, x, y, r, o.rot ?? 0);
  ctx.save(); trace(P, true);
  if (o.fill) { ctx.fillStyle = o.fill; ctx.shadowColor = o.fill; ctx.shadowBlur = r * 0.5; ctx.fill(); ctx.shadowBlur = 0; }
  ctx.lineWidth = o.lw ?? Math.max(2, r * 0.07); ctx.strokeStyle = o.color ?? NG.ink; ctx.shadowColor = o.glowColor ?? (o.color === NG.accent ? 'rgba(255,106,61,0.9)' : 'rgba(170,200,255,0.7)'); ctx.shadowBlur = o.glow ?? 16;
  ctx.globalAlpha = o.al ?? 1; ctx.stroke(); ctx.restore();
}
// the hero: the orange core — a glowing dot with a breathing ring. Sets SPARK_AT for the anchor check.
function ngCore(x, y, r, o = {}) {
  SPARK_AT = toScreen(x, y);
  const br = 1 + 0.05 * Math.sin(TT * TAU * 1.1);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(255,140,90,0.55)'); g.addColorStop(1, 'rgba(255,106,61,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
  ctx.fillStyle = NG.accent; ctx.shadowColor = NG.accent; ctx.shadowBlur = r * 1.2; ctx.beginPath(); ctx.arc(x, y, r * br, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#fff3ec'; ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.2, r * 0.38, 0, TAU); ctx.fill();
  if (o.ring !== false) { ctx.strokeStyle = 'rgba(255,106,61,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * (1.7 + 0.25 * mod(TT * 1.2, 1)), 0, TAU); ctx.globalAlpha = 1 - mod(TT * 1.2, 1); ctx.stroke(); }
  ctx.restore();
}
// a light streak (speed line) from a to b, head at frac
function ngStreak(ax, ay, bx, by, frac, o = {}) {
  const hx = lerp(ax, bx, clamp(frac)), hy = lerp(ay, by, clamp(frac)), tl = o.tail ?? 0.25;
  const tx = lerp(ax, bx, clamp(frac - tl)), ty = lerp(ay, by, clamp(frac - tl));
  ctx.save(); const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,106,61,0)'); g.addColorStop(1, o.color ?? NG.hot);
  ctx.strokeStyle = g; ctx.lineWidth = o.w ?? 4; ctx.lineCap = 'round'; ctx.shadowColor = NG.accent; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke(); ctx.restore();
}

// ---- post: bloom (downsampled bright pass, blurred, added) + vignette
let NG_BLOOM = null;
function ngPost(o = {}) {
  const cv = ctx.canvas;
  if (!NG_BLOOM) { NG_BLOOM = document.createElement('canvas'); NG_BLOOM.width = W / 4; NG_BLOOM.height = H / 4; }
  const b = NG_BLOOM.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.filter = 'none'; b.clearRect(0, 0, NG_BLOOM.width, NG_BLOOM.height);
  b.filter = 'brightness(0.75) contrast(2.4) blur(5px)'; b.drawImage(cv, 0, 0, NG_BLOOM.width, NG_BLOOM.height); b.filter = 'none';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.bloom ?? 0.55; ctx.imageSmoothingEnabled = true; ctx.drawImage(NG_BLOOM, 0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  // vignette: a circle on portrait frames; on wide frames an ellipse the frame's shape (a circle there darkened the side
  // columns ~40% more than the centre — on a 16:9 four-card layout the left numbers read as "not landed yet")
  const ax = Math.max(1, W / H);
  ctx.translate(W / 2, H / 2); ctx.scale(ax, 1);
  const v = ctx.createRadialGradient(0, 0, H * 0.3, 0, 0, H * 0.72);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(-W / 2 / ax, -H / 2, W / ax, H);
  ctx.restore();
}

// captions at screen size (DEFER)
const ngCaption = (str, y = 1420, size = 54) => { const f = () => ngText(str, CX, y, size, { align: 'center', weight: 600, font: NG_SANS_LIGHT, color: NG.dim, glow: 0.3, split: 0, frac: ev(E0 + 0.2, 0.5) }); if (DEFER) DEFER.push(f); else f(); };

// =====================================================================
//  STYLE — the renderer's hooks (styles/README.md)
// =====================================================================
const STYLE = {
  name: 'neon-grid',
  paper: '#070b14',
  backdrop(c) { fillAll(c); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ngGrid(90, 0.8, 0); ctx.restore(); },
  window(P, key, src, o) {   // the world through a glowing outline
    ctx.save(); trace(P, true); ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore();
    ctx.save(); trace(P, true); ctx.lineWidth = 4; ctx.strokeStyle = NG.accent; ctx.shadowColor = NG.accent; ctx.shadowBlur = 24; ctx.stroke(); ctx.restore();
  },
  blob(P, c) { ctx.save(); trace(P, true); ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 40; ctx.fill(); ctx.restore(); },
  hero(x, y, r) { ngCore(x, y, r * 0.5); },
  heroColor: '#ff6a3d',
  heroPts: (x, y, r) => ellipsePts(x, y, r * 0.5, r * 0.5, 0, 96),
  post() { ngPost(); },
  ones: true,
};
