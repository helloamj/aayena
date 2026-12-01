(() => {
const {D, $, $$, fmt, esc, byId, card, addProduct, waLink, observeNew, reduce, phImg} = window.Aayena;
const id = new URLSearchParams(location.search).get('id');
const p = byId[id] || D.products[0];
const mood = D.moods.find(m => m.id === p.mood);
document.title = `${p.name} mirror · Aayena`;
document.querySelector('meta[name="description"]').content = `${p.name} mirror by Aayena — ${p.desc}`;

const media = p.images.map((src, i) => ({type: 'img', src, alt: i ? `${p.name} mirror, close-up of the frame` : p.alt}));
if (p.video) media.splice(1, 0, {type: 'video', ...p.video});
if (!media.length) media.push({type: 'ph'});
const CW = D.colorways;
const SIZES = ['as shown', 'a little bigger', 'a little smaller', 'not sure yet'];

function sizeBlock() {
  if (!p.size) return `<p>every aayena is made to order, so the size can change to suit your wall. tell us where it’s going under “anything extra?” and we’ll confirm the exact dimensions before we start.</p>
`;
  const {w, h} = p.size, S = 2.2, round = p.shape === 'Round';
  const mw = w * S, mh = (round ? w : h) * S, a4w = 21 * S, a4h = 29.7 * S, H = Math.max(mh, a4h) + 30;
  return `<dl><dt>Size</dt><dd>${w} × ${round ? w : h} cm</dd></dl>
    <div class="scale"><svg viewBox="0 0 ${mw + a4w + 60} ${H}" role="img" aria-label="${p.name} next to an A4 sheet for scale">
      ${round ? `<circle cx="${mw / 2 + 10}" cy="${H - mh / 2 - 20}" r="${mw / 2}" fill="#D9E8F0" stroke="#8B0A0A" stroke-width="3"/>` : `<rect x="10" y="${H - mh - 20}" width="${mw}" height="${mh}" fill="#D9E8F0" stroke="#8B0A0A" stroke-width="3"/>`}
      <rect x="${mw + 40}" y="${H - a4h - 20}" width="${a4w}" height="${a4h}" fill="#fff" stroke="#1E1B26" stroke-dasharray="4 4"/>
      <text x="${mw / 2 + 10}" y="${H - 4}" text-anchor="middle" font-size="12" font-family="sans-serif">${esc(p.name)}</text>
      <text x="${mw + 40 + a4w / 2}" y="${H - 4}" text-anchor="middle" font-size="12" font-family="sans-serif">A4 sheet</text>
    </svg><p class="fine">Shown to scale next to an A4 sheet (21 × 29.7 cm).</p></div>`;
}

$('#pdp').innerHTML = `
  <div class="gallery">
    <div class="thumbs" role="tablist" aria-label="Product images">${media.map((m, i) => `<button role="tab" data-i="${i}" aria-current="${i === 0}" aria-label="View image ${i + 1}">${m.type === 'ph' ? '' : `<img src="${m.type === 'video' ? m.poster : m.src}" alt="">`}${m.type === 'video' ? '<span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>' : ''}</button>`).join('')}</div>
    <div>
      <div class="stage" id="stage">${media.map((m, i) => `<div class="slide" data-i="${i}" ${i ? 'hidden' : ''}>${m.type === 'ph' ? phImg('photos coming soon') : m.type === 'video'
        ? `<video src="${m.src}" poster="${m.poster}" muted loop playsinline controls preload="none" aria-label="${esc(p.name)} reel"></video>`
        : `<img src="${m.src}" alt="${esc(m.alt)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="825" height="1100">`}</div>`).join('')}
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}<span class="stage-hint">Click to zoom</span></div>
      <div class="stage-dots" aria-hidden="true">${media.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    </div>
  </div>
  <div class="buy">
    <p class="crumbs"><a href="index.html">home</a> / <a href="shop.html">shop</a> / ${mood ? `<a href="shop.html?mood=${mood.id}">${esc(mood.name.toLowerCase())}</a> / ` : ''}${esc(p.name.toLowerCase())}</p>
    <div class="card-tags" style="margin:0">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    <h1 class="display words">${esc(p.name)} <em>${esc(p.line)}</em></h1>
    <div class="price-row">${p.price == null ? '<b>ask us</b><span>price shared in your DMs</span>' : `<b>${fmt(p.price)}</b><span>starting price · final price confirmed before we make it</span>`}</div>
    <div class="stock"><i></i>made to order · hand-built for you, one piece at a time</div>
    <div class="pstory">${(p.story || [p.desc]).map(t => `<p>${esc(t)}</p>`).join('')}</div>
    ${p.perfectFor ? `<div class="pfor"><span>perfect for</span>${p.perfectFor.map(t => `<b>${esc(t)}</b>`).join('')}</div>` : ''}

    <form class="mio" id="mio" novalidate>
      <div class="mio-head"><h2>make it yours</h2><span>all optional</span></div>
      <div class="mio-row">
        <div class="lab">colourway <span id="cwName">${esc(CW[p.color].label.toLowerCase())}</span></div>
        <div class="swatches" role="radiogroup" aria-label="Colourway">${Object.entries(CW).map(([k, o]) => `<label><input type="radio" name="cw" value="${k}" ${k === p.color ? 'checked' : ''}><span class="sw"><i>${o.c.slice(0, 4).map(c => `<b style="background:${c}"></b>`).join('')}</i>${esc(o.label.toLowerCase())}</span></label>`).join('')}</div>
      </div>
      <div class="mio-row">
        <div class="lab">size</div>
        <div class="moodpick" role="radiogroup" aria-label="Size">${SIZES.map((t, i) => `<input type="radio" name="size" id="sz${i}" value="${t}" ${i ? '' : 'checked'}><label for="sz${i}">${t}</label>`).join('')}</div>
      </div>
      <div class="mio-row field">
        <label for="pers">personalise it</label>
        <input id="pers" maxlength="40" placeholder="a name, a date, a tiny message" autocomplete="off">
      </div>
      <div class="mio-row field">
        <label for="extra">anything extra?</label>
        <textarea id="extra" maxlength="300" placeholder="a different trim, a colour from your room, a deadline, a gift note…"></textarea>
        <span class="counter" id="extraCount">300 characters left</span>
      </div>
      <details class="msg-preview"><summary>preview your message</summary><pre id="msgPreview"></pre></details>
      <button class="btn btn-block btn-order" id="orderBtn" type="button">order this mirror <span class="arr">→</span></button>
      <a class="btn btn-block btn-ghost btn-ig2" id="inqBtn" href="#" target="_blank" rel="noopener"><svg class="ig" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg> or ask us on instagram first</a>
      <p class="fine mio-note">no payment today. after you order, we <b>call you</b> to get every detail right, then send your design to approve.</p>
      <div class="inq-done" id="inqDone" hidden>
        <b>your message is copied ✦</b>
        <p>if it isn’t already typed in the chat, just paste it and hit send. we usually reply the same day.</p>
        <div class="inq-actions"><button type="button" class="btn btn-sm" id="copyAgain">copy message again</button><a class="ulink" id="openAgain" href="#" target="_blank" rel="noopener">open instagram again</a></div>
      </div>
    </form>

    <div class="alt-row">
      <button class="ulink" id="addBtn" type="button">add to bag &amp; keep browsing</button>
    </div>

    <div class="perks">
      <div><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z"/></svg>handmade to order, never mass-produced</div>
      <div><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>price &amp; timeline confirmed before we start</div>
      <div><svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>arrives padded &amp; pre-wired to hang</div>
    </div>
    <div class="acc">
      <details open><summary>details &amp; materials<i></i></summary><div class="in"><dl><dt>materials</dt><dd>${esc(p.mat)}</dd><dt>shape</dt><dd>${esc(p.shape.toLowerCase())}</dd><dt>made</dt><dd>by hand, piece by piece</dd><dt>customise</dt><dd>colours, trinkets, size and shape</dd></dl></div></details>
      <details><summary>size &amp; scale<i></i></summary><div class="in">${sizeBlock()}</div></details>
      <details><summary>delivery &amp; packaging<i></i></summary><div class="in"><p>every mirror is made to order, so we confirm the delivery date on our call and in your design email. it arrives padded and pre-wired for mounting — just find your wall.</p><p>ordering a gift? add it under “anything extra?”.</p></div></details>
      <details><summary>faqs<i></i></summary><div class="in">
        <p><b>how do i order?</b><br>pick your touches above and tap “order this mirror”. we call you to get every detail right, send your design to approve by email, and only then start making it.</p>
        <p><b>can i change the design?</b><br>yes — colours, trinkets, size and shape can all change. tell us under “anything extra?”, or send us your pinterest board in the DM.</p>
        <p><b>can you add a name or date?</b><br>yes — use “personalise it”.</p>
      </div></details>
      <details id="revAcc"><summary>reviews<i></i></summary><div class="in"><div class="rev-wall" id="pRevWall" style="margin-top:0"></div></div></details>
    </div>
  </div></div>`;

/* gallery */
const stage = $('#stage'), slides = $$('.slide', stage), thumbs = $$('.thumbs button'), dots = $$('.stage-dots i');
const mobile = () => matchMedia('(max-width:900px)').matches;
function show(i) {
  slides.forEach((s, k) => { s.hidden = !mobile() && k !== i; const v = s.querySelector('video'); if (v && k !== i) v.pause(); });
  thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i));
  dots.forEach((d, k) => d.classList.toggle('on', k === i));
  const v = slides[i].querySelector('video'); if (v && !mobile() && !reduce) v.play().catch(() => {});
  stage.classList.remove('zoomed');
}
thumbs.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
stage.addEventListener('click', e => {
  if (mobile() || e.target.tagName !== 'IMG') return;
  const img = e.target, r = img.getBoundingClientRect();
  img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
  stage.classList.toggle('zoomed');
});
stage.addEventListener('pointermove', e => {
  if (!stage.classList.contains('zoomed') || e.target.tagName !== 'IMG') return;
  const r = e.target.getBoundingClientRect();
  e.target.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
});
stage.addEventListener('scroll', () => { if (mobile()) { const i = Math.round(stage.scrollLeft / stage.clientWidth); dots.forEach((d, k) => d.classList.toggle('on', k === i)); } }, {passive: true});
const syncMode = () => { slides.forEach((s, k) => s.hidden = !mobile() && k !== +(thumbs.find(t => t.getAttribute('aria-current') === 'true')?.dataset.i || 0)); };
addEventListener('resize', syncMode); syncMode();

