/* aayena studio admin: overview, shop orders, custom requests, comments, customers. */
(() => {
const A = window.Aayena;
const {D, $, $$, esc, fmt, byId, api, toast} = A;
const root = $('#adm');
const store = {get: k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} }};
let key = store.get('aayena-admin').replace(/^"|"$/g, '');
const aapi = (path, opts = {}) => api(path, {...opts, noAuth: true, headers: {authorization: 'Bearer ' + key, ...(opts.headers || {})}})
  .catch(e => { if (e.status === 401) logout('please log in again'); throw e; });
const date = d => d ? new Date(d).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: '2-digit'}) : '';
const dateTime = d => d ? new Date(d).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}) : '';
const img = id => byId[id]?.images?.[0];
const LABEL = {placed: 'awaiting payment', confirmed: 'paid · to make', packed: 'packed', shipped: 'shipped', delivered: 'delivered', cancelled: 'cancelled'};
const NEXT_LABEL = {confirmed: 'mark confirmed', packed: 'made & packed ✓', shipped: 'mark shipped →', delivered: 'mark delivered ✓', cancelled: 'cancel order'};
const TABS = [['overview', 'overview'], ['orders', 'orders'], ['custom', 'custom requests'], ['products', 'products'], ['comments', 'comments'], ['customers', 'customers']];
let tab = 'overview';
const twice = (b, text) => { if (b.dataset.sure === '1') return true; b.dataset.sure = '1'; b.dataset.was = b.textContent; b.textContent = text; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = b.dataset.was; } }, 4000); return false; };

/* ---------- login ---------- */
function login(msg = '') {
  root.innerHTML = `<form class="adm-login" id="login" novalidate>
    <p class="sec-num">aayena studio</p><h1 class="display h-md">admin</h1>
    <div class="field"><label for="pw">password</label><input id="pw" name="password" type="password" autocomplete="current-password" required></div>
    ${msg ? `<p class="ferr">${esc(msg)}</p>` : ''}
    <button class="btn btn-block" type="submit">log in</button>
  </form>`;
  $('#login').addEventListener('submit', async e => {
    e.preventDefault();
    try { key = (await api('/api/admin/login', {method: 'POST', noAuth: true, body: JSON.stringify({password: $('#pw').value})})).token; store.set('aayena-admin', key); shell(); }
    catch (x) { login(x.message); }
  });
  $('#pw').focus();
}
function logout(msg) { key = ''; store.del('aayena-admin'); login(msg); }
document.addEventListener('admin-logout', () => logout('please log in again'));

