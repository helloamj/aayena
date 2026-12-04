(() => {
const {D, $, fmt, esc, byId, addItem, waLink, reduce} = window.Aayena;
/* ---------- builder ---------- */
const SHAPES = [['round','Round'],['rect','Rectangle']];
const TRIMS = [['florals','Crochet florals',3499],['pearls','Pearl beads',1999]];
const COLORS = D.colorways;
const radio = (name, id, label, extra='') => `<div class="opt"><input type="radio" name="${name}" id="${name}-${id}" value="${id}"><label for="${name}-${id}">${extra}${label}</label></div>`;
$('#opt-shape').innerHTML = SHAPES.map(([id,l]) => radio('shape', id, l)).join('');
$('#opt-trim').innerHTML = TRIMS.map(([id,l]) => radio('trim', id, l)).join('');
$('#opt-color').innerHTML = Object.entries(COLORS).map(([id,o]) => radio('color', id, o.label, `<span class="sw">${o.c.slice(0,4).map(c => `<i style="background:${c}"></i>`).join('')}</span>`)).join('');

const spec = {shape:'round', trim:'florals', color:'sunset', msg:''};
const form = $('#cfg');
function syncForm() {
  form.querySelector(`#shape-${spec.shape}`).checked = true;
  form.querySelector(`#trim-${spec.trim}`).checked = true;
  form.querySelector(`#color-${spec.color}`).checked = true;
  $('#msg').value = spec.msg;
}
function preset(id) {
  const p = byId[id]; if (!p) return;
  Object.assign(spec, {shape: p.shape === 'Round' ? 'round' : 'rect', trim: p.trim, color: p.color});
  syncForm(); update(true);
}
const trimInfo = id => TRIMS.find(t => t[0] === id);
function specText() {
  return `${SHAPES.find(s => s[0] === spec.shape)[1]} · ${trimInfo(spec.trim)[1]} · ${COLORS[spec.color].label} colorway${spec.msg ? ` · Message: “${spec.msg}”` : ''}`;
}
function update(animate) {
  const price = trimInfo(spec.trim)[2];
  $('#cfgPrice').textContent = fmt(price);
  $('#cfgWa').href = waLink(`Hi Aayena! I'd love a custom mirror:\n${specText()}\n\nCould you share the price and timeline?`);
  draw(animate);
}
form.addEventListener('change', e => {
  if (e.target.name in spec) { spec[e.target.name] = e.target.value; update(e.target.name !== 'msg'); }
});
$('#msg').addEventListener('input', e => { spec.msg = e.target.value; update(false); });
form.addEventListener('submit', e => e.preventDefault());
$('#cfgAdd').addEventListener('click', () => addItem({key:'custom-' + JSON.stringify(spec), name:'Custom mirror', img:cv.toDataURL('image/jpeg', .7), price:trimInfo(spec.trim)[2], note:specText()}));

/* ---------- mirror canvas ---------- */
const cv = $('#mirror'), ctx = cv.getContext('2d');
let S = 1000, animStart = 0, raf = 0;
function sizeCanvas() {
  const w = cv.getBoundingClientRect().width || 500, dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr); cv.height = cv.width; S = cv.width; draw(false);
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const easeBack = x => { const s = 2.2; x -= 1; return 1 + (s + 1) * x * x * x + s * x * x; };

function geom() {
  const cx = S / 2, cy = S * 0.46;
  return spec.shape === 'round' ? {cx, cy, R:S * 0.31, round:true} : {cx, cy, w:S * 0.48, h:S * 0.62, round:false};
}
function glassPath(g, o = 0) {
  ctx.beginPath();
  if (g.round) ctx.arc(g.cx, g.cy, g.R + o, 0, Math.PI * 2);
  else { const r = S * 0.012; ctx.roundRect(g.cx - g.w / 2 - o, g.cy - g.h / 2 - o, g.w + 2 * o, g.h + 2 * o, r + o * .3); }
}
function perimeter(g, offset, spacing) {
  const pts = [];
  if (g.round) {
    const R = g.R + offset, n = Math.max(6, Math.round(2 * Math.PI * R / spacing));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push({x:g.cx + R * Math.cos(a), y:g.cy + R * Math.sin(a), a:a + Math.PI / 2}); }
  } else {
    const w = g.w + 2 * offset, h = g.h + 2 * offset, x0 = g.cx - w / 2, y0 = g.cy - h / 2, L = 2 * (w + h);
    const n = Math.max(8, Math.round(L / spacing));
    for (let i = 0; i < n; i++) {
      let d = (i + .5) * L / n, x, y, a;
      if (d < w) { x = x0 + d; y = y0; a = 0; }
      else if ((d -= w) < h) { x = x0 + w; y = y0 + d; a = Math.PI / 2; }
      else if ((d -= h) < w) { x = x0 + w - d; y = y0 + h; a = Math.PI; }
      else { d -= w; x = x0; y = y0 + h - d; a = -Math.PI / 2; }
      pts.push({x, y, a});
    }
  }
  return pts;
}
function flower(s, petal, center) {
  ctx.fillStyle = petal; ctx.strokeStyle = 'rgba(30,27,38,.35)'; ctx.lineWidth = s * .05;
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(0, -s * .5, s * .3, s * .5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, s * .26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(30,27,38,.25)';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.arc(Math.cos(a) * s * .13, Math.sin(a) * s * .13, s * .035, 0, Math.PI * 2); ctx.fill(); }
}
function butterfly(s, col) {
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(30,27,38,.4)'; ctx.lineWidth = s * .05;
  [[-1,-1,.42,.36],[1,-1,.42,.36],[-1,1,.3,.26],[1,1,.3,.26]].forEach(([sx,sy,rx,ry]) => { ctx.beginPath(); ctx.ellipse(sx * s * .3, sy * s * .22, s * rx, s * ry, sx * sy * .5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = '#F4EADB'; ctx.fillRect(-s * .05, -s * .45, s * .1, s * .9);
}
function car(s, col) {
  const L = s * 1.25, W = s * .62;
  ctx.fillStyle = col; ctx.strokeStyle = '#1E1B26'; ctx.lineWidth = s * .06;
  ctx.beginPath(); ctx.roundRect(-L / 2, -W / 2, L, W, W * .35); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(30,27,38,.75)';
  ctx.beginPath(); ctx.roundRect(-L * .08, -W * .34, L * .32, W * .68, W * .12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-L * .42, -W * .07, L * .3, W * .14);
}
function shell(s, col, r) {
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(80,50,30,.55)'; ctx.lineWidth = s * .045;
  ctx.beginPath(); ctx.moveTo(0, s * .45);
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; const rr = s * (.55 + (i % 2) * .06); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .95); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; ctx.beginPath(); ctx.moveTo(0, s * .42); ctx.lineTo(Math.cos(a) * s * .52, Math.sin(a) * s * .5); ctx.stroke(); }
  if (r() < .5) { ctx.fillStyle = 'rgba(120,80,50,.35)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc((r() - .5) * s * .6, -r() * s * .35, s * .04, 0, 7); ctx.fill(); } }
}
function pearl(rad, col) {
  const g = ctx.createRadialGradient(-rad * .35, -rad * .35, rad * .1, 0, 0, rad);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.22));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,27,38,.25)'; ctx.lineWidth = rad * .12; ctx.stroke();
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function drawGlass(g) {
  const r = rng(7);
  ctx.save(); ctx.shadowColor = 'rgba(30,27,38,.3)'; ctx.shadowBlur = S * .035; ctx.shadowOffsetY = S * .02;
  glassPath(g, S * .006); ctx.fillStyle = '#D9E2E8'; ctx.fill(); ctx.restore();
  ctx.save(); glassPath(g); ctx.clip();
  const top = g.round ? g.cy - g.R : g.cy - g.h / 2, bot = g.round ? g.cy + g.R : g.cy + g.h / 2;
  const sky = ctx.createLinearGradient(0, top, 0, bot);
  sky.addColorStop(0, '#9FD3F2'); sky.addColorStop(.5, '#DDF0FA'); sky.addColorStop(1, '#BFE0C4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {
    const ang = r() * Math.PI * 2, rad = (g.round ? g.R : g.h / 2) * (.75 + r() * .45);
    const x = g.cx + Math.cos(ang) * rad * (g.round ? 1 : g.w / g.h), y = g.cy + Math.sin(ang) * rad;
    ctx.fillStyle = `rgba(${50 + r() * 40 | 0},${100 + r() * 50 | 0},${45 + r() * 30 | 0},${.45 + r() * .3})`;
    ctx.beginPath(); ctx.arc(x, y, S * (.04 + r() * .06), 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,35,30,.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ang = r() * Math.PI * 2; let x = g.cx + Math.cos(ang) * S * .4, y = g.cy + Math.sin(ang) * S * .4;
    ctx.lineWidth = S * .006; ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (g.cx - x) * (.18 + r() * .1) + (r() - .5) * S * .05; y += (g.cy - y) * (.18 + r() * .1) + (r() - .5) * S * .05; ctx.lineTo(x, y); ctx.lineWidth *= .8; }
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(g.cx - S * .3, top, g.cx + S * .1, bot);
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.42, 'rgba(255,255,255,.0)'); sheen.addColorStop(.5, 'rgba(255,255,255,.45)'); sheen.addColorStop(.58, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, S, S);
  ctx.restore();
  glassPath(g); ctx.lineWidth = S * .007; ctx.strokeStyle = '#F2F6F8'; ctx.stroke();
}
function draw(animate) {
  if (animate && !reduce) { animStart = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  else frame(performance.now() + 1e5);
}
function frame(now) {
  const t = Math.min(1, (now - animStart) / 900);
  const g = geom(), cols = COLORS[spec.color].c, r = rng(spec.trim.length * 31 + spec.color.length);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#EEE3CF'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = 'rgba(30,27,38,.05)';
  for (let y = S * .04; y < S; y += S * .06) for (let x = S * .04 + ((y / (S * .06)) % 2) * S * .03; x < S; x += S * .06) { ctx.beginPath(); ctx.arc(x, y, S * .004, 0, 7); ctx.fill(); }
  drawGlass(g);
  let items = [];
  if (spec.trim === 'florals') {
    const s = S * .062;
    perimeter(g, S * .012, s * 1.75).forEach((p, i) => items.push({p, s, kind: i % 4 === 2 ? 'fly' : 'flower', col: cols[i % 4 === 2 ? 0 : (i * 3) % 5], c2: cols[4] === '#FFFFFF' ? '#FFF7E8' : cols[4]}));
  } else if (spec.trim === 'cars') {
    const s = S * .046;
    perimeter(g, S * .01, s * 1.35).forEach((p, i) => items.push({p, s, kind:'car', col: ['#FF3D7F','#F2552C','#FFD84D','#3CB371','#3E8EDE','#9B6BFF','#E3262E'][(i + (spec.color === 'sunset' ? 0 : 2)) % 7]}));
    if (spec.color !== 'sunset') items.forEach((it, i) => it.col = cols[i % 4]);
  } else if (spec.trim === 'shells') {
    const s = S * .058;
    perimeter(g, S * .012, s * 1.25).forEach((p, i) => { items.push({p, s:s * (.85 + r() * .35), kind:'shell', col: cols[2 + i % 3]}); if (i % 2) items.push({p:{...p, x:p.x + Math.cos(p.a) * s * .5, y:p.y + Math.sin(p.a) * s * .5}, s:s * .18, kind:'pearl', col:'#FFFFFF'}); });
  } else {
    const rad = S * .0115;
    [-1, 0, 1].forEach(row => perimeter(g, S * .012 + row * rad * 2.15, rad * 2.2).forEach((p, i) => items.push({p, s:rad, kind:'pearl', col: cols[spec.color === 'cream' ? (i % 3 === 0 ? 1 : 0) : (row + 1) % 4]})));
  }
  const N = items.length;
  items.forEach((it, i) => {
    const k = Math.max(0, Math.min(1, (t * N * 1.25 - i * (it.kind === 'pearl' && spec.trim === 'pearls' ? .33 : 1)) / 4));
    if (k <= 0) return;
    const sc = easeBack(k);
    ctx.save(); ctx.translate(it.p.x, it.p.y); ctx.rotate(it.kind === 'car' ? it.p.a : it.kind === 'shell' ? it.p.a + Math.PI : (it.kind === 'flower' ? i * .7 : it.p.a)); ctx.scale(sc, sc);
    if (it.kind === 'flower') flower(it.s, it.col, it.c2);
    else if (it.kind === 'fly') butterfly(it.s * .9, it.col);
    else if (it.kind === 'car') car(it.s, it.col);
    else if (it.kind === 'shell') shell(it.s, it.col, r);
    else pearl(it.s, it.col);
    ctx.restore();
  });
  if (spec.msg.trim()) {
    const bottom = g.round ? g.cy + g.R + S * .06 : g.cy + g.h / 2 + S * .045, ty = Math.min(bottom + S * .05, S * .9);
    ctx.strokeStyle = '#1E1B26'; ctx.lineWidth = S * .003; ctx.beginPath(); ctx.moveTo(g.cx - S * .02, bottom - S * .03); ctx.lineTo(g.cx, ty - S * .02); ctx.stroke();
    ctx.save(); ctx.translate(g.cx, ty); ctx.rotate(-.05);
    ctx.font = `italic ${S * .036}px "DM Serif Display", Georgia, serif`;
    const tw = Math.max(S * .16, ctx.measureText(spec.msg).width + S * .07), th = S * .07;
    ctx.fillStyle = '#1E1B26'; ctx.beginPath(); ctx.roundRect(-tw / 2 + S * .006, -th * .3 + S * .008, tw, th, S * .012); ctx.fill();
    ctx.fillStyle = '#FBE7A1'; ctx.beginPath(); ctx.roundRect(-tw / 2, -th * .3, tw, th, S * .012); ctx.fill(); ctx.lineWidth = S * .004; ctx.stroke();
    ctx.fillStyle = '#8B0A0A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(spec.msg, 0, th * .2);
    ctx.restore();
  }
  if (t < 1) raf = requestAnimationFrame(frame);
}
syncForm(); update(false);
if ('ResizeObserver' in window) new ResizeObserver(() => sizeCanvas()).observe(cv); else sizeCanvas();
if (document.fonts && document.fonts.load) document.fonts.load('italic 40px "DM Serif Display"').then(() => draw(false)).catch(() => {});


/* ---------- quiz ---------- */
const QUIZ = [
  {q:'Pick your perfect Sunday.', a:[['Brunch on a garden patio','garden'],['Getting ready for a wedding','pearl'],['Rearranging my whole room','convex']]},
  {q:'Your room, in one word?', a:[['Cozy','garden'],['Glossy','pearl'],['Bold','convex']]},
  {q:'Caption for your mirror selfie?', a:[['touch grass','garden'],['soft launch','pearl'],['the whole room in one shot','convex']]},
];
let qi = 0, picks = [];
const qcard = $('#qcard');
const dots = () => `<div class="qdots">${QUIZ.map((_, i) => `<i class="${i <= qi ? 'on' : ''}"></i>`).join('')}</div>`;
function renderQuiz() {
  if (qi < QUIZ.length) {
    const q = QUIZ[qi];
    qcard.innerHTML = `${dots()}<p class="eyebrow" style="margin-top:22px;color:var(--butter)">Question ${qi + 1} of ${QUIZ.length}</p>
      <p class="qtext">${q.q}</p>
      <div class="answers">${q.a.map(([t, id]) => `<button type="button" data-ans="${id}">${t}</button>`).join('')}</div>`;
  } else {
    const tally = {}; picks.forEach(p => tally[p] = (tally[p] || 0) + 1);
    let best = picks[picks.length - 1]; Object.entries(tally).forEach(([k, v]) => { if (v > tally[best]) best = k; });
    const p = byId[best];
    qcard.innerHTML = `${dots()}<div class="qres" style="margin-top:30px">${p.images[0] ? `<img src="${p.images[0]}" alt="${esc(p.alt)}">` : `<div style="position:relative;aspect-ratio:3/4;width:100%;max-width:220px">${window.Aayena.phImg()}</div>`}
      <div><p class="eyebrow" style="color:var(--butter);margin-bottom:10px">Your match</p><h3>You’re a <span class="it">${esc(p.name)}.</span></h3><p>${esc(p.desc)}</p>
      <div class="cta-row"><button class="btn btn-paper btn-sm" data-add="${p.id}">Add to bag${p.price == null ? '' : ' · ' + fmt(p.price)}</button><a class="btn btn-sm" style="--bg:transparent;border-color:rgba(247,241,230,.5)" href="${window.Aayena.pHref(p.id)}">See it</a></div>
      <div class="cta-row" style="gap:22px"><button class="ulink" data-preset="${p.id}" style="color:var(--butter)">Customise it</button><button class="ulink" id="retake">Retake</button></div></div></div>`;
  }
}
qcard.addEventListener('click', e => {
  const b = e.target.closest('[data-ans]'); if (b) { picks.push(b.dataset.ans); qi++; renderQuiz(); }
  if (e.target.id === 'retake') { qi = 0; picks = []; renderQuiz(); }
});
renderQuiz();
document.addEventListener('click', e => {
  const p = e.target.closest('[data-preset]');
  if (p) { preset(p.dataset.preset); document.getElementById('build').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }
});
const start = new URLSearchParams(location.search).get('from'); if (start && TRIMS.some(t => t[0] === byId[start]?.trim)) preset(start);
})();