/* make it yours → instagram inquiry */
const cw = () => document.querySelector('input[name="cw"]:checked').value;
const val = sel => $(sel).value.trim();
const pageUrl = `${D.siteUrl}product.html?id=${p.id}`;
function message() {
  const lines = [
    `hi aayena! ✨ i’d love the ${p.name} mirror.`,
    pageUrl, '',
    'my choices:',
    `• colourway: ${CW[cw()].label.toLowerCase()}`,
    `• size: ${document.querySelector('input[name="size"]:checked').value}`,
  ];
  if (val('#pers')) lines.push(`• personalise: “${val('#pers')}”`);
  if (val('#extra')) lines.push(`• extra: ${val('#extra')}`);
  lines.push('', 'could you share the price and timeline?');
  return lines.join('\n');
}
const igUrl = () => `https://ig.me/m/${D.instagram}?text=${encodeURIComponent(message())}`;
function sync() {
  $('#cwName').textContent = CW[cw()].label.toLowerCase();
  const left = 300 - $('#extra').value.length;
  $('#extraCount').textContent = `${left} characters left`;
  $('#extraCount').classList.toggle('low', left < 40);
  $('#msgPreview').textContent = message();
  const u = igUrl();
  $('#inqBtn').href = u; $('#openAgain').href = u;
  const sbI = $('#sbInq'); if (sbI) sbI.href = u;
}
async function copy() {
  try { await navigator.clipboard.writeText(message()); return true; }
  catch (e) {
    const t = document.createElement('textarea'); t.value = message(); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} t.remove(); return ok;
  }
}
function sent() {
  copy();
  const d = $('#inqDone'); d.hidden = false;
  d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop');
}
$('#mio').addEventListener('input', sync);
$('#mio').addEventListener('change', sync);
$('#mio').addEventListener('submit', e => e.preventDefault());
$('#inqBtn').addEventListener('click', sent);
$('#copyAgain').addEventListener('click', async e => { const ok = await copy(); e.target.textContent = ok ? 'copied ✓' : 'select the preview to copy'; setTimeout(() => e.target.textContent = 'copy message again', 1800); if (!ok) $('.msg-preview').open = true; });
const add = () => addProduct(p.id, 1, {colour: CW[cw()].label, size: document.querySelector('input[name="size"]:checked').value, personal: val('#pers'), extra: val('#extra')});
$('#addBtn').addEventListener('click', add);
$('#orderBtn').addEventListener('click', () => { add(); location.href = 'checkout.html'; });

