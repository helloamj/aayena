/* Aayena shared chrome: header, menu, search, bag, sign-in, motion. */
(() => {
const D = window.AAYENA;
/* Product edits made in the admin panel: apply the last saved copy instantly, then fetch fresh ones. */
const applyOv = map => {
  for (const p of D.products) {
    const o = map && map[p.id]; if (!o) continue;
    if ('price' in o) p.price = o.price;
    if ('available' in o) p.available = o.available;
    if ('badge' in o) p.badge = o.badge || undefined;
    p.specs = {...(p.specs || {}), ...(o.specs || {})};
  }
};
let ovCache = null;
try { ovCache = JSON.parse(localStorage.getItem('aayena-products') || 'null'); } catch (e) {}
if (ovCache) applyOv(ovCache.o);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId = Object.fromEntries([...D.products, ...(D.hiddenProducts || [])].map(p => [p.id, p]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page || '';
const waLink = text => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
const igLink = `https://instagram.com/${D.instagram}`;
/* product address: aayena.in/products/pearl-crush (from the name, or p.slug if set) */
const pSlug = p => p.slug || String(p.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pUrl = p => `/products/${pSlug(p)}`;
const pHref = id => byId[id] ? pUrl(byId[id]) : '/shop';
const API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8787' : (D.apiBase || '')).replace(/\/$/, '');
let session = null;
try { session = JSON.parse(localStorage.getItem('aayena-user') || 'null'); } catch (e) {}
async function api(path, opts = {}) {
  const auth = session?.token && !opts.noAuth ? {authorization: 'Bearer ' + session.token} : {};
  let r;
  try { r = await fetch(API + path, {...opts, headers: {'content-type': 'application/json', ...auth, ...(opts.headers || {})}}); }
  catch (e) { const err = new Error('we couldn’t reach our server — check your internet and try again'); err.fields = {}; err.status = 0; throw err; }
  let data = {}; try { data = await r.json(); } catch (e) {}
  if (r.status === 401 && auth.authorization && !path.startsWith('/api/admin')) setSession(null);
  if (!r.ok) { const err = new Error(data.error || 'something went wrong, please try again'); err.fields = data.fields || {}; err.status = r.status; throw err; }
  return data;
}
(() => {
  let touched = false;
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev => addEventListener(ev, () => { touched = true; }, {once: true, passive: true, capture: true}));
  fetch(API + '/api/products').then(r => (r.ok ? r.json() : null)).then(j => {
    if (!j) return;
    const fresh = j.overrides || {}, same = ovCache && JSON.stringify(ovCache.o) === JSON.stringify(fresh);
    if (same) return;
    try { localStorage.setItem('aayena-products', JSON.stringify({o: fresh, at: Date.now()})); } catch (e) {}
    // only refresh the page if the visitor has just arrived, never mid-checkout or in admin
    const busy = /^(admin|account|order|checkout|custom)$/.test(page) || document.activeElement?.matches?.('input,textarea,select');
    let last = 0; try { last = +sessionStorage.getItem('aayena-ov-reloaded') || 0; } catch (e) {}
    // the API can take a while to wake up, so a late answer still refreshes the page as long as the visitor hasn't started using it
    if (!busy && !touched && Date.now() - last > 15000) { try { sessionStorage.setItem('aayena-ov-reloaded', String(Date.now())); } catch (e) {} location.reload(); }
  }).catch(() => {});
})();
const buyable = p => !!p && Number.isFinite(p.price) && p.price > 0 && p.available !== false;
const priceText = (p, qty = 1) => buyable(p) ? fmt(p.price * qty) : 'launching soon';
/* ---------- sale (shop.sale in data.js) ----------
   a mirror is "on sale" when its price (set in Admin → Products) is below its compareAt (regular price) */
const saleOn = () => !!D.shop?.sale?.on;
const onSale = p => buyable(p) && p.compareAt > p.price;
const pctOff = p => Math.round((1 - p.price / p.compareAt) * 100);
const offerLabel = p => saleOn() ? `${D.shop.sale.name} · ${pctOff(p)}% off` : 'launch offer';
// top-banner line: "christmas sale is on ✦ up to 29% off" (only when at least one mirror is really discounted)
const saleBanner = () => {
  if (!saleOn()) return '';
  const pcts = D.products.filter(onSale).map(pctOff);
  if (!pcts.length) return '';
  const max = Math.max(...pcts), min = Math.min(...pcts);
  return `${D.shop.sale.name} is on ✦ ${max === min ? `${max}% off` : `up to ${max}% off`} handmade mirrors`;
};
const wasPrice = p => p.compareAt > p.price ? ` <s class="was">${fmt(p.compareAt)}</s>${saleOn() && onSale(p) ? ` <span class="pct">-${pctOff(p)}%</span>` : ''}` : '';
const phImg = (label = 'photo coming soon') => `<div class="ph"><span class="ph-m"></span><small>${label}</small></div>`;

const ICON = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  star: '<svg class="star" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg>',
};
const swan = (cls = '') => `<img class="${cls}" src="/img/swan.png" alt="" width="30" height="32">`;

/* ---------- chrome ---------- */
function chrome() {
  const cur = h => (page === h ? ' aria-current="page"' : '');
  const moodLinks = D.moods.map(m => `<li><a href="/shop?mood=${m.id}">${esc(m.name)}</a></li>`).join('');
  const head = document.createElement('div');
  head.innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <div class="announce" role="region" aria-label="Announcements"><div class="ann-track">${([saleBanner(), ...D.announcements].filter(Boolean).map(a => `<span>${esc(a)}</span><i>/</i>`).join('')).repeat(6)}</div></div>
  <header class="site-head" id="head">
    <div class="wrap head-in">
      <a class="logo" href="/" aria-label="Aayena home">${swan()}<b>aayena</b></a>
      <nav class="nav" aria-label="Main">
        <div class="has-mega">
          <a class="navlink" href="/shop"${cur('shop')}>Shop</a>
          <div class="mega">
            <div><h4>Shop by mood</h4><ul>${moodLinks}</ul></div>
            <div><h4>Shop</h4><ul><li><a href="/shop">All mirrors</a></li><li><a href="/custom">Custom orders</a></li><li><a href="/reminder">Reminder mirrors</a></li></ul></div>
            <figure><img src="/img/garden-detail.jpg" alt="" loading="lazy"><figcaption>every petal hand-set ✿</figcaption></figure>
          </div>
        </div>
        <a href="/custom"${cur('custom')}>Custom orders</a>
        <a href="/reminder"${cur('affirm')}>Reminder mirrors</a>
        <a href="/story"${cur('story')}>Our story</a>
      </nav>
      <div class="tools">
        <button class="icon-btn" data-open-search aria-label="Search">${ICON.search}</button>
        <a class="icon-btn hide-m" href="${igLink}" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6" fill="currentColor"/></svg></a>
        <button class="icon-btn acct-btn" id="acctBtn" aria-label="Your account">${ICON.user}</button>
        <button class="icon-btn" id="bagBtn" aria-label="Open bag">${ICON.bag}<span class="count" id="bagCount" data-n="0">0</span></button>
        <button class="icon-btn burger" id="burger" aria-label="Open menu" aria-expanded="false">${ICON.menu}</button>
      </div>
    </div>
  </header>
  <div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="sheet-top"><a class="logo" href="/">${swan()}<b>aayena</b></a><button class="icon-btn" data-close-sheet aria-label="Close menu">${ICON.close}</button></div>
    <nav>
      <a href="/shop">Shop <small>all mirrors</small></a>
      <a href="/custom">Custom <small>made for you</small></a>
      <a href="/account">Account <small>orders &amp; addresses</small></a>
      <a href="/reminder">Reminder mirrors <small>just launched</small></a>
      <a href="/story">Our story <small>meet Anisha</small></a>
    </nav>
    <p class="eyebrow" style="margin:26px 0 0">Shop your aesthetic</p>
    <div class="moods">${D.moods.map(m => `<a class="chip" href="/shop?mood=${m.id}">${esc(m.name)}</a>`).join('')}</div>
    <div class="sheet-foot">
      <a class="btn btn-block" href="/account">my orders</a>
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
      <div><h4>Shop</h4><ul><li><a href="/shop">All mirrors</a></li>${D.products.map(p => `<li><a href="${pUrl(p)}">${esc(p.name)}</a></li>`).join('')}</ul></div>
      <div><h4>Explore</h4><ul><li><a href="/reminder">Reminder mirrors</a></li><li><a href="/story">Our story</a></li></ul></div>
      <div><h4>Order &amp; help</h4><ul><li><a href="/account">My orders</a></li><li><a href="/custom">Custom orders</a></li><li><a href="${igLink}" target="_blank" rel="noopener">Instagram @${esc(D.instagram)}</a></li><li><a href="/policies#shipping">Shipping</a></li><li><a href="/policies#returns">Returns &amp; refunds</a></li><li><a href="/story#faq">FAQs</a></li></ul></div>
    </div>
    <div class="wordmark" aria-hidden="true">aayena</div>
    <div class="foot-base"><span>© ${new Date().getFullYear()} Aayena · Handmade mirrors, made to order.</span><span><a href="/policies#terms">Terms</a> · <a href="/policies#privacy">Privacy</a> · <a href="/policies#contact">Contact</a> · <a href="/policies#grievance">Grievance officer</a></span></div>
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
      : `<p class="noresult">Nothing yet for “${esc(q.value)}”. We make custom pieces though — <a href="/custom">request a custom mirror</a>.</p>`;
  };
  const open = v => { box.classList.toggle('open', v); document.body.style.overflow = v ? 'hidden' : ''; if (v) { render(); setTimeout(() => q.focus(), 50); } };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', () => open(true)));
  $('[data-close-search]').addEventListener('click', () => open(false));
  q.addEventListener('input', render);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') location.href = `/shop?q=${encodeURIComponent(q.value)}`; });
  box.addEventListener('click', e => { const s = e.target.closest('[data-suggest]'); if (s) { q.value = s.dataset.suggest; render(); } });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { open(false); closeBag(); $('#sheet').classList.remove('open'); document.body.style.overflow = ''; }
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(true); }
  });
}