/* ---------- shell + routing ---------- */
function shell() {
  root.innerHTML = `<div class="adm-shell">
    <div class="adm-top"><div><p class="sec-num">aayena studio</p><h1 class="display h-md">admin</h1></div><div class="adm-top-r"><a class="ulink" href="/" target="_blank" rel="noopener">view site ↗</a><button class="ulink" id="logout">log out</button></div></div>
    <nav class="adm-tabs" id="tabs" role="tablist"></nav>
    <div id="pane"></div>
  </div>`;
  $('#logout').addEventListener('click', () => { location.hash = ''; logout(); });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) location.hash = b.dataset.tab; });
  route();
}
function route() {
  if (!key || !$('#pane')) return;
  const h = decodeURIComponent(location.hash.slice(1));
  let t = TABS.some(([k]) => k === h) ? h : h.startsWith('AYN-') ? 'custom' : h.startsWith('AY-') ? 'orders' : h.startsWith('C-') ? 'customers' : (h ? tab : 'overview');
  const same = t === tab && $('#pane').dataset.tab === t;
  tab = t;
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${l}<span id="badge-${k}"></span></button>`).join('');
  badges();
  if (same && t === 'orders' && h.startsWith('AY-')) return Orders.open(h);
  if (same && t === 'customers' && h.startsWith('C-')) return Customers.open(+h.slice(2));
  if (same && t === 'custom') return; // the custom module handles its own hash
  $('#pane').dataset.tab = t;
  ({overview: Overview, orders: Orders, custom: Custom, products: Products, comments: Comments, customers: Customers})[t].mount($('#pane'), h);
}
addEventListener('hashchange', route);
async function badges() {
  try {
    const s = await aapi('/api/admin/stats');
    const set = (k, n) => { const b = $('#badge-' + k); if (b) b.textContent = n ? ` ${n}` : ''; };
    set('orders', s.awaiting_payment + s.to_ship); set('custom', s.custom_todo); set('comments', s.comments_unreplied);
    return s;
  } catch (e) { return null; }
}

/* ---------- overview ---------- */
const Overview = {
  async mount(el) {
    el.innerHTML = '<p class="lede">loading…</p>';
    const s = await badges(); if (!s) { el.innerHTML = '<p class="lede">couldn’t load — the server may be waking up. <button class="ulink" onclick="location.reload()">retry</button></p>'; return; }
    const tile = (n, l, href, hot) => `<a class="adm-tile${hot && n ? ' hot' : ''}" href="${href}"><b>${n}</b><span>${l}</span></a>`;
    el.innerHTML = `<div class="adm-tiles">
      ${tile(s.to_ship, 'paid — make & ship', '#orders', true)}
      ${tile(s.awaiting_payment, 'awaiting payment', '#orders', true)}
      ${tile(s.in_transit, 'in transit', '#orders')}
      ${tile(s.custom_todo, 'custom requests to handle', '#custom', true)}
      ${tile(s.comments_unreplied, 'comments to reply', '#comments', true)}
      ${tile(fmt(s.revenue_month), 'paid this month', '#orders')}
      ${tile(s.paid_orders, 'paid orders, all time', '#orders')}
      ${tile(s.customers, 'customers signed up', '#customers')}
    </div>
    <div class="adm-howto co-card"><legend class="acc-lg">daily routine</legend><ol>
      <li><b>orders → to do:</b> send payment links to unpaid orders (or mark paid), make the paid ones, then “made &amp; packed”.</li>
      <li>add the courier + tracking number and tap <b>mark shipped</b> — the customer gets the tracking email.</li>
      <li><b>custom requests:</b> call, fill the checklist, send the design to approve.</li>
      <li><b>comments:</b> reply to questions — replies show under the comment on the product page.</li>
      <li><b>products:</b> keep sizes, prices and “on sale” up to date.</li>
    </ol></div>`;
  },
};

/* ---------- shop orders ---------- */
const Orders = (() => {
  let el, list = [], counts = {}, filter = 'todo', q = '', cur = null;
  const FILTERS = [['todo', 'to do'], ['unpaid', 'awaiting payment'], ['confirmed', 'to make'], ['packed', 'packed'], ['shipped', 'shipped'], ['delivered', 'delivered'], ['cancelled', 'cancelled'], ['all', 'all']];
  async function mount(pane, h) {
    el = pane; cur = null;
    el.innerHTML = `<div class="adm-bar"><div class="filters adm-filters" id="oF"></div><input class="adm-search" id="oQ" type="search" placeholder="search code, name, phone, email" value="${esc(q)}"></div>
      <div class="adm-grid"><div class="adm-list" id="oL"></div><div class="adm-detail" id="oD"><div class="adm-empty"><span class="ph-m"></span><p>pick an order</p></div></div></div>`;
    $('#oF').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; load(); } });
    let t; $('#oQ').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); load(); }, 250); });
    $('#oL').addEventListener('click', e => { const r = e.target.closest('[data-code]'); if (r) location.hash = r.dataset.code; });
    $('#oD').addEventListener('click', act); $('#oD').addEventListener('submit', act);
    await load();
    if (h && h.startsWith('AY-')) open(h);
  }
  async function load() {
    try {
      const r = await aapi(`/api/admin/shop/orders?status=${filter === 'all' ? '' : filter}&q=${encodeURIComponent(q)}`);
      list = r.orders; counts = r.counts; draw();
    } catch (e) { if (e.status !== 401) $('#oL').innerHTML = `<p class="adm-none">${esc(e.message)}</p>`; }
  }
  function draw() {
    $('#oF').innerHTML = FILTERS.map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${l}${counts[k] ? ` <span>${counts[k]}</span>` : ''}</button>`).join('');
    $('#oL').innerHTML = list.length ? list.map(o => `<button class="adm-row ${cur?.code === o.code ? 'on' : ''}" data-code="${esc(o.code)}">
      <span class="adm-row-top"><b>${esc(o.code)}</b><span class="pill s-shop-${o.status}${o.payment_status === 'pending' && o.status !== 'cancelled' ? ' s-unpaid' : ''}">${o.payment_status === 'pending' && o.status !== 'cancelled' ? 'unpaid' : LABEL[o.status]}</span></span>
      <span class="adm-row-name">${esc(o.address.name)} · ${esc(o.address.city)} · <b>${fmt(o.total)}</b></span>
      <small>${o.items.map(i => `${i.qty} × ${esc(i.name)}${i.line ? ` “${esc(i.line)}”` : ''}`).join(', ')} · ${date(o.created_at)}</small></button>`).join('') : '<p class="adm-none">nothing here ✦</p>';
  }
  async function open(code) {
    try { cur = await aapi(`/api/admin/shop/orders/${encodeURIComponent(code)}`); detail(); draw(); el.querySelector('.adm-grid')?.classList.add('open'); }
    catch (e) { if (e.status !== 401) toast(e.message, null, false); }
  }
  function detail() {
    const o = cur, a = o.address, unpaid = o.payment_status === 'pending' && o.status !== 'cancelled';
    const addrTxt = [a.name, a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`, '+91 ' + a.phone].filter(Boolean).join('\n');
    $('#oD').innerHTML = `<div class="adm-d">
      <div class="adm-d-head"><button class="ulink adm-back" type="button" data-back>← all orders</button>
        <h2>${esc(o.code)} <span class="pill s-shop-${o.status}${unpaid ? ' s-unpaid' : ''}">${unpaid ? 'unpaid' : LABEL[o.status]}</span></h2>
        <p class="fine">placed ${dateTime(o.created_at)}${o.paid_at ? ` · paid ${dateTime(o.paid_at)}` : ''}${o.razorpay_payment_id ? ` · ref ${esc(o.razorpay_payment_id)}` : ''}</p></div>

      ${unpaid ? `<div class="adm-box hot"><h3>payment</h3>
        ${o.razorpay ? '<p class="fine">the customer can pay from their account page. if they paid another way, mark it below.</p>' : '<p class="fine">create a payment link for <b>' + fmt(o.total) + '</b> in your Razorpay dashboard (or UPI), paste it here and we’ll email it to them.</p>'}
        <form class="adm-inline" data-form="link"><input name="url" placeholder="https://rzp.io/…" value="${esc(o.payment_link || '')}"><button class="btn btn-sm" type="submit">${o.payment_link ? 'update & re-send' : 'email payment link'}</button></form>
        <form class="adm-inline" data-form="paid"><input name="reference" placeholder="payment reference / UTR (optional)"><button class="btn btn-sm btn-order" type="submit">mark as paid ✓</button></form>
      </div>` : ''}

      <div class="adm-box"><h3>customer</h3>
        <p><b>${esc(o.user_name || a.name)}</b> · <a href="mailto:${esc(o.email)}">${esc(o.email)}</a> · <a href="tel:+91${esc(a.phone)}">+91 ${esc(a.phone)}</a></p>
        <p class="fine">${o.customer_orders} order${o.customer_orders > 1 ? 's' : ''} total · <a href="#C-${o.user_id}">see customer</a></p>
        <h3 style="margin-top:12px">ship to</h3><pre class="adm-addr">${esc(addrTxt)}</pre><button class="ulink" type="button" data-copy="${esc(addrTxt)}">copy address</button>
        ${o.is_gift ? `<p class="adm-gift">🎁 gift — leave the price out${o.gift_note ? `. card: “${esc(o.gift_note)}”` : ''}</p>` : ''}
        ${o.notes ? `<p class="adm-note">note: ${esc(o.notes)}</p>` : ''}
      </div>

      <div class="adm-box"><h3>items</h3>
        <ul class="co-items">${o.items.map(i => { const src = A.designImg(i.line) || img(i.id); return `<li>${src ? `<img src="${esc(src)}" alt="">` : '<span class="co-noimg"></span>'}<div><b>${esc(i.name)}</b><small>qty ${i.qty} · ${fmt(i.price)} each</small>${i.line ? `<small class="adm-line">line to cut: <b>“${esc(i.line)}”</b> · ${esc(i.styleName || i.style)}</small>` : ''}</div><span>${fmt(i.price * i.qty)}</span></li>`; }).join('')}</ul>
        <div class="co-lines"><div><span>subtotal</span><span>${fmt(o.subtotal)}</span></div><div><span>delivery</span><span>${o.shipping ? fmt(o.shipping) : 'free'}</span></div><div class="t"><span>total</span><span>${fmt(o.total)}</span></div></div>
      </div>

      ${['confirmed', 'packed', 'shipped', 'delivered'].includes(o.status) ? `<form class="adm-box" data-form="ship"><h3>shipping</h3>
        <div class="co-grid"><div class="field"><label>courier</label><input name="courier" value="${esc(o.courier || '')}" placeholder="Delhivery, Blue Dart…"></div>
        <div class="field"><label>tracking number</label><input name="tracking" value="${esc(o.tracking || '')}"></div>
        <div class="field co-full"><label>tracking link <em>optional</em></label><input name="tracking_url" value="${esc(o.tracking_url || '')}" placeholder="https://"></div></div>
        <button class="btn btn-sm btn-ghost" type="submit">save shipping details</button></form>` : ''}

      <div class="adm-actions">${(o.next || []).filter(s => s !== 'cancelled' && !(s === 'confirmed' && unpaid)).map(s => `<button class="btn btn-order" type="button" data-status="${s}">${NEXT_LABEL[s]}</button>`).join('')}
        ${o.payment_status === 'paid' ? '<button class="btn btn-ghost btn-sm" type="button" data-refund>mark refunded</button>' : ''}
        ${(o.next || []).includes('cancelled') ? '<button class="ulink adm-cancel" type="button" data-status="cancelled">cancel order</button>' : ''}</div>

      <form class="adm-box" data-form="note"><h3>private note</h3><textarea name="admin_note" rows="2" placeholder="only you can see this">${esc(o.admin_note || '')}</textarea><button class="btn btn-sm btn-ghost" type="submit">save note</button></form>

      <div class="adm-box"><h3>history</h3><ul class="adm-hist">${(o.history || []).slice().reverse().map(h => `<li><b>${esc(String(h.status).replace(/_/g, ' '))}</b> · ${dateTime(h.at)} · ${esc(h.by || '')}</li>`).join('')}</ul></div>
    </div>`;
  }
  async function act(e) {
    const o = cur; if (!o) return;
    const code = encodeURIComponent(o.code);
    if (e.type === 'submit') {
      e.preventDefault();
      const f = e.target, kind = f.dataset.form, b = f.querySelector('button'); b.disabled = true;
      try {
        if (kind === 'link') await aapi(`/api/admin/shop/orders/${code}/payment-link`, {method: 'POST', body: JSON.stringify({url: f.url.value.trim()})}), toast('payment link emailed ✓', null, false);
        if (kind === 'paid') await aapi(`/api/admin/shop/orders/${code}/payment`, {method: 'POST', body: JSON.stringify({action: 'paid', reference: f.reference.value.trim()})}), toast('marked paid — confirmation emailed ✓', null, false);
        if (kind === 'ship') await aapi(`/api/admin/shop/orders/${code}`, {method: 'PATCH', body: JSON.stringify({courier: f.courier.value, tracking: f.tracking.value, tracking_url: f.tracking_url.value})}), toast('shipping saved ✓', null, false);
        if (kind === 'note') await aapi(`/api/admin/shop/orders/${code}`, {method: 'PATCH', body: JSON.stringify({admin_note: f.admin_note.value})}), toast('note saved ✓', null, false);
        await open(o.code); load(); badges();
      } catch (x) { b.disabled = false; toast(x.message, null, false); }
      return;
    }
    if (e.target.closest('[data-back]')) { location.hash = 'orders'; el.querySelector('.adm-grid')?.classList.remove('open'); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { navigator.clipboard?.writeText(cp.dataset.copy).then(() => toast('address copied', null, false)).catch(() => {}); return; }
    const rf = e.target.closest('[data-refund]');
    if (rf) { if (!twice(rf, 'tap again — only after you refunded in Razorpay')) return; try { await aapi(`/api/admin/shop/orders/${code}/payment`, {method: 'POST', body: JSON.stringify({action: 'refunded'})}); await open(o.code); load(); } catch (x) { toast(x.message, null, false); } return; }
    const st = e.target.closest('[data-status]');
    if (st) {
      const s = st.dataset.status;
      if (s === 'cancelled' && !twice(st, 'tap again to cancel & email the customer')) return;
      if (s === 'shipped') { const f = $('[data-form="ship"]'); if (f && (f.courier.value !== (o.courier || '') || f.tracking.value !== (o.tracking || '') || f.tracking_url.value !== (o.tracking_url || ''))) await aapi(`/api/admin/shop/orders/${code}`, {method: 'PATCH', body: JSON.stringify({courier: f.courier.value, tracking: f.tracking.value, tracking_url: f.tracking_url.value})}).catch(x => toast(x.message, null, false)); }
      st.disabled = true;
      try { await aapi(`/api/admin/shop/orders/${code}/status`, {method: 'POST', body: JSON.stringify({status: s})}); toast(`${o.code}: ${LABEL[s]} ✓`, null, false); await open(o.code); load(); badges(); }
      catch (x) { st.disabled = false; toast(x.message, null, false); }
    }
  }
  return {mount, open};
})();

/* ---------- custom requests (existing call → design approval flow) ---------- */
const Custom = {mount(el) { el.innerHTML = '<section class="adm" id="customAdm" style="padding:0"></section>'; window.AayenaCustomAdmin($('#customAdm'), key); }};


/* ---------- products: details, price, availability ---------- */
const Products = (() => {
  const F = [
    ['size', 'size', 'e.g. 18 × 18 in (46 × 46 cm) — outer size, frame included'],
    ['hanging', 'how it hangs', 'e.g. comes with a hook at the back, ready to hang'],
    ['weight', 'weight', 'e.g. about 1.2 kg'],
    ['mirror', 'mirror', 'e.g. round glass mirror, 8 in across'],
    ['material', 'material', 'what it’s made of'],
    ['finish', 'finish / look', 'e.g. soft, textured florals'],
    ['care', 'care', 'how to clean it', true],
  ];
  let el;
  async function mount(pane) {
    el = pane;
    el.innerHTML = '<p class="lede">loading products…</p>';
    let list;
    try { ({products: list} = await aapi('/api/admin/products')); }
    catch (e) { if (e.status !== 401) el.innerHTML = `<p class="adm-none">${esc(e.message)}</p>`; return; }
    el.innerHTML = `<div class="adm-sub"><p class="lede">edit a mirror’s details and price, then save. the website updates within a minute.</p></div>
      <div class="adm-prods">${list.map(card).join('')}</div>`;
    el.addEventListener('submit', save);
    el.addEventListener('input', e => { const f = e.target.closest('form'); if (f) f.querySelector('[type=submit]').textContent = 'save changes'; });
  }
  const card = p => {
    const missing = ['size', 'hanging', 'weight'].filter(k => !p.specs[k]);
    return `<form class="adm-box adm-prod" data-id="${esc(p.id)}" novalidate>
      <div class="adm-prod-head">${p.image ? `<img src="${esc(p.image)}" alt="">` : '<span class="co-noimg"></span>'}
        <div><h3>${esc(p.name)} <small>${esc(p.line || '')}</small></h3>
          <p class="fine">${missing.length ? `<span class="adm-miss">still needed: ${missing.join(', ')}</span>` : '✓ all key details filled'}${p.updated_at ? ` · last saved ${new Date(p.updated_at).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})}` : ''}</p>
          <a class="ulink" href="${A.pHref(p.id)}" target="_blank" rel="noopener">view on website ↗</a></div></div>
      <div class="co-grid">
        <div class="field"><label>price (₹)</label><input name="price" inputmode="numeric" value="${p.price ?? ''}" placeholder="empty = launching soon"></div>
        <div class="field"><label>badge <em>optional</em></label><input name="badge" maxlength="30" value="${esc(p.badge)}" placeholder="e.g. Most gifted"></div>
        <label class="co-check co-full"><input type="checkbox" name="available" ${p.available && p.price != null ? 'checked' : ''}><span>on sale — show the buy button</span></label>
        ${F.map(([k, l, ph, big]) => `<div class="field ${big || k === 'material' ? 'co-full' : ''}"><label>${l}</label>${big
          ? `<textarea name="${k}" rows="2" maxlength="500" placeholder="${esc(ph)}">${esc(p.specs[k] || '')}</textarea>`
          : `<input name="${k}" maxlength="240" value="${esc(p.specs[k] || '')}" placeholder="${esc(ph)}">`}</div>`).join('')}
      </div>
      <button class="btn btn-sm" type="submit">saved ✓</button>
    </form>`;
  };
  async function save(e) {
    e.preventDefault();
    const f = e.target.closest('form'), b = f.querySelector('[type=submit]');
    $$('.ferr', f).forEach(x => x.remove()); $$('.field.err', f).forEach(x => x.classList.remove('err'));
    const specs = Object.fromEntries(F.map(([k]) => [k, f[k].value.trim()]));
    b.disabled = true; b.textContent = 'saving…';
    try {
      await aapi(`/api/admin/products/${encodeURIComponent(f.dataset.id)}`, {method: 'PUT', body: JSON.stringify({price: f.price.value.trim(), available: f.available.checked, badge: f.badge.value.trim(), specs})});
      toast('saved — live on the website ✓', null, false);
      mount(el);
    } catch (x) {
      b.disabled = false; b.textContent = 'save changes';
      for (const [k, m] of Object.entries(x.fields || {})) { const fl = f[k]?.closest('.field'); if (fl) { fl.classList.add('err'); fl.insertAdjacentHTML('beforeend', `<small class="ferr">${esc(m)}</small>`); } }
      toast(x.message, null, false);
    }
  }
  return {mount};
})();

/* ---------- comments ---------- */
const Comments = (() => {
  let el, filter = 'unreplied';
  async function mount(pane) {
    el = pane;
    el.innerHTML = `<div class="adm-bar"><div class="filters adm-filters" id="cF"></div></div><div class="adm-cms" id="cL"></div>`;
    $('#cF').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; load(); } });
    $('#cL').addEventListener('click', act); $('#cL').addEventListener('submit', act);
    load();
  }
  async function load() {
    $('#cF').innerHTML = [['unreplied', 'needs a reply'], ['all', 'all'], ['hidden', 'hidden']].map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${l}</button>`).join('');
    try {
      const {comments} = await aapi(`/api/admin/comments?filter=${filter}`);
      $('#cL').innerHTML = comments.length ? comments.map(c => `<article class="adm-cm${c.hidden ? ' hidden' : ''}" data-id="${c.id}">
        <div class="adm-cm-top"><a href="${A.pHref(c.product_id)}#comments" target="_blank" rel="noopener"><b>${esc(c.product_name)}</b></a> · ${esc(c.name || '')} <span class="fine">${esc(c.email)}</span> · <span class="fine">${dateTime(c.created_at)}</span>${c.rating ? ` · ${'★'.repeat(c.rating)}` : ''}${c.hidden ? ' · <span class="pill">hidden</span>' : ''}</div>
        <p>${esc(c.body)}</p>
        <form class="adm-inline" data-reply><input name="reply" placeholder="reply as aayena…" value="${esc(c.reply || '')}"><button class="btn btn-sm" type="submit">${c.reply ? 'update reply' : 'reply'}</button></form>
        <div class="acc-row"><button class="ulink" type="button" data-hide>${c.hidden ? 'show on site' : 'hide from site'}</button><button class="ulink adm-cancel" type="button" data-del>delete</button></div>
      </article>`).join('') : '<p class="adm-none">all caught up ✦</p>';
    } catch (e) { if (e.status !== 401) $('#cL').innerHTML = `<p class="adm-none">${esc(e.message)}</p>`; }
  }
  async function act(e) {
    const card = e.target.closest('[data-id]'); if (!card) return;
    const id = card.dataset.id;
    try {
      if (e.type === 'submit') { e.preventDefault(); await aapi(`/api/admin/comments/${id}`, {method: 'PATCH', body: JSON.stringify({reply: e.target.reply.value.trim()})}); toast('reply posted ✓', null, false); }
      else if (e.target.closest('[data-hide]')) await aapi(`/api/admin/comments/${id}`, {method: 'PATCH', body: JSON.stringify({hidden: !card.classList.contains('hidden')})});
      else if (e.target.closest('[data-del]')) { if (!twice(e.target.closest('[data-del]'), 'tap again to delete')) return; await aapi(`/api/admin/comments/${id}`, {method: 'DELETE'}); }
      else return;
      load(); badges();
    } catch (x) { toast(x.message, null, false); }
  }
  return {mount};
})();

