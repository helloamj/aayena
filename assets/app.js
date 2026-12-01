/* Aayena shared chrome: header, menu, search, bag + WhatsApp checkout, motion. */
(() => {
const D = window.AAYENA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = Object.fromEntries(D.products.map(p => [p.id, p]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page || '';
const waLink = text => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
const igLink = `https://instagram.com/${D.instagram}`;
const pUrl = p => `product.html?id=${p.id}`;
const API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787' : (D.apiBase || '')).replace(/\/$/, '');
async function api(path, opts = {}) {
  const r = await fetch(API + path, {...opts, headers: {'content-type': 'application/json', ...(opts.headers || {})}});
  let data = {}; try { data = await r.json(); } catch (e) {}
  if (!r.ok) { const err = new Error(data.error || 'something went wrong, please try again'); err.fields = data.fields || {}; err.status = r.status; throw err; }
  return data;
}
const priceText = (p, qty = 1) => p.price == null ? 'Price on WhatsApp' : `from ${fmt(p.price * qty)}`;
const phImg = (label = 'photo coming soon') => `<div class="ph"><span class="ph-m"></span><small>${label}</small></div>`;

const ICON = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  star: '<svg class="star" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>',
};
const swan = (cls = '') => `<img class="${cls}" src="img/swan.png" alt="" width="30" height="32">`;

/* ---------- chrome ---------- */
function chrome() {
  const cur = h => (page === h ? ' aria-current="page"' : '');
  const moodLinks = D.moods.map(m => `<li><a href="shop.html?mood=${m.id}">${esc(m.name)}</a></li>`).join('');
  const head = document.createElement('div');
  head.innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <div class="announce" role="region" aria-label="Announcements"><div class="ann-track">${(D.announcements.map(a => `<span>${esc(a)}</span><i>/</i>`).join('')).repeat(6)}</div></div>
  <header class="site-head" id="head">
    <div class="wrap head-in">
      <a class="logo" href="index.html" aria-label="Aayena home">${swan()}<b>aayena</b></a>
      <nav class="nav" aria-label="Main">
        <div class="has-mega">
          <a class="navlink" href="shop.html"${cur('shop')}>Shop</a>
          <div class="mega">
            <div><h4>Shop by mood</h4><ul>${moodLinks}</ul></div>
            <div><h4>Shop</h4><ul><li><a href="shop.html">All mirrors</a></li><li><a href="affirmation.html">Affirmation mirrors</a></li></ul></div>
            <figure><img src="img/garden-detail.jpg" alt="" loading="lazy"><figcaption>every petal hand-set ✿</figcaption></figure>
          </div>
        </div>
        <a href="affirmation.html"${cur('affirm')}>Affirmation mirrors</a>
        <a href="story.html"${cur('story')}>Our story</a>
      </nav>
      <div class="tools">
        <button class="icon-btn" data-open-search aria-label="Search">${ICON.search}</button>
        <a class="icon-btn hide-m" href="${igLink}" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6" fill="currentColor"/></svg></a>
        <button class="icon-btn" id="bagBtn" aria-label="Open bag">${ICON.bag}<span class="count" id="bagCount" data-n="0">0</span></button>
        <button class="icon-btn burger" id="burger" aria-label="Open menu" aria-expanded="false">${ICON.menu}</button>
      </div>
    </div>
  </header>
  <div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="sheet-top"><a class="logo" href="index.html">${swan()}<b>aayena</b></a><button class="icon-btn" data-close-sheet aria-label="Close menu">${ICON.close}</button></div>
    <nav>
      <a href="shop.html">Shop <small>all mirrors</small></a>
      <a href="affirmation.html">Affirmations <small>coming soon</small></a>
      <a href="story.html">Our story <small>meet Anisha</small></a>
    </nav>
    <p class="eyebrow" style="margin:26px 0 0">Shop your aesthetic</p>
    <div class="moods">${D.moods.map(m => `<a class="chip" href="shop.html?mood=${m.id}">${esc(m.name)}</a>`).join('')}</div>
    <div class="sheet-foot">
      <a class="btn btn-wa btn-block" href="${waLink('Hi Aayena! 👋')}" target="_blank" rel="noopener">Chat on WhatsApp</a>
      <a class="btn btn-ghost btn-block" href="${igLink}" target="_blank" rel="noopener">@${D.instagram}</a>
    </div>
  </div>
  <div class="search" id="search" role="dialog" aria-modal="true" aria-label="Search">
    <div class="search-in">
      <div class="search-top"><button class="icon-btn" data-close-search aria-label="Close search">${ICON.close}</button></div>
      <label for="q" class="eyebrow">Search mirrors, moods, materials</label>
      <input id="q" type="search" placeholder="pearls, florals…" autocomplete="off">
      <div class="suggest">${['pearls','florals','convex','round','minimal','gift'].map(s => `<button class="chip" data-suggest="${s}">${s}</button>`).join('')}</div>
      <div class="results" id="results" aria-live="polite"></div>
    </div>
  </div>
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer" aria-label="Your bag" aria-hidden="true">
    <div class="drawer-head"><h2>Your bag <em id="bagNote"></em></h2><button class="icon-btn" id="closeBag" aria-label="Close bag">${ICON.close}</button></div>
    
    <div class="drawer-body" id="drawerBody"></div>
    <div class="drawer-foot" id="drawerFoot"></div>
  </aside>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  document.body.prepend(...head.childNodes);

  const foot = document.createElement('footer');
  foot.className = 'site-foot';
  foot.innerHTML = `
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-intro"><p>Make your space <em>speak like you.</em></p><a class="btn btn-paper btn-sm" href="https://ig.me/m/${esc(D.instagram)}" target="_blank" rel="noopener">DM us on instagram</a></div>
      <div><h4>Shop</h4><ul><li><a href="shop.html">All mirrors</a></li>${D.products.map(p => `<li><a href="${pUrl(p)}">${esc(p.name)}</a></li>`).join('')}</ul></div>
      <div><h4>Explore</h4><ul><li><a href="affirmation.html">Affirmation mirrors</a></li><li><a href="story.html">Our story</a></li></ul></div>
      <div><h4>Order &amp; help</h4><ul><li><a href="${waLink('Hi Aayena! 👋')}" target="_blank" rel="noopener">WhatsApp ${esc(D.phone)}</a></li><li><a href="${igLink}" target="_blank" rel="noopener">Instagram @${esc(D.instagram)}</a></li><li><a href="story.html#how">How ordering works</a></li><li><a href="story.html#faq">FAQs</a></li></ul></div>
    </div>
    <div class="wordmark" aria-hidden="true">aayena</div>
    <div class="foot-base"><span>© ${new Date().getFullYear()} Aayena · Handmade mirrors, made to order.</span><span>Every piece hand-set, one at a time.</span></div>
  </div>`;
  document.body.append(foot);
}

/* ---------- announcement rotation ---------- */
function announce() {
  const items = $$('.announce span'); if (items.length < 2 || reduce) return;
  let i = 0;
  setInterval(() => {
    const a = items[i]; a.classList.remove('on'); a.classList.add('out');
    setTimeout(() => a.classList.remove('out'), 600);
    i = (i + 1) % items.length; items[i].classList.add('on');
  }, 4200);
}

/* ---------- header behaviour ---------- */
function header() {
  const h = $('#head');
  const on = () => h.classList.toggle('solid', scrollY > 10);
  on(); addEventListener('scroll', on, {passive: true});
  const sheet = $('#sheet'), burger = $('#burger');
  const open = v => { sheet.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); document.body.style.overflow = v ? 'hidden' : ''; if (v) $('[data-close-sheet]').focus(); };
  burger.addEventListener('click', () => open(true));
  $('[data-close-sheet]').addEventListener('click', () => open(false));
  sheet.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
}

/* ---------- search ---------- */
const haystack = p => [p.name, p.mood, p.shape, p.trim, p.mat, p.desc, p.line, ...p.tags, D.moods.find(m => m.id === p.mood)?.name, p.badge].join(' ').toLowerCase();
function searchProducts(q) {
  q = q.trim().toLowerCase(); if (!q) return D.products;
  const terms = q.split(/\s+/).map(t => t.replace(/s$/, ''));
  return D.products.filter(p => terms.every(t => haystack(p).includes(t)));
}
function search() {
  const box = $('#search'), q = $('#q'), res = $('#results');
  const render = () => {
    const list = searchProducts(q.value);
    res.innerHTML = list.length ? list.map(p => `<a class="result" href="${pUrl(p)}">${p.images[0] ? `<img src="${p.images[0]}" alt="" loading="lazy">` : phImg()}<b>${esc(p.name)}</b><span>${esc(p.mat)} · ${priceText(p)}</span></a>`).join('')
      : `<p class="noresult">Nothing yet for “${esc(q.value)}”. We make custom pieces though — <a href="${waLink('Hi Aayena! I’d love a custom mirror.')}" target="_blank" rel="noopener">message us your idea</a>.</p>`;
  };
  const open = v => { box.classList.toggle('open', v); document.body.style.overflow = v ? 'hidden' : ''; if (v) { render(); setTimeout(() => q.focus(), 50); } };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', () => open(true)));
  $('[data-close-search]').addEventListener('click', () => open(false));
  q.addEventListener('input', render);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') location.href = `shop.html?q=${encodeURIComponent(q.value)}`; });
  box.addEventListener('click', e => { const s = e.target.closest('[data-suggest]'); if (s) { q.value = s.dataset.suggest; render(); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { open(false); closeBag(); $('#sheet').classList.remove('open'); document.body.style.overflow = ''; }
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(true); }
  });
}

/* ---------- bag ---------- */
let bag = [];
try { bag = JSON.parse(localStorage.getItem('aayena-bag') || '[]'); if (!Array.isArray(bag)) bag = []; } catch (e) { bag = []; }
let stage = 'bag', lastOrder = null;
let details = {};
try { details = JSON.parse(localStorage.getItem('aayena-details') || '{}') || {}; } catch (e) {}
const save = () => { try { localStorage.setItem('aayena-bag', JSON.stringify(bag)); } catch (e) {} };
const count = () => bag.reduce((s, b) => s + b.qty, 0);
const total = () => bag.reduce((s, b) => s + (b.price || 0) * b.qty, 0);
const unpriced = () => bag.some(b => b.price == null);
const totalText = () => (total() ? fmt(total()) : '') + (unpriced() ? (total() ? ' + ' : '') + 'quote' : '');
const lineText = b => b.price == null ? 'Price on WhatsApp' : fmt(b.price * b.qty);

let tt;
function toast(msg, img, action = true) {
  const t = $('#toast');
  if ($('#drawer').classList.contains('open')) action = false;
  t.innerHTML = `${img ? `<img src="${img}" alt="">` : ''}<span>${esc(msg)}</span>${action ? '<button type="button" data-view-bag>View bag</button>' : ''}`;
  t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200);
}
function addItem(item, qty = 1) {
  const found = bag.find(b => b.key === item.key);
  if (found) found.qty += qty; else bag.push({...item, qty});
  save(); stage = 'bag'; renderBag();
  const c = $('#bagCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  toast(`${item.name} is in your bag`, item.img);
}
function addProduct(id, qty = 1, opts = {}) {
  const p = byId[id]; if (!p) return;
  const extra = [opts.colour && `${opts.colour} colourway`, opts.size && opts.size !== 'as shown' && `size: ${opts.size}`, opts.personal && `personalise: “${opts.personal}”`, opts.extra && `extra: ${opts.extra}`].filter(Boolean);
  addItem({key: [p.id, ...extra].join('|'), id: p.id, name: p.name + ' mirror', img: p.images[0], price: p.price, note: extra.join(" · ")}, qty);
}
const orderRef = () => 'AYN-' + Date.now().toString(36).toUpperCase().slice(-6);
function orderText(ref) {
  const lines = bag.map(b => `• ${b.qty} × ${b.name} — ${b.price == null ? 'price please' : 'from ' + fmt(b.price * b.qty)}${b.note ? `\n   ${b.note}` : ''}`);
  return [
    `Hi Aayena! I'd like to place an order ✨`,
    `Order ref: ${ref}`, '',
    ...lines, '',
    `Estimated total: from ${totalText()}`, '',
    `Name: ${details.name || ''}`,
    details.city ? `City / PIN: ${details.city}` : null,
    details.gift ? `This is a gift 🎁` : null,
    details.notes ? `Notes: ${details.notes}` : null,
    '', `Could you confirm the final price, delivery date and payment details?`,
  ].filter(l => l !== null).join('\n');
}
function renderBag() {
  const n = count(), c = $('#bagCount');
  c.textContent = n; c.dataset.n = n;
  $('#bagNote').textContent = n ? `(${n})` : '';

  const body = $('#drawerBody'), foot = $('#drawerFoot');
  if (stage === 'done' && lastOrder) {
    body.innerHTML = `<div class="done"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h3>Order sent <span class="it maroon">to WhatsApp</span></h3>
      <p class="lede" style="font-size:16px">Ref <b>${lastOrder.ref}</b>. Hit send in WhatsApp and we'll reply with the final price, delivery date and payment details. Every mirror is made to order, so this is where we make it yours.</p>
      <p class="fine">WhatsApp didn't open? <a href="${lastOrder.link}" target="_blank" rel="noopener">Tap here to try again</a> or message ${esc(D.phone)}.</p></div>`;
    foot.innerHTML = `<button class="btn btn-block" data-finish>Clear bag &amp; keep browsing</button><button class="btn btn-ghost btn-block" data-back-bag>Back to my bag</button>`;
    return;
  }
  if (!bag.length) {
    stage = 'bag';
    body.innerHTML = `<div class="empty"><div class="ring"></div><p class="big">Nothing here yet.</p><p class="fine">Your walls are waiting.</p><a class="btn btn-sm" href="shop.html">Shop the mirrors</a></div>`;
    foot.innerHTML = ''; foot.hidden = true; return;
  }
  foot.hidden = false;
  if (stage === 'details') {
    body.innerHTML = `<form class="form" id="detailsForm" novalidate>
      <div class="summary">${bag.map(b => `<div><span>${b.qty} × ${esc(b.name)}</span><span>${lineText(b)}</span></div>`).join('')}<div style="border-top:1px solid rgba(30,27,38,.15);padding-top:6px;font-weight:600"><span>Estimated total</span><span>from ${totalText()}</span></div></div>
      <div class="field"><label for="dName">Your name *</label><input id="dName" name="name" required autocomplete="name" value="${esc(details.name)}"></div>
      <div class="field"><label for="dCity">City &amp; PIN code</label><input id="dCity" name="city" autocomplete="postal-code" placeholder="e.g. Jaipur 302001" value="${esc(details.city)}"></div>
      <div class="field"><label for="dNotes">Anything we should know?</label><textarea id="dNotes" name="notes" placeholder="Wall size, colours, a date you need it by…">${esc(details.notes)}</textarea></div>
      <label style="display:flex;gap:10px;align-items:center;font-size:14.5px"><input type="checkbox" name="gift" ${details.gift ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--maroon)"> This is a gift</label>
    </form>`;
    foot.innerHTML = `<button class="btn btn-wa btn-block" data-send>Send order on WhatsApp <span class="arr">→</span></button><button class="ulink" data-back-bag style="justify-self:center">Back to bag</button>
      <p class="fine">No payment here. We confirm the final price and timeline on WhatsApp first.</p>`;
    return;
  }
  body.innerHTML = bag.map((b, i) => `
    <div class="line">
      ${b.img ? `<img src="${b.img}" alt="">` : `<div class="swatch">${esc(b.name.replace(/ mirror$/, ''))}</div>`}
      <div style="min-width:0">
        <h3>${esc(b.name)}</h3>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
        <div class="row">
          <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Decrease quantity">−</button><span>${b.qty}</span><button data-q="${i}" data-d="1" aria-label="Increase quantity">+</button></div>
          <span class="p">${lineText(b)}</span>
        </div>
        <button class="rm" data-rm="${i}">Remove</button>
      </div>
    </div>`).join('');
  foot.innerHTML = `<div class="totals"><span class="eyebrow">Estimated total</span><b>${totalText()}</b></div>
    <p class="fine">starting prices. no payment today — we call you to confirm every detail and the final price before we make anything.</p>
    <a class="btn btn-block" href="checkout.html">checkout <span class="arr">→</span></a>`;
}
const drawer = () => $('#drawer');
function openBag() { renderBag(); drawer().classList.add('open'); $('#scrim').classList.add('open'); drawer().setAttribute('aria-hidden', 'false'); $('#closeBag').focus(); document.body.style.overflow = 'hidden'; }
function closeBag() { drawer()?.classList.remove('open'); $('#scrim')?.classList.remove('open'); drawer()?.setAttribute('aria-hidden', 'true'); if (!$('#search').classList.contains('open') && !$('#sheet').classList.contains('open')) document.body.style.overflow = ''; }
function captureDetails() {
  const f = $('#detailsForm'); if (!f) return true;
  details = {name: f.name.value.trim(), city: f.city.value.trim(), notes: f.notes.value.trim(), gift: f.gift.checked};
  try { localStorage.setItem('aayena-details', JSON.stringify(details)); } catch (e) {}
  if (!details.name) { f.name.focus(); f.name.style.borderColor = 'var(--pink)'; toast('Add your name so we know who it’s for', null, false); return false; }
  return true;
}
function bagEvents() {
  $('#bagBtn').addEventListener('click', openBag);
  $('#closeBag').addEventListener('click', closeBag);
  $('#scrim').addEventListener('click', closeBag);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) { e.preventDefault(); addProduct(a.dataset.add); }
    if (e.target.closest('[data-view-bag]')) { $('#toast').classList.remove('show'); openBag(); }
  });
  $('#drawer').addEventListener('click', e => {
    const q = e.target.closest('[data-q]');
    if (q) { const i = +q.dataset.q; bag[i].qty += +q.dataset.d; if (bag[i].qty <= 0) bag.splice(i, 1); save(); renderBag(); }
    const rm = e.target.closest('[data-rm]');
    if (rm) { bag.splice(+rm.dataset.rm, 1); save(); renderBag(); }
    if (e.target.closest('[data-checkout]')) { stage = 'details'; renderBag(); setTimeout(() => $('#dName')?.focus(), 50); }
    if (e.target.closest('[data-back-bag]')) { captureDetails(); stage = 'bag'; renderBag(); }
    if (e.target.closest('[data-send]')) {
      if (!captureDetails()) return;
      const ref = orderRef(), link = waLink(orderText(ref));
      lastOrder = {ref, link}; stage = 'done'; renderBag();
      window.open(link, '_blank', 'noopener');
    }
    if (e.target.closest('[data-finish]')) { bag = []; save(); stage = 'bag'; lastOrder = null; renderBag(); closeBag(); }
  });
  addEventListener('storage', e => { if (e.key === 'aayena-bag') { try { bag = JSON.parse(e.newValue || '[]'); } catch (x) {} renderBag(); } });
  renderBag();
}


