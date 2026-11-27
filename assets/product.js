(() => {
const {D, $, $$, fmt, esc, byId, card, addProduct, waLink, observeNew, reduce, phImg} = window.Aayena;
const money = n => p.price == null ? 'on WhatsApp' : fmt(n);
const id = new URLSearchParams(location.search).get('id');
const p = byId[id] || D.products[0];
const mood = D.moods.find(m => m.id === p.mood);
document.title = `${p.name} mirror · Aayena`;
document.querySelector('meta[name="description"]').content = `${p.name} mirror by Aayena — ${p.desc}`;

const media = p.images.map((src, i) => ({type: 'img', src, alt: i ? `${p.name} mirror, close-up of the frame` : p.alt}));
if (p.video) media.splice(1, 0, {type: 'video', ...p.video});
if (!media.length) media.push({type: 'ph'});
const CW = D.colorways;

function sizeBlock() {
  if (!p.size) return `<p>Every Aayena is made to order, so the size can change to suit your wall. Tell us where it’s going and we’ll confirm the exact dimensions on WhatsApp before we start.</p>
    <p><a href="${waLink(`Hi Aayena! What size is the ${p.name} mirror, and can you make it bigger/smaller?`)}" target="_blank" rel="noopener">Ask about sizes ↗</a></p>`;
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
    <p class="crumbs"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / ${mood ? `<a href="shop.html?mood=${mood.id}">${esc(mood.name)}</a> / ` : ''}${esc(p.name)}</p>
    <div class="card-tags" style="margin:0">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    <h1 class="display words">${esc(p.name)} <em>${esc(p.line)}</em></h1>
    <div class="price-row">${p.price == null ? '<b>Ask us</b><span>price shared on WhatsApp</span>' : `<b>${fmt(p.price)}</b><span>starting price · final price confirmed on WhatsApp</span>`}</div>
    <div class="stock"><i></i>Made to order · hand-built for you, one piece at a time</div>
    <p class="desc">${esc(p.desc)}</p>
    <div class="opts">
      <div class="lab">Colourway <span id="cwName">${esc(CW[p.color].label)}</span></div>
      <div class="swatches" role="radiogroup" aria-label="Colourway">${Object.entries(CW).map(([k, o]) => `<label><input type="radio" name="cw" value="${k}" ${k === p.color ? 'checked' : ''}><span class="sw"><i>${o.c.slice(0, 4).map(c => `<b style="background:${c}"></b>`).join('')}</i>${esc(o.label)}</span></label>`).join('')}</div>
      <div class="field" style="margin-top:8px"><label for="pers">Personalise it <span style="font-weight:400;letter-spacing:0;text-transform:none;color:var(--muted)">(optional)</span></label><input id="pers" maxlength="40" placeholder="A name, a date, a tiny message"></div>
    </div>
    <div class="buy-row">
      <div class="qty"><button type="button" data-qd="-1" aria-label="Decrease quantity">−</button><span id="qty">1</span><button type="button" data-qd="1" aria-label="Increase quantity">+</button></div>
      <button class="btn" id="addBtn">Add to bag<span id="addPrice">${p.price == null ? '' : ' · ' + fmt(p.price)}</span></button>
    </div>
    <a class="btn btn-wa btn-block" id="buyNow" href="#" target="_blank" rel="noopener">Buy now on WhatsApp <span class="arr">→</span></a>
    <a class="ulink" style="justify-self:start" href="custom.html?from=${p.id}#build">Change the shape or trim in the builder</a>
    <div class="perks">
      <div><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z"/></svg>Handmade to order, never mass-produced</div>
      <div><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>Final price &amp; timeline confirmed before we start</div>
      <div><svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>Arrives padded &amp; pre-wired to hang</div>
    </div>
    <div class="acc">
      <details open><summary>Details &amp; materials<i></i></summary><div class="in"><dl><dt>Materials</dt><dd>${esc(p.mat)}</dd><dt>Shape</dt><dd>${esc(p.shape)}</dd><dt>Made</dt><dd>By hand, piece by piece</dd><dt>Customise</dt><dd>Colours, trinkets, size and shape</dd></dl></div></details>
      <details><summary>Size &amp; scale<i></i></summary><div class="in">${sizeBlock()}</div></details>
      <details><summary>Delivery &amp; packaging<i></i></summary><div class="in"><p>Every mirror is made to order, so we share the delivery timeline on WhatsApp when you order. It arrives padded and pre-wired for mounting — just find your wall.</p><p>Ordering a gift? Tell us in the order notes.</p></div></details>
      <details><summary>FAQs<i></i></summary><div class="in">
        <p><b>Can I change the design?</b><br>Yes. Every base design can change: colours, trinkets, size and shape. You can also send us your Pinterest board.</p>
        <p><b>Can you add a name or date?</b><br>Yes — use “Personalise it” above, or tell us on WhatsApp.</p>
        <p><b>How do I pay?</b><br>Send your order on WhatsApp. We confirm the final price and timeline first, then share payment details.</p>
      </div></details>
      <details id="revAcc"><summary>Reviews<i></i></summary><div class="in"><div class="rev-wall" id="pRevWall" style="margin-top:0"></div></div></details>
    </div>
  </div>`;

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

/* buy box */
let qty = 1;
const cw = () => document.querySelector('input[name="cw"]:checked').value;
function sync() {
  $('#qty').textContent = qty;
  $('#addPrice').textContent = p.price == null ? '' : ' · ' + fmt(p.price * qty);
  $('#cwName').textContent = CW[cw()].label;
  $('#buyNow').href = waLink(`Hi Aayena! I'd like to order:\n• ${qty} × ${p.name} mirror (${p.price == null ? 'price please' : 'from ' + fmt(p.price * qty)})\n   ${CW[cw()].label} colourway${$('#pers').value.trim() ? `\n   Personalise: “${$('#pers').value.trim()}”` : ''}\n\nCould you confirm the final price, delivery date and payment details?`);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-qd]'); if (b) { qty = Math.max(1, Math.min(20, qty + +b.dataset.qd)); sync(); } });
$$('input[name="cw"]').forEach(r => r.addEventListener('change', sync));
$('#pers').addEventListener('input', sync);
const add = () => addProduct(p.id, qty, {colour: cw() !== p.color ? CW[cw()].label : '', personal: $('#pers').value.trim()});
$('#addBtn').addEventListener('click', add);
sync();

/* sticky mobile bar */
const sb = $('#stickyBuy');
sb.innerHTML = `${p.images[0] ? `<img src="${p.images[0]}" alt="">` : '<span></span>'}<div><b>${esc(p.name)}</b><span>${p.price == null ? 'price on WhatsApp' : 'from ' + fmt(p.price)}</span></div><button class="btn btn-sm" id="sbAdd">Add to bag</button>`;
$('#sbAdd').addEventListener('click', add);
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => sb.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#addBtn'));

/* reviews */
window.Aayena.reviewWall($('#pRevWall'), p.id);
const nRev = (D.reviews || []).filter(r => r.mirror === p.id).length;
if (nRev) $('#pRevLede').textContent = `${nRev} ${nRev === 1 ? 'note' : 'notes'} so far — open “Reviews” above to read them. Add yours here.`;
window.Aayena.feelForm($('#pFeel'), p.id);

/* related */
$('#related').innerHTML = D.products.filter(x => x.id !== p.id).map((x, i) => card(x, i)).join('');
observeNew($('#related'));
})();