/* ---------- bag ---------- */
let bag = [];
try { bag = JSON.parse(localStorage.getItem('aayena-bag') || '[]'); if (!Array.isArray(bag)) bag = []; } catch (e) { bag = []; }
let stage = 'bag';
const save = () => { try { localStorage.setItem('aayena-bag', JSON.stringify(bag)); } catch (e) {} };
const count = () => bag.reduce((s, b) => s + b.qty, 0);
const total = () => bag.reduce((s, b) => s + (b.price || 0) * b.qty, 0);
const unpriced = () => bag.some(b => b.price == null);
const totalText = () => (total() ? fmt(total()) : '') + (unpriced() ? (total() ? ' + ' : '') + 'quote' : '');
const lineText = b => b.price == null ? 'launching soon' : fmt(b.price * b.qty);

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
function addProduct(id, qty = 1) {
  const p = byId[id]; if (!p) return;
  if (!buyable(p)) { toast(`${p.name} is launching soon — not on sale yet`, p.images[0], false); return; }
  if (p.personal) { location.href = '/reminder#reserve'; return; }  // needs a line first
  addItem({key: p.id, id: p.id, name: pName(p), img: p.images[0], price: p.price, note: p.specs?.size || ''}, qty);
}
const pName = p => /mirror$/i.test(p.name) ? p.name : p.name + ' mirror';
/* the picture of a Reminder Mirror design, from its exact label: the six photographed ones use their photo,
   catalogue stickers use the image cut from the catalogue (img/stickers/, #90 → n90.jpg, R-YOU-16 → r-you-16.jpg) */