/* ---------- reviews ---------- */
function reviewWall(el, only) {
  if (!el) return;
  const list = (D.reviews || []).filter(r => !only || r.mirror === only);
  const rots = ['-1.2deg', '1deg', '.6deg', '-.8deg'];
  el.innerHTML = list.map((r, i) => `<figure class="rev rv" style="--r:${rots[i % 4]};margin:0"><p>“${esc(r.text)}”</p>
    <footer><span><b>${esc(r.name)}</b>${r.city ? `, ${esc(r.city)}` : ''}</span><span>${byId[r.mirror] ? esc(byId[r.mirror].name) : 'Custom'}</span></footer></figure>`).join('')
    + `<div class="rev first rv"><p>${list.length ? 'yours could be next ✿' : 'the very first note goes right here ✿'}</p><span class="fine">Use the “how does it make you feel?” note, or send us a picture of your mirror on WhatsApp.</span></div>`;
}
function feelForm(el, preset) {
  if (!el) return;
  const MAX = 600;
  const opts = [...D.products.map(p => [p.id, p.name]), ['custom', 'A custom one']];
  el.innerHTML = `<span class="tape" aria-hidden="true"></span>
    <h3>How does it <em>make you feel?</em></h3>
    <p class="fine">No stars, no scores. Just tell us, in your own words.</p>
    <form class="form" id="feelForm" novalidate>
      <div class="field"><label for="fName">Your name *</label><input id="fName" name="name" autocomplete="given-name" required></div>
      <div class="field"><label for="fCity">City <span style="font-weight:400;letter-spacing:0;text-transform:none;color:var(--muted)">(optional)</span></label><input id="fCity" name="city" autocomplete="address-level2"></div>
      <div class="field"><span class="eyebrow" style="font-size:11px">Which mirror?</span><div class="moodpick" role="radiogroup" aria-label="Which mirror">${opts.map(([id, n]) => `<input type="radio" name="mirror" id="fm-${id}" value="${id}" ${id === (preset || '') ? 'checked' : ''}><label for="fm-${id}">${esc(n)}</label>`).join('')}</div></div>
      <div class="field"><label for="fText">Your note *</label><textarea id="fText" name="text" maxlength="${MAX}" required placeholder="It made my corner feel like…"></textarea></div>
      <span class="counter" id="fCount">${MAX} characters left</span>
      <button class="btn btn-butter btn-block" type="submit">Send it with love <span class="arr">→</span></button>
      <p class="fine">Opens WhatsApp with your note ready to send. We’ll ask before we post it here.</p>
    </form>`;
  const f = el.querySelector('#feelForm'), cnt = el.querySelector('#fCount');
  f.text.addEventListener('input', () => { const left = MAX - f.text.value.length; cnt.textContent = `${left} characters left`; cnt.classList.toggle('low', left < 60); });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = f.name.value.trim(), text = f.text.value.trim(), city = f.city.value.trim();
    const m = f.mirror.value, mName = m ? (byId[m]?.name ? byId[m].name + ' mirror' : 'a custom mirror') : '';
    if (!name) { f.name.focus(); f.name.style.borderColor = 'var(--pink)'; return; }
    if (!text) { f.text.focus(); f.text.style.borderColor = 'var(--pink)'; return; }
    const link = waLink(`Hi Aayena! Here’s how my mirror makes me feel 💛\n\n“${text}”\n\n— ${name}${city ? `, ${city}` : ''}${mName ? `\nMirror: ${mName}` : ''}\n\nYou can share this on the website ✨`);
    window.open(link, '_blank', 'noopener');
    el.innerHTML = `<div class="feel-done"><span class="tape" aria-hidden="true"></span><p class="big">Thank you, <em>${esc(name)}.</em></p>
      <p class="lede" style="font-size:17px">You just made our whole day. Hit send in WhatsApp and your note reaches Anisha directly. Got a photo of it on your wall? Send that too.</p>
      <p class="fine">WhatsApp didn’t open? <a href="${link}" target="_blank" rel="noopener">Tap here</a>.</p>
      <button class="ulink" type="button" data-feel-again>Write another note</button></div>`;
    el.querySelector('[data-feel-again]').addEventListener('click', () => feelForm(el, preset));
  });
}