/* sticky mobile bar */
const sb = $('#stickyBuy');
sb.innerHTML = `${p.images[0] ? `<img src="${p.images[0]}" alt="">` : '<span></span>'}<div><b>${esc(p.name)}</b><span>${p.price == null ? 'price in your DMs' : 'from ' + fmt(p.price)}</span></div><button class="btn btn-sm btn-order" id="sbOrder" type="button">order this</button>`;
$('#sbOrder').addEventListener('click', () => { add(); location.href = 'checkout.html'; });
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => sb.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#orderBtn'));
sync();

/* how it works */
const steps = [
  ['pick your mirror', 'start with the design closest to your vibe.'],
  ['add your touches', 'colour, size, a name or anything extra — then order.'],
  ['we call you', 'we go over every detail, then email your design to approve.'],
  ['handmade, then home', 'packed with care and pre-wired to hang.'],
];
$('#steps4').innerHTML = steps.map(([t, d], i) => `<div class="step rv" style="--d:${i * .08}s"><span>${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('');

/* reviews */
window.Aayena.reviewWall($('#pRevWall'), p.id);
const nRev = (D.reviews || []).filter(r => r.mirror === p.id).length;
if (nRev) $('#pRevLede').textContent = `${nRev} ${nRev === 1 ? 'note' : 'notes'} so far — open “reviews” above to read them. add yours here.`;
window.Aayena.feelForm($('#pFeel'), p.id);

/* related */
$('#related').innerHTML = D.products.filter(x => x.id !== p.id).map((x, i) => card(x, i)).join('');
document.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl);
observeNew($('#related'));
})();