const designImg = line => {
  const d = line && (D.reminderDesigns || []).find(x => x.label === line);
  if (!d) return '';
  if (/^P-/.test(d.id)) return `/img/rm/${d.id.slice(2)}-close.jpg`;
  if (/^Catalogue/.test(d.group)) return `/img/stickers/${d.id.startsWith('#') ? 'n' + d.id.slice(1) : d.id.toLowerCase()}.jpg`;
  return '';
};
const itemImg = b => designImg(b.line) || b.img || '';
/* shipping: the flat shop fee plus each product's ship: {fee, per, max?, rideAlong?} (₹fee per parcel of up to
   `per` mirrors, at most ₹max for that product, free for a rideAlong product when the order also has one that
   isn't rideAlong). Same sum as server/src/catalog.js shipping(), which is what the customer is charged.
   version: the rule the live server charges (config.shipRules). Rule 1 had no max and no rideAlong; checkout
   passes the server's number so the total on screen always matches the bill. */
const SHIP_RULES = 2;
const shipCost = (items, version = SHIP_RULES) => {
  const S = D.shop || {}, sub = items.reduce((s, b) => s + (b.price || 0) * b.qty, 0);
  if (S.freeShippingAbove && sub >= S.freeShippingAbove) return 0;
  const qty = new Map(); items.forEach(b => qty.set(b.id, (qty.get(b.id) || 0) + b.qty));
  const rule = id => { const r = byId[id]?.ship; return r?.fee > 0 ? r : null; };
  const v2 = version >= 2, hasMain = [...qty.keys()].some(id => rule(id) && !rule(id).rideAlong);
  let t = S.shippingFee || 0;
  qty.forEach((n, id) => {
    const r = rule(id); if (!r || (v2 && r.rideAlong && hasMain)) return;
    const cost = Math.ceil(n / Math.max(1, r.per || 1)) * r.fee;
    t += v2 && Number.isFinite(r.max) ? Math.min(cost, r.max) : cost;
  });
  return t;
};
/* one line for a product page: "+ ₹200 shipping · 2 ship together for ₹200",
   "+ ₹80 shipping per order · free with a Red Flag" or "free delivery across india" */