/* ---------- customers ---------- */
const Customers = (() => {
  let el, q = '';
  async function mount(pane, h) {
    el = pane;
    el.innerHTML = `<div class="adm-bar"><input class="adm-search" id="uQ" type="search" placeholder="search name, email, phone" value="${esc(q)}"></div>
      <div class="adm-grid"><div class="adm-list" id="uL"></div><div class="adm-detail" id="uD"><div class="adm-empty"><span class="ph-m"></span><p>pick a customer</p></div></div></div>`;
    let t; $('#uQ').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); load(); }, 250); });
    $('#uL').addEventListener('click', e => { const r = e.target.closest('[data-uid]'); if (r) location.hash = 'C-' + r.dataset.uid; });
    $('#uD').addEventListener('click', act);
    await load();
    if (h && h.startsWith('C-')) open(+h.slice(2));
  }
  async function load() {
    try {
      const {customers} = await aapi(`/api/admin/customers?q=${encodeURIComponent(q)}`);
      $('#uL').innerHTML = customers.length ? customers.map(u => `<button class="adm-row" data-uid="${u.id}">
        <span class="adm-row-top"><b>${esc(u.name || u.email)}</b>${u.blocked ? '<span class="pill">blocked</span>' : `<span class="pill">${u.orders} order${u.orders === 1 ? '' : 's'}</span>`}</span>
        <span class="adm-row-name">${esc(u.email)}${u.phone ? ' · ' + esc(u.phone) : ''}</span>
        <small>spent ${fmt(u.spent)} · joined ${date(u.created_at)}${u.last_order ? ' · last order ' + date(u.last_order) : ''}</small></button>`).join('') : '<p class="adm-none">no customers yet</p>';
    } catch (e) { if (e.status !== 401) $('#uL').innerHTML = `<p class="adm-none">${esc(e.message)}</p>`; }
  }
  let cur = null;
  async function open(id) {
    try {
      const r = cur = await aapi(`/api/admin/customers/${id}`), u = r.user;
      $('#uD').innerHTML = `<div class="adm-d">
        <div class="adm-d-head"><button class="ulink adm-back" type="button" data-back>← all customers</button><h2>${esc(u.name || u.email)}</h2>
          <p class="fine"><a href="mailto:${esc(u.email)}">${esc(u.email)}</a>${u.phone ? ` · <a href="tel:+91${esc(u.phone)}">${esc(u.phone)}</a>` : ''} · joined ${date(u.created_at)} · last seen ${date(u.last_login)}</p></div>
        <div class="adm-box"><h3>orders</h3>${r.orders.length ? `<ul class="adm-hist">${r.orders.map(o => `<li><a href="#${esc(o.code)}"><b>${esc(o.code)}</b></a> · ${fmt(o.total)} · ${LABEL[o.status]}${o.payment_status !== 'paid' ? ' · ' + o.payment_status : ''} · ${date(o.created_at)}</li>`).join('')}</ul>` : '<p class="fine">no orders yet</p>'}</div>
        <div class="adm-box"><h3>addresses</h3>${r.addresses.map(a => `<p>${esc(a.name)} · ${esc([a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', '))} · ${esc(a.phone)}</p>`).join('') || '<p class="fine">none saved</p>'}</div>
        <div class="adm-box"><h3>comments</h3>${r.comments.map(c => `<p><b>${esc(c.product_name)}</b>: ${esc(c.body)}</p>`).join('') || '<p class="fine">none</p>'}</div>
        <div class="adm-actions"><button class="btn btn-ghost btn-sm" type="button" data-block>${u.blocked ? 'unblock customer' : 'block customer'}</button></div>
      </div>`;
      el.querySelector('.adm-grid')?.classList.add('open');
    } catch (e) { if (e.status !== 401) toast(e.message, null, false); }
  }
  async function act(e) {
    if (e.target.closest('[data-back]')) { location.hash = 'customers'; el.querySelector('.adm-grid')?.classList.remove('open'); return; }
    const b = e.target.closest('[data-block]'); if (!b || !cur) return;
    if (!cur.user.blocked && !twice(b, 'tap again — they won’t be able to sign in')) return;
    try { await aapi(`/api/admin/customers/${cur.user.id}`, {method: 'PATCH', body: JSON.stringify({blocked: !cur.user.blocked})}); open(cur.user.id); load(); } catch (x) { toast(x.message, null, false); }
  }
  return {mount, open};
})();

key ? shell() : login();
})();
