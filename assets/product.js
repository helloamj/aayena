(() => {
const {D, $, $$, fmt, esc, byId, card, addProduct, addPersonal, pName, pSlug, pUrl, observeNew, reduce, phImg, api, auth, buyable, toast} = window.Aayena;
// aayena.in/products/pearl-crush (older links: /product?id=pearl)
const key = decodeURIComponent((location.pathname.match(/^\/products\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get('id') || '');
const p = Object.values(byId).find(x => pSlug(x) === key) || byId[key] || D.products[0];
if (location.pathname !== pUrl(p)) history.replaceState(null, '', pUrl(p) + location.hash);
const mood = D.moods.find(m => m.id === p.mood);
document.title = `${pName(p)} · Aayena`;
document.querySelector('meta[name="description"]').content = `${pName(p)} by Aayena — ${p.desc}`;

const media = p.images.map((src, i) => ({type: 'img', src, alt: i ? `${pName(p)}, close-up of the frame` : p.alt}));
if (p.video) media.splice(1, 0, {type: 'video', ...p.video});
if (!media.length) media.push({type: 'ph'});
const canBuy = buyable(p);
const S = D.shop || {};
const shipText = S.shippingFee ? `${fmt(S.shippingFee)} delivery${S.freeShippingAbove ? ` · free above ${fmt(S.freeShippingAbove)}` : ''}` : 'free delivery across india';

function sizeBlock() {
  if (!p.size) return '';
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

const SPEC = [['size', 'size'], ['mirror', 'mirror'], ['material', 'material'], ['finish', 'finish'], ['hanging', 'hanging'], ['weight', 'weight']];
const sp = p.specs || {};
const specRows = SPEC.filter(([k]) => sp[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(sp[k])}</dd>`).join('') + `<dt>shape</dt><dd>${esc(p.shape.toLowerCase())}</dd><dt>made</dt><dd>by hand, one piece at a time</dd>`;
const customHref = `custom?base=${encodeURIComponent(p.id)}`;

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
    <p class="crumbs"><a href="/">home</a> / <a href="/shop">shop</a> / ${mood ? `<a href="/shop?mood=${mood.id}">${esc(mood.name.toLowerCase())}</a> / ` : ''}${esc(p.name.toLowerCase())}</p>
    <div class="card-tags" style="margin:0">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
    <h1 class="display words">${esc(p.name)} <em>${esc(p.line)}</em></h1>
    <a class="rate-sum" id="rateSum" href="#comments" hidden></a>
    <div class="price-row">${canBuy ? `<b>${fmt(p.price)}</b>${p.compareAt > p.price ? `<s class="was">${fmt(p.compareAt)}</s><span class="offer">launch offer</span>` : ''}<span>${esc(shipText)}</span>` : '<b>launching soon</b><span>price announced on our instagram first</span>'}</div>
    <div class="stock"><i></i>${esc(S.dispatch || 'handmade to order')}</div>
    <div class="pstory">${(p.story || [p.desc]).map(t => `<p>${esc(t)}</p>`).join('')}</div>
    ${p.perfectFor ? `<div class="pfor"><span>perfect for</span>${p.perfectFor.map(t => `<b>${esc(t)}</b>`).join('')}</div>` : ''}

    <div class="spec-card">
      <h2>the details</h2>
      <dl>${specRows}</dl>
      ${sp.size ? '' : '<p class="fine">exact dimensions are being measured and will be added here very soon.</p>'}
    </div>

    <div class="buybox" id="buybox">
      ${p.personal ? `<div class="pers"><p class="lede" style="margin:0">pick your stickers from our 2027 catalogue (or tell us your own idea) and reserve. we confirm the design and price with you, then send a payment link.</p></div>
      <a class="btn btn-block" href="/reminder#reserve">reserve yours <span class="arr">→</span></a>
      <a class="btn btn-block btn-ghost" href="/img/aayena-2027-sticker-catalog.pdf" target="_blank" rel="noopener" style="margin-top:10px">see the catalogue</a>` : canBuy ? `${p.personal ? `
      <div class="pers">
        <label class="lab" for="persLine">your line <small>up to ${p.personal.max} characters</small></label>
        <input id="persLine" maxlength="${p.personal.max}" placeholder="e.g. main character" autocomplete="off">
        <div class="aff-styles" role="radiogroup" aria-label="Sticker style">${Object.entries(p.personal.styles).map(([k, l], i) => `<label><input type="radio" name="persStyle" value="${k}" ${i ? '' : 'checked'}><span>${esc(l)}</span></label>`).join('')}</div>
        <p class="fine pers-msg" role="status">want to see it first? <a href="/reminder#try">preview your line on the mirror</a></p>
      </div>` : ''}
      <div class="qty-row"><span class="lab">quantity</span>
        <div class="qty big"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><span id="qty" aria-live="polite">1</span><button type="button" data-step="1" aria-label="Increase quantity">+</button></div>
      </div>
      <button class="btn btn-block btn-order" id="orderBtn" type="button">buy now <span class="arr">→</span></button>
      <button class="btn btn-block btn-ghost" id="addBtn" type="button">add to bag</button>
      <p class="fine pay-note"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>secure checkout · UPI, cards &amp; netbanking</p>` : `
      <button class="btn btn-block" type="button" disabled>launching soon</button>
      <a class="btn btn-block btn-ghost" href="https://instagram.com/${esc(D.instagram)}" target="_blank" rel="noopener">follow the launch on instagram</a>`}
    </div>

    <a class="custom-cta" href="${customHref}">
      <span class="cc-ico" aria-hidden="true">✦</span>
      <span><b>want it your way?</b><small>another size, colours, a name or date — request a custom piece and we’ll design it with you.</small></span>
      <span class="arr" aria-hidden="true">→</span>
    </a>

    <div class="perks">
      <div><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z"/></svg>handmade in our studio, never mass-produced</div>
      <div><svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>packed in padding for a safe journey</div>
      <div><svg viewBox="0 0 24 24"><path d="M4 12h12M12 6l6 6-6 6"/></svg>tracking link the day it ships</div>
    </div>
    <div class="acc">
      ${sp.care ? `<details open><summary>care<i></i></summary><div class="in"><p>${esc(sp.care)}</p></div></details>` : ''}
      ${p.size ? `<details><summary>size &amp; scale<i></i></summary><div class="in">${sizeBlock()}</div></details>` : ''}
      <details><summary>shipping &amp; delivery<i></i></summary><div class="in"><p>${esc(S.dispatch || 'handmade to order')}. you’ll get a tracking link by email the day it ships, and you can follow every step from <a href="/account">your orders</a>.</p><p>${esc(shipText)}.</p></div></details>
      <details><summary>returns &amp; damage<i></i></summary><div class="in"><p>${esc(S.returns || '')}</p><p><a href="/policies#returns">read the full policy</a></p></div></details>
      <details><summary>faqs<i></i></summary><div class="in">
        <p><b>do i need an account?</b><br>yes — a quick google sign-in, so you can track your order and see it in your order history.</p>
        <p><b>can i change the design?</b><br>this listing is made exactly as shown. for a different size, colours or a name, <a href="${customHref}">request a custom piece</a>.</p>
        <p><b>is it a gift?</b><br>tick “this is a gift” at checkout and add a note — we’ll leave the price out of the parcel.</p>
      </div></details>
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

/* buy */
let qty = 1;
if (canBuy) {
  $('#buybox').addEventListener('click', e => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    qty = Math.max(1, Math.min(10, qty + +b.dataset.step)); $('#qty').textContent = qty;
  });
  // personalised products need the customer's line before they go in the bag
  const add = () => {
    if (!p.personal) { addProduct(p.id, qty); return true; }
    const inp = $('#persLine');
    if (!inp.value.trim()) { inp.scrollIntoView({block: 'center', behavior: reduce ? 'auto' : 'smooth'}); inp.focus(); $('.pers-msg').textContent = 'write your line first — we hand-cut exactly what you type'; return false; }
    $('.pers-msg').innerHTML = 'want to see it first? <a href="/reminder#try">preview your line on the mirror</a>';
    return addPersonal(p.id, inp.value, $('input[name="persStyle"]:checked').value, qty);
  };
  $('#addBtn')?.addEventListener('click', add);
  $('#orderBtn')?.addEventListener('click', () => { if (add()) location.href = '/checkout'; });
}

/* sticky mobile bar */
const sb = $('#stickyBuy');
if (canBuy) {
  sb.innerHTML = `${p.images[0] ? `<img src="${p.images[0]}" alt="">` : '<span></span>'}<div><b>${esc(p.name)}</b><span>${fmt(p.price)}</span></div><button class="btn btn-sm btn-order" id="sbOrder" type="button">${p.personal ? 'reserve' : 'buy now'}</button>`;
  $('#sbOrder').addEventListener('click', () => p.personal ? (location.href = '/reminder#reserve') : $('#orderBtn').click());
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => sb.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#orderBtn') || $('#buybox .btn'));
} else sb.remove();

/* how it works */
const steps = [
  ['pick your mirror', 'every design is shown exactly as it’s made.'],
  ['pay securely', 'sign in with google and check out in a minute.'],
  ['we make it by hand', 'your mirror is built in our studio, one piece at a time.'],
  ['tracked to your door', 'packed in padding, with a tracking link the day it ships.'],
];
$('#steps4').innerHTML = steps.map(([t, d], i) => `<div class="step rv" style="--d:${i * .08}s"><span>${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('');

/* comments */
const ago = d => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return `${Math.floor(s / 60)}m ago`; if (s < 86400) return `${Math.floor(s / 3600)}h ago`; if (s < 30 * 86400) return `${Math.floor(s / 86400)}d ago`; return new Date(d).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}); };
const starRow = n => `<span class="stars" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
$('#cmStars').innerHTML = [5, 4, 3, 2, 1].map(n => `<input type="radio" name="rating" id="r${n}" value="${n}"><label for="r${n}" title="${n} star${n > 1 ? 's' : ''}">★</label>`).join('');
let rated = null;
$('#cmStars').addEventListener('click', e => { const i = e.target.closest('input'); if (!i) return; if (rated === i.value) { i.checked = false; rated = null; } else rated = i.value; });
const who = u => { $('#cmWho').innerHTML = u ? `posting as <b>${esc((u.name || u.email).toLowerCase())}</b>` : 'you’ll sign in with google to post'; };
who(auth.user()); auth.onChange(u => { who(u); loadComments(); });

async function loadComments() {
  const list = $('#cmList');
  try {
    const {comments, rating} = await api(`/api/products/${encodeURIComponent(p.id)}/comments`);
    if (rating) {
      $('#cmSummary').innerHTML = `<div class="cm-score"><b>${rating.avg.toFixed(1)}</b>${starRow(Math.round(rating.avg))}<span>${rating.count} rating${rating.count > 1 ? 's' : ''}</span></div>`;
      const rs = $('#rateSum'); rs.hidden = false; rs.innerHTML = `${starRow(Math.round(rating.avg))}<span>${rating.avg.toFixed(1)} · ${comments.length} comment${comments.length > 1 ? 's' : ''}</span>`;
    }
    list.innerHTML = comments.length ? comments.map(c => `<li class="cm${c.mine ? ' mine' : ''}" data-id="${c.id}">
      <div class="cm-av">${c.picture ? `<img src="${esc(c.picture)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : esc(c.name[0] || 'a')}</div>
      <div class="cm-b">
        <div class="cm-meta"><b>${esc(c.name)}</b>${c.verified ? '<span class="vb">bought this ✓</span>' : ''}<time datetime="${c.created_at}">${ago(c.created_at)}</time></div>
        ${c.rating ? starRow(c.rating) : ''}
        <p>${esc(c.body)}</p>
        ${c.reply ? `<div class="cm-reply"><b>aayena</b><p>${esc(c.reply)}</p></div>` : ''}
        ${c.mine ? '<button class="ulink cm-del" type="button" data-del>delete</button>' : ''}
      </div></li>`).join('')
      : '<li class="cm-empty">no comments yet — be the first to say something.</li>';
  } catch (e) {
    list.innerHTML = `<li class="cm-empty">comments are waking up… <button class="ulink" type="button" data-retry>try again</button></li>`;
  }
}
$('#cmList').addEventListener('click', async e => {
  if (e.target.closest('[data-retry]')) return loadComments();
  const d = e.target.closest('[data-del]'); if (!d) return;
  if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = 'tap again to delete'; return; }
  try { await api(`/api/comments/${d.closest('.cm').dataset.id}`, {method: 'DELETE'}); loadComments(); } catch (x) { toast(x.message, null, false); }
});
$('#cmForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#cmErr'), body = $('#cmBody').value.trim(); err.hidden = true;
  if (body.length < 2) { err.textContent = 'write a little something first'; err.hidden = false; $('#cmBody').focus(); return; }
  const u = await auth.signIn('to post a comment.'); if (!u) return;
  const btn = $('#cmPost'); btn.disabled = true; btn.textContent = 'posting…';
  try {
    await api(`/api/products/${encodeURIComponent(p.id)}/comments`, {method: 'POST', body: JSON.stringify({body, rating: rated})});
    $('#cmBody').value = ''; rated = null; $$('#cmStars input').forEach(i => i.checked = false);
    await loadComments(); toast('comment posted ✦', null, false);
  } catch (x) { err.textContent = x.message; err.hidden = false; }
  btn.disabled = false; btn.textContent = 'post comment';
});
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); loadComments(); } }, {rootMargin: '600px'});
  io.observe($('#comments'));
} else loadComments();
api('/api/products/' + encodeURIComponent(p.id) + '/comments').then(({comments, rating}) => {
  if (!rating) return; const rs = $('#rateSum'); rs.hidden = false;
  rs.innerHTML = `${starRow(Math.round(rating.avg))}<span>${rating.avg.toFixed(1)} · ${comments.length} comment${comments.length > 1 ? 's' : ''}</span>`;
}).catch(() => {});

/* related */
$('#related').innerHTML = D.products.filter(x => x.id !== p.id).map((x, i) => card(x, i)).join('');
document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${D.siteUrl.replace(/\/$/, '')}${pUrl(p)}`);
observeNew($('#related'));
})();