const shipNote = p => {
  const r = p?.ship;
  if (!(r?.fee > 0)) return D.shop?.shippingFee ? `+ ${fmt(D.shop.shippingFee)} delivery` : 'free delivery across india';
  if (r.per > 1) return `+ ${fmt(r.fee)} shipping · ${r.per} ship together for ${fmt(r.fee)}`;
  const capped = Number.isFinite(r.max) && r.max <= r.fee;
  const hosts = r.rideAlong ? D.products.filter(x => x.ship?.fee > 0 && !x.ship.rideAlong).map(x => x.name) : [];
  return `+ ${fmt(r.fee)} shipping ${capped ? 'per order' : 'per mirror'}${hosts.length ? ` · free with a ${hosts.join(' or ')}` : ''}`;
};
/* personalised item: the customer's line + sticker style travel with it to checkout */
function addPersonal(id, line, style, qty = 1) {
  const p = byId[id]; line = String(line || '').replace(/\s+/g, ' ').trim();
  if (!p || !buyable(p) || !line) return false;
  const styleName = p.personal.styles[style] || Object.values(p.personal.styles)[0];
  addItem({key: [p.id, line, style].join('|'), id: p.id, name: pName(p), img: designImg(line) || p.images[0], price: p.price, line, style, note: `“${line}” · ${styleName}`}, qty);
  return true;
}
function renderBag() {
  const n = count(), c = $('#bagCount');
  c.textContent = n; c.dataset.n = n;
  $('#bagNote').textContent = n ? `(${n})` : '';

  const body = $('#drawerBody'), foot = $('#drawerFoot');
  if (!bag.length) {
    stage = 'bag';
    body.innerHTML = `<div class="empty"><div class="ring"></div><p class="big">Nothing here yet.</p><p class="fine">Your walls are waiting.</p><a class="btn btn-sm" href="/shop">Shop the mirrors</a></div>`;
    foot.innerHTML = ''; foot.hidden = true; return;
  }
  foot.hidden = false;
  body.innerHTML = bag.map((b, i) => `
    <div class="line">
      ${itemImg(b) ? `<img src="${esc(itemImg(b))}" alt="">` : `<div class="swatch">${esc(b.name.replace(/ mirror$/, ''))}</div>`}
      <div style="min-width:0">
        <h3>${esc(b.name)}</h3>${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
        <div class="row">
          <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Decrease quantity">−</button><span>${b.qty}</span><button data-q="${i}" data-d="1" aria-label="Increase quantity">+</button></div>
          <span class="p">${lineText(b)}</span>
        </div>
        <button class="rm" data-rm="${i}">Remove</button>
      </div>
    </div>`).join('');
  const shipAmt = shipCost(bag.filter(b => b.price != null));
  const ship = shipAmt ? `+ ${fmt(shipAmt)} shipping` : 'free delivery';
  foot.innerHTML = `<div class="totals"><span class="eyebrow">Subtotal</span><b>${totalText()}</b></div>
    <p class="fine">${unpriced() ? 'items marked “launching soon” can’t be bought yet and will be left out. ' : ''}${ship} · ${esc(D.shop?.dispatch || 'handmade to order')}</p>
    <a class="btn btn-block" href="/checkout">checkout <span class="arr">→</span></a>`;
}
const drawer = () => $('#drawer');
function openBag() { renderBag(); drawer().classList.add('open'); $('#scrim').classList.add('open'); drawer().setAttribute('aria-hidden', 'false'); $('#closeBag').focus(); document.body.style.overflow = 'hidden'; }
function closeBag() { drawer()?.classList.remove('open'); $('#scrim')?.classList.remove('open'); drawer()?.setAttribute('aria-hidden', 'true'); if (!$('#search').classList.contains('open') && !$('#sheet').classList.contains('open')) document.body.style.overflow = ''; }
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
  });
  addEventListener('storage', e => { if (e.key === 'aayena-bag') { try { bag = JSON.parse(e.newValue || '[]'); } catch (x) {} renderBag(); } });
  renderBag();
}