/* ---------- affirmation mirror preview ---------- */
function affirmBuilder(el) {
  if (!el) return;
  el.innerHTML = `<div class="aff">
    <div class="aff-stage"><div class="aff-mirror"><span class="aff-sheen"></span><b id="affText">${esc(D.affirmations[0])}</b></div><small>preview · final sticker is hand-cut</small></div>
    <div class="aff-ctrl">
      <label class="eyebrow" for="affIn">Write your line</label>
      <input id="affIn" maxlength="24" value="${esc(D.affirmations[0])}" autocomplete="off">
      <div class="aff-chips">${D.affirmations.map(a => `<button type="button" class="chip" data-aff="${esc(a)}">${esc(a)}</button>`).join('')}</div>
      <div class="aff-styles" role="radiogroup" aria-label="Sticker style">${[['serif', 'Elegant'], ['bold', 'Bold'], ['soft', 'Soft']].map(([k, l], i) => `<label><input type="radio" name="affStyle" value="${k}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}</div>
      <a class="btn btn-block" id="affCta" href="#" target="_blank" rel="noopener">Reserve mine on WhatsApp <span class="arr">→</span></a>
      <p class="fine">Launching soon. Reserving costs nothing; we’ll message you the day it drops with the price.</p>
    </div></div>`;
  const inp = el.querySelector('#affIn'), out = el.querySelector('#affText'), cta = el.querySelector('#affCta'), m = el.querySelector('.aff-mirror');
  const sync = () => {
    const v = inp.value.trim() || 'your line here';
    out.textContent = v;
    out.style.fontSize = `clamp(18px, ${Math.max(2.2, 6 - v.length * .17)}vw, ${Math.max(26, 64 - v.length * 1.6)}px)`;
    m.dataset.style = el.querySelector('input[name="affStyle"]:checked').value;
    cta.href = waLink(`Hi Aayena! I’d love to reserve an affirmation mirror ✨\nMy line: “${v}”\nStyle: ${m.dataset.style}\n\nPlease message me when it launches!`);
  };
  inp.addEventListener('input', sync);
  el.addEventListener('change', sync);
  el.addEventListener('click', e => { const c = e.target.closest('[data-aff]'); if (c) { inp.value = c.dataset.aff; sync(); } });
  sync();
}

/* ---------- product card ---------- */
function card(p, i, opts = {}) {
  const alt = p.images[1];
  return `<article class="card rv" style="--d:${(i % 4) * 0.08}s">
    <div class="card-top"><a class="card-media" href="${pUrl(p)}" aria-label="${esc(p.name)} mirror">
      ${p.images[0] ? `<img class="main" src="${p.images[0]}" alt="${esc(p.alt)}" loading="lazy" width="825" height="1100">` : phImg()}
      ${alt ? `<img class="alt" src="${alt}" alt="" loading="lazy" width="825" height="1100">` : ''}
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
    </a>
    <button class="quick" data-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">${ICON.plus}<span>Add to bag</span></button></div>
    <div class="card-info">
      <h3><a href="${pUrl(p)}">${esc(p.name)} <em>mirror</em></a></h3>
      <span class="price">${p.price == null ? '<small>price on WhatsApp</small>' : `<small>from</small>${fmt(p.price)}`}</span>
      <p>${esc(p.line)}</p>
      ${opts.tags ? `<div class="card-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
    </div>
  </article>`;
}

/* ---------- motion ---------- */
function splitWords(el) {
  if (el.dataset.split) return; el.dataset.split = 1;
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.matches('svg,br')) {
        if (n.matches('.strike,.nosplit')) { const w = document.createElement('span'); w.className = 'w'; const s = document.createElement('span'); s.style.setProperty('--i', i++); n.replaceWith(w); s.append(n); w.append(s); }
        else walk(n);
      }
    });
  };
  walk(el);
}
function motion() {
  $$('.words').forEach(splitWords);
  const els = $$('.rv,.words,[data-in]');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px', threshold: .08});
  els.forEach(e => io.observe(e));
  window.__observe = el => io.observe(el);
}
function observeNew(root) {
  $$('.rv,.words', root).forEach(el => { if (el.classList.contains('words')) splitWords(el); if (reduce || !window.__observe) el.classList.add('in'); else window.__observe(el); });
}

/* ice-blue checker stripe between page sections */
function dividers() {
  document.querySelectorAll('main > section').forEach(sec => {
    const prev = sec.previousElementSibling;
    if (!prev || prev.matches('.band, .checker') || sec.matches('.manifesto')) return;
    const d = document.createElement('div'); d.className = 'checker'; d.setAttribute('aria-hidden', 'true');
    sec.before(d);
  });
  const foot = document.querySelector('.site-foot');
  if (foot) { const d = document.createElement('div'); d.className = 'checker'; d.setAttribute('aria-hidden', 'true'); foot.before(d); }
}

chrome(); announce(); header(); search(); bagEvents(); dividers();
window.Aayena = {API, api, bagApi: {get: () => bag, clear: () => { bag = []; save(); renderBag(); }}, affirmBuilder, priceText, phImg, reviewWall, feelForm, D, $, $$, fmt, esc, byId, card, addItem, addProduct, waLink, igLink, pUrl, ICON, swan, reduce, observeNew, searchProducts, toast};
let ran = false;
const start = () => { if (!ran) { ran = true; motion(); } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);
})();