/* ---------- account: Google sign-in ---------- */
const listeners = new Set();
function setSession(v) {
  session = v;
  try { v ? localStorage.setItem('aayena-user', JSON.stringify(v)) : localStorage.removeItem('aayena-user'); } catch (e) {}
  paintAccount(); listeners.forEach(f => f(v?.user || null));
}
function paintAccount() {
  const b = $('#acctBtn'); if (!b) return;
  const u = session?.user;
  b.classList.toggle('in', !!u);
  b.setAttribute('aria-label', u ? 'Your account' : 'Sign in');
  b.innerHTML = u?.picture ? `<img src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : u ? `<span class="initial">${esc((u.name || u.email)[0].toUpperCase())}</span>` : ICON.user;
}
let cfgP = null;
const authConfig = () => cfgP || (cfgP = api('/api/auth/config', {noAuth: true}).catch(() => ({google: !!D.googleClientId, googleClientId: D.googleClientId || null, dev: false})));
let gsiP = null;
const loadGsi = () => gsiP || (gsiP = new Promise((ok, no) => {
  if (window.google?.accounts?.id) return ok();
  const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
  sc.onload = ok; sc.onerror = () => { gsiP = null; no(new Error('Google sign-in couldn’t load — check your connection and try again')); };
  document.head.append(sc);
}));
let pending = null;
function signIn(reason) {
  if (session?.user) return Promise.resolve(session.user);
  if (pending) return pending.p;
  let resolve; const p = new Promise(r => (resolve = r)); pending = {p, resolve};
  const m = $('#signin');
  $('#siReason').textContent = reason || 'to place orders, track deliveries and leave comments.';
  $('#siErr').hidden = true;
  m.classList.add('open'); $('#scrim').classList.add('open', 'top'); document.body.style.overflow = 'hidden';
  const btn = $('#gsiBtn'); btn.innerHTML = '<span class="si-load">one sec…</span>';
  authConfig().then(async cfg => {
    const id = D.googleClientId || cfg.googleClientId;
    $('#siDev').hidden = !cfg.dev;
    if (!id) { btn.innerHTML = cfg.dev ? '' : `<p class="fine">sign-in is being set up — please check back very soon, or <a href="https://ig.me/m/${esc(D.instagram)}" target="_blank" rel="noopener">DM us on instagram</a>.</p>`; return; }
    try {
      await loadGsi();
      google.accounts.id.initialize({client_id: id, callback: onGoogle, ux_mode: 'popup', auto_select: false, itp_support: true, context: 'signin'});
      btn.innerHTML = '';
      google.accounts.id.renderButton(btn, {theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'center', width: Math.min(320, btn.clientWidth || 300)});
    } catch (e) { btn.innerHTML = `<p class="fine">${esc(e.message)}</p>`; }
  });
  return p;
}
async function onGoogle({credential}) {
  try { finish(await api('/api/auth/google', {method: 'POST', body: JSON.stringify({credential}), noAuth: true})); }
  catch (e) { const er = $('#siErr'); er.textContent = e.message; er.hidden = false; }
}
function finish(r) {
  setSession(r); const u = r.user;
  closeSignin(); toast(`hi ${String(u.name || '').split(' ')[0].toLowerCase() || 'there'}, you’re signed in ✦`, null, false);
}
function closeSignin() {
  $('#signin').classList.remove('open'); $('#scrim').classList.remove('top');
  if (!$('#drawer').classList.contains('open')) { $('#scrim').classList.remove('open'); document.body.style.overflow = ''; }
  if (pending) { const r = pending.resolve; pending = null; r(session?.user || null); }
}
function signOut() { setSession(null); try { window.google?.accounts?.id?.disableAutoSelect(); } catch (e) {} }
function accountUi() {
  const m = document.createElement('div');
  m.className = 'signin'; m.id = 'signin'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'siTitle');
  m.innerHTML = `<button class="icon-btn si-x" type="button" data-close-signin aria-label="Close">${ICON.close}</button>
    ${swan('si-swan')}<h2 id="siTitle">sign in to <span class="it">aayena</span></h2>
    <p class="si-why" id="siReason"></p>
    <div class="si-btn" id="gsiBtn"></div>
    <form class="si-dev" id="siDev" hidden><p class="fine">test sign-in (only on a test server)</p><input name="email" type="email" placeholder="email" value="test@example.com" aria-label="test email"><button class="btn btn-sm" type="submit">sign in for testing</button></form>
    <p class="si-err" id="siErr" role="alert" hidden></p>
    <p class="fine si-fine">we only use your name and email for your orders. by continuing you agree to our <a href="/policies#terms">terms</a> and <a href="/policies#privacy">privacy policy</a>.</p>`;
  document.body.append(m);
  m.addEventListener('click', e => { if (e.target.closest('[data-close-signin]')) closeSignin(); });
  $('#siDev').addEventListener('submit', async e => {
    e.preventDefault();
    try { finish(await api('/api/auth/dev', {method: 'POST', body: JSON.stringify({email: e.target.email.value, name: e.target.email.value.split('@')[0]}), noAuth: true})); }
    catch (x) { const er = $('#siErr'); er.textContent = x.message; er.hidden = false; }
  });
  $('#scrim').addEventListener('click', () => { if (m.classList.contains('open')) closeSignin(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('open')) closeSignin(); });
  $('#acctBtn').addEventListener('click', () => { if (session?.user) location.href = '/account'; else signIn(); });
  paintAccount();
}

/* ---------- reviews ---------- */
function reviewWall(el, only) {
  if (!el) return;
  const list = (D.reviews || []).filter(r => !only || r.mirror === only);
  const rots = ['-1.2deg', '1deg', '.6deg', '-.8deg'];
  el.innerHTML = list.map((r, i) => `<figure class="rev rv" style="--r:${rots[i % 4]};margin:0"><p>“${esc(r.text)}”</p>
    <footer><span><b>${esc(r.name)}</b>${r.city ? `, ${esc(r.city)}` : ''}</span><span>${byId[r.mirror] ? esc(byId[r.mirror].name) : 'Custom'}</span></footer></figure>`).join('')
    + `<div class="rev first rv"><p>${list.length ? 'yours could be next ✿' : 'the very first note goes right here ✿'}</p><span class="fine">Use the “how does it make you feel?” note, or tag us on Instagram with a picture of your mirror.</span></div>`;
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
      <div class="field"><label for="fEmail">Email <span style="font-weight:400;letter-spacing:0;text-transform:none;color:var(--muted)">(optional, so we can reply)</span></label><input id="fEmail" name="email" type="email" autocomplete="email"></div>
      <div class="field"><label for="fCity">City <span style="font-weight:400;letter-spacing:0;text-transform:none;color:var(--muted)">(optional)</span></label><input id="fCity" name="city" autocomplete="address-level2"></div>
      <div class="field"><span class="eyebrow" style="font-size:11px">Which mirror?</span><div class="moodpick" role="radiogroup" aria-label="Which mirror">${opts.map(([id, n]) => `<input type="radio" name="mirror" id="fm-${id}" value="${id}" ${id === (preset || '') ? 'checked' : ''}><label for="fm-${id}">${esc(n)}</label>`).join('')}</div></div>
      <div class="field"><label for="fText">Your note *</label><textarea id="fText" name="text" maxlength="${MAX}" required placeholder="It made my corner feel like…"></textarea></div>
      <span class="counter" id="fCount">${MAX} characters left</span>
      <button class="btn btn-butter btn-block" type="submit">Send it with love <span class="arr">→</span></button>
      <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
      <p class="fine feel-err" role="alert" hidden></p>
      <p class="fine">Your note goes straight to Anisha. We’ll ask before we post it here.</p>
    </form>`;
  const f = el.querySelector('#feelForm'), cnt = el.querySelector('#fCount');
  f.text.addEventListener('input', () => { const left = MAX - f.text.value.length; cnt.textContent = `${left} characters left`; cnt.classList.toggle('low', left < 60); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const name = f.name.value.trim(), text = f.text.value.trim(), city = f.city.value.trim(), email = f.email.value.trim();
    const err = f.querySelector('.feel-err'), btn = f.querySelector('[type=submit]');
    if (!name) { f.name.focus(); f.name.style.borderColor = 'var(--pink)'; return; }
    if (!text) { f.text.focus(); f.text.style.borderColor = 'var(--pink)'; return; }
    err.hidden = true; btn.disabled = true; btn.innerHTML = 'sending…';
    try {
      await api('/api/messages', {method: 'POST', noAuth: true, body: JSON.stringify({kind: 'feedback', name, email, city, mirror: f.mirror.value, text, website: f.website.value})});
    } catch (x) {
      err.textContent = x.message; err.hidden = false; btn.disabled = false; btn.innerHTML = 'Send it with love <span class="arr">→</span>';
      return;
    }
    el.innerHTML = `<div class="feel-done"><span class="tape" aria-hidden="true"></span><p class="big">Thank you, <em>${esc(name)}.</em></p>
      <p class="lede" style="font-size:17px">You just made our whole day — your note is on its way to Anisha.${email ? ' If she has a question, she’ll reply by email.' : ''}</p>
      <button class="ulink" type="button" data-feel-again>Write another note</button></div>`;
    el.querySelector('[data-feel-again]').addEventListener('click', () => feelForm(el, preset));
  });
}

/* ---------- Reminder Mirror line builder (preview + buy) ---------- */
function affirmBuilder(el) {
  if (!el) return;
  const rm = byId.reminder;
  el.innerHTML = `<div class="aff">
    <div class="aff-stage"><div class="aff-mirror"><span class="aff-sheen"></span><b id="affText">${esc(D.affirmations[0])}</b></div><small>preview · final sticker is hand-cut</small></div>
    <div class="aff-ctrl">
      <label class="eyebrow" for="affIn">Write your line</label>
      <input id="affIn" maxlength="24" value="${esc(D.affirmations[0])}" autocomplete="off">
      <div class="aff-chips">${D.affirmations.map(a => `<button type="button" class="chip" data-aff="${esc(a)}">${esc(a)}</button>`).join('')}</div>
      <div class="aff-styles" role="radiogroup" aria-label="Sticker style">${[['serif', 'Elegant'], ['bold', 'Bold'], ['soft', 'Soft']].map(([k, l], i) => `<label><input type="radio" name="affStyle" value="${k}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}</div>
      ${rm && buyable(rm) ? `<div class="aff-buy">
        <div class="aff-price"><b>${fmt(rm.price)}</b><span>handmade to order · ${esc(shipNote(rm))}</span></div>
        <button class="btn btn-block" id="affBuy" type="button">buy now <span class="arr">→</span></button>
        <button class="btn btn-block btn-ghost" id="affAdd" type="button">add to bag</button>
        <p class="fine aff-msg" role="status"></p>
      </div>
      <p class="fine">We hand-cut your exact line, so check the spelling. Secure checkout · UPI, cards &amp; netbanking.</p>` : `<form class="aff-res" id="affRes" novalidate>
        <input name="name" placeholder="your name" autocomplete="given-name" aria-label="Your name">
        <input name="email" type="email" placeholder="your email" autocomplete="email" aria-label="Your email">
        <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
        <button class="btn btn-block" id="affCta" type="submit">Reserve mine <span class="arr">→</span></button>
        <p class="fine aff-msg" role="status"></p>
      </form>
      <p class="fine">Reserving costs nothing; we’ll email you the price and how to order.</p>`}
    </div></div>`;
  const inp = el.querySelector('#affIn'), out = el.querySelector('#affText'), cta = el.querySelector('#affCta'), m = el.querySelector('.aff-mirror');
  inp.maxLength = rm?.personal?.max || 24;
  const sync = () => {
    let v = inp.value.trim() || 'your line here';
    const st = (D.stickers || {})[v.toUpperCase()];  // a catalogue code shows that sticker's words
    if (st) v = st;
    out.textContent = v;
    out.style.fontSize = `clamp(18px, ${Math.max(2.2, 6 - v.length * .17)}vw, ${Math.max(26, 64 - v.length * 1.6)}px)`;
    m.dataset.style = el.querySelector('input[name="affStyle"]:checked').value;
  };
  inp.addEventListener('input', sync);
  el.addEventListener('change', sync);
  el.addEventListener('click', e => { const c = e.target.closest('[data-aff]'); if (c) { inp.value = c.dataset.aff; sync(); } });
  const buy = go => {
    const msg = el.querySelector('.aff-msg'), line = inp.value.trim();
    if (!line) { inp.focus(); msg.textContent = 'write your line first'; return; }
    msg.textContent = '';
    if (addPersonal('reminder', line, m.dataset.style) && go) location.href = '/checkout';
  };
  el.querySelector('#affBuy')?.addEventListener('click', () => buy(true));
  el.querySelector('#affAdd')?.addEventListener('click', () => buy(false));
  el.querySelector('#affRes')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, msg = f.querySelector('.aff-msg'), name = f.name.value.trim(), email = f.email.value.trim();
    if (!name) { f.name.focus(); msg.textContent = 'add your name'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { f.email.focus(); msg.textContent = 'add a valid email so we can let you know'; return; }
    cta.disabled = true; cta.textContent = 'reserving…';
    try {
      await api('/api/messages', {method: 'POST', noAuth: true, body: JSON.stringify({kind: 'waitlist', name, email, line: inp.value.trim(), style: m.dataset.style, website: f.website.value})});
      f.innerHTML = `<p class="aff-done">noted ✦ we’ll email <b>${esc(email)}</b> as soon as it’s available.</p>`;
    } catch (x) { msg.textContent = x.message; cta.disabled = false; cta.innerHTML = 'Reserve mine <span class="arr">→</span>'; }
  });
  sync();
}

/* ---------- product card ---------- */
function card(p, i, opts = {}) {
  const alt = p.images[1];
  return `<article class="card rv" style="--d:${(i % 4) * 0.08}s">
    <div class="card-top"><a class="card-media" href="${pUrl(p)}" aria-label="${esc(pName(p))}">
      ${p.images[0] ? `<img class="main" src="${p.images[0]}" alt="${esc(p.alt)}" loading="lazy" width="825" height="1100">` : phImg()}
      ${alt ? `<img class="alt" src="${alt}" alt="" loading="lazy" width="825" height="1100">` : ''}
      ${saleOn() && onSale(p) ? `<span class="badge badge-sale">${pctOff(p)}% off</span>` : p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
    </a>
    ${buyable(p) && !p.personal ? `<button class="quick" data-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">${ICON.plus}<span>Add to bag</span></button>` : ''}</div>
    <div class="card-info">
      <h3><a href="${pUrl(p)}">${esc(p.name.replace(/\s*mirror$/i, ''))} <em>mirror</em></a></h3>
      <span class="price">${buyable(p) ? fmt(p.price) + wasPrice(p) : '<small>launching soon</small>'}</span>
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

// during a sale, the home page's small link above the headline points to the sale
function saleKicker() {
  const k = $('.kicker'), msg = saleBanner(); if (!k || !msg) return;
  const short = msg.replace(' is on ✦ ', ': ').replace(/ handmade mirrors$/, '');  // "christmas sale: up to 29% off"
  k.href = '/shop'; k.innerHTML = `<span class="dot"></span>${esc(short)} <span aria-hidden="true">→</span>`;
}
chrome(); announce(); header(); search(); bagEvents(); accountUi(); dividers(); saleKicker();
window.Aayena = {wasPrice, offerLabel, onSale, saleOn, pctOff, saleBanner, addPersonal, designImg, itemImg, shipCost, shipNote, pName, pSlug, pHref, auth: {user: () => session?.user || null, signIn, signOut, onChange: f => listeners.add(f), setUser: u => session && setSession({...session, user: u})}, buyable, API, api, bagApi: {get: () => bag, clear: () => { bag = []; save(); renderBag(); }}, affirmBuilder, priceText, phImg, reviewWall, feelForm, D, $, $$, fmt, esc, byId, card, addItem, addProduct, waLink, igLink, pUrl, ICON, swan, reduce, observeNew, searchProducts, toast};
let ran = false;
const start = () => { if (!ran) { ran = true; motion(); } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);
})();
