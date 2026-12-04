/* aayena shop: checkout (sign in → address → pay) and the account page (orders, tracking, addresses). */
(() => {
const A = window.Aayena;
const {D, $, $$, esc, fmt, byId, api, toast, auth, buyable} = A;
const page = document.body.dataset.page;
const S = D.shop || {};
const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const LABEL = {placed: 'awaiting payment', confirmed: 'confirmed', packed: 'packed', shipped: 'shipped', delivered: 'delivered', cancelled: 'cancelled'};
const date = d => new Date(d).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'});
const dateTime = d => new Date(d).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'});
const shipFor = sub => !S.shippingFee ? 0 : (S.freeShippingAbove && sub >= S.freeShippingAbove ? 0 : S.shippingFee);
const img = id => byId[id]?.images?.[0];
const thumb = (src, alt = '') => src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : '<span class="co-noimg"></span>';

function fieldErrors(form, fields = {}) {
  $$('.field', form).forEach(f => { f.classList.remove('err'); f.querySelector('.ferr')?.remove(); });
  let first = null;
  for (const [k, msg] of Object.entries(fields)) {
    const el = form.querySelector(`[name="${k}"]`); const f = el?.closest('.field'); if (!f) continue;
    f.classList.add('err'); const m = document.createElement('small'); m.className = 'ferr'; m.textContent = msg; f.append(m);
    first = first || el;
  }
  first?.focus({preventScroll: true}); first?.scrollIntoView({behavior: 'smooth', block: 'center'});
  return !first;
}
function liveClean(form) {
  form.addEventListener('input', e => {
    const fl = e.target.closest('.field'); if (fl?.classList.contains('err')) { fl.classList.remove('err'); fl.querySelector('.ferr')?.remove(); }
    if (['phone', 'pincode'].includes(e.target.name)) e.target.value = e.target.value.replace(/\D/g, '');
  });
}
const addrFields = (a = {}, me = {}) => `
  <div class="co-grid">
    <div class="field"><label for="aName">receiver’s name</label><input id="aName" name="name" autocomplete="name" value="${esc(a.name || me.name || '')}" required></div>
    <div class="field"><label for="aPhone">mobile number</label><div class="pre"><span>+91</span><input id="aPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" value="${esc((a.phone || me.phone || '').replace(/^\+?91/, ''))}" required></div><small>for the courier</small></div>
    <div class="field co-full"><label for="aL1">house no., building, street</label><input id="aL1" name="line1" autocomplete="address-line1" value="${esc(a.line1 || '')}" required></div>
    <div class="field co-full"><label for="aL2">area, landmark <em>optional</em></label><input id="aL2" name="line2" autocomplete="address-line2" value="${esc(a.line2 || '')}"></div>
    <div class="field"><label for="aPin">PIN code</label><input id="aPin" name="pincode" inputmode="numeric" autocomplete="postal-code" maxlength="6" value="${esc(a.pincode || '')}" required></div>
    <div class="field"><label for="aCity">city</label><input id="aCity" name="city" autocomplete="address-level2" value="${esc(a.city || '')}" required></div>
    <div class="field co-full"><label for="aState">state</label><select id="aState" name="state" autocomplete="address-level1" required><option value="">pick your state</option>${STATES.map(s => `<option ${s === a.state ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
  </div>`;
function readAddr(f) {
  const g = n => (f.querySelector(`[name="${n}"]`)?.value || '').trim();
  const a = {name: g('name'), phone: g('phone'), line1: g('line1'), line2: g('line2'), city: g('city'), state: g('state'), pincode: g('pincode')};
  const e = {};
  if (a.name.length < 2) e.name = 'add the receiver’s name';
  if (!/^[6-9]\d{9}$/.test(a.phone)) e.phone = 'add a valid 10-digit mobile number';
  if (a.line1.length < 6) e.line1 = 'add house no., building and street';
  if (!/^[1-9]\d{5}$/.test(a.pincode)) e.pincode = 'add a 6-digit PIN code';
  if (a.city.length < 2) e.city = 'add your city';
  if (!a.state) e.state = 'pick your state';
  return {a, e};
}
const addrText = a => [a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).map(esc).join(', ');

/* ---------- Razorpay ---------- */
let rzpP = null;
const loadRzp = () => rzpP || (rzpP = new Promise((ok, no) => {
  if (window.Razorpay) return ok();
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = ok; s.onerror = () => { rzpP = null; no(new Error('the payment window couldn’t load — check your connection and try again')); };
  document.head.append(s);
}));
async function pay(code, rp) {
  await loadRzp();
  return new Promise(resolve => {
    const r = new window.Razorpay({
      ...rp, theme: {color: '#4A1714'}, image: new URL('img/swan.png', location.href).href,
      handler: async resp => {
        try { await api(`/api/me/orders/${encodeURIComponent(code)}/verify`, {method: 'POST', body: JSON.stringify(resp)}); resolve('paid'); }
        catch (e) { toast(e.message, null, false); resolve('check'); }
      },
      modal: {ondismiss: () => resolve('closed'), confirm_close: true},
    });
    r.on('payment.failed', () => {});
    r.open();
  });
}
let cfgP = null;
const config = () => cfgP || (cfgP = api('/api/auth/config', {noAuth: true}).catch(() => ({razorpay: false})));

/* ======================================================================
   CHECKOUT
   ====================================================================== */
function checkout() {
  const root = $('#co');
  let me = null, addresses = [], chosen = null, cfg = {};

  const items = () => A.bagApi.get().filter(b => buyable(byId[b.id])).map(b => ({...b, price: byId[b.id].price}));
  const summary = () => {
    const list = items(), sub = list.reduce((s, b) => s + b.price * b.qty, 0), ship = shipFor(sub);
    const skipped = A.bagApi.get().length - list.length;
    return `<aside class="co-sum">
      <div class="co-sum-card">
        <div class="co-sum-head"><h2>your order</h2><button type="button" class="ulink" data-edit-bag>edit bag</button></div>
        <ul class="co-items">${list.map(b => `<li>${thumb(b.img)}<div><b>${esc(b.name)}</b><small>qty ${b.qty}${b.note ? ' · ' + esc(b.note) : ''}</small></div><span>${fmt(b.price * b.qty)}</span></li>`).join('')}</ul>
        ${skipped ? `<p class="fine">${skipped} launching-soon item${skipped > 1 ? 's' : ''} left out.</p>` : ''}
        <div class="co-lines"><div><span>subtotal</span><span>${fmt(sub)}</span></div><div><span>delivery</span><span>${ship ? fmt(ship) : 'free'}</span></div></div>
        <div class="co-total"><span>total</span><b>${fmt(sub + ship)}</b></div>
      </div>
      <div class="co-next">
        <h3>after you pay</h3>
        <ol>
          <li><b>order confirmed</b> by email</li>
          <li><b>we make it</b> by hand — ${esc((S.dispatch || '').replace(/^handmade to order · /, '') || 'ships in a few days')}</li>
          <li><b>tracking link</b> the day it ships</li>
          <li><b>follow it</b> any time in <a href="account.html">your orders</a></li>
        </ol>
      </div>
    </aside>`;
  };

  async function render() {
    const list = items();
    if (!list.length) {
      root.innerHTML = `<div class="co-empty"><span class="ph-m"></span><h2>your bag is empty</h2><p class="lede">pick a mirror first — then come back here to check out.</p><a class="btn" href="shop.html">shop the mirrors <span class="arr">→</span></a></div>`;
      return;
    }
    const user = auth.user();
    if (!user) {
      root.innerHTML = `<div class="co-form"><div class="co-card co-signin">
          <legend><span>1</span>sign in</legend>
          <p class="co-hint">sign in with google so you can track your order and find it again any time. takes two taps.</p>
          <button class="btn btn-block btn-order" type="button" data-signin>continue with google <span class="arr">→</span></button>
        </div></div>${summary()}`;
      return;
    }
    root.innerHTML = `<div class="co-form"><div class="co-card"><p class="co-hint">loading your details…</p></div></div>${summary()}`;
    try {
      [{user: me, addresses}, cfg] = await Promise.all([api('/api/me'), config()]);
    } catch (e) {
      if (e.status === 401) return render();
      root.innerHTML = `<div class="co-form"><div class="co-banner">${esc(e.message)}</div><button class="btn" type="button" data-retry>try again</button></div>${summary()}`;
      return;
    }
    chosen = chosen && addresses.some(a => a.id === chosen) ? chosen : (addresses.find(a => a.is_default) || addresses[0])?.id || 'new';
    const sub = list.reduce((s, b) => s + b.price * b.qty, 0), total = sub + shipFor(sub);
    root.innerHTML = `
    <form class="co-form" id="coForm" novalidate>
      <div class="co-banner" id="coErr" hidden></div>
      <div class="co-who">${me.picture ? `<img src="${esc(me.picture)}" alt="" referrerpolicy="no-referrer">` : ''}<span>signed in as <b>${esc(me.email)}</b></span><button type="button" class="ulink" data-signout>not you?</button></div>
      <fieldset class="co-card">
        <legend><span>1</span>delivering to</legend>
        ${addresses.length ? `<div class="addr-opts" role="radiogroup" aria-label="Delivery address">
          ${addresses.map(a => `<label class="addr-opt"><input type="radio" name="addr" value="${a.id}" ${chosen === a.id ? 'checked' : ''}><span><b>${esc(a.name)}</b> · +91 ${esc(a.phone)}<small>${addrText(a)}</small></span></label>`).join('')}
          <label class="addr-opt add"><input type="radio" name="addr" value="new" ${chosen === 'new' ? 'checked' : ''}><span><b>+ a new address</b></span></label>
        </div>` : ''}
        <div id="newAddr" ${chosen === 'new' ? '' : 'hidden'}>${addrFields({}, me)}</div>
      </fieldset>
      <fieldset class="co-card">
        <legend><span>2</span>a few extras <em>optional</em></legend>
        <label class="co-check"><input type="checkbox" name="is_gift" id="isGift"><span>this is a gift 🎁 — leave the price out of the parcel</span></label>
        <div class="field" id="giftNote" hidden><label for="cGift">gift note</label><textarea id="cGift" name="gift_note" rows="2" maxlength="200" placeholder="we’ll handwrite it on a card"></textarea></div>
        <div class="field"><label for="cNotes">note for us</label><textarea id="cNotes" name="notes" rows="2" maxlength="500" placeholder="delivery instructions, anything we should know"></textarea></div>
      </fieldset>
      <button class="btn btn-block btn-order co-submit" type="submit" id="coSubmit">${cfg.razorpay ? `pay ${fmt(total)} securely` : `place order · ${fmt(total)}`} <span class="arr">→</span></button>
      <p class="fine co-fine">${cfg.razorpay ? 'UPI, cards, netbanking & wallets via Razorpay. ' : 'we’ll email you a secure payment link right after you order. '}by ordering you agree to our <a href="policies.html#terms">terms</a> and <a href="policies.html#returns">returns policy</a>.</p>
    </form>${summary()}`;
    const f = $('#coForm'); liveClean(f);
    f.addEventListener('change', e => {
      if (e.target.name === 'addr') { chosen = e.target.value === 'new' ? 'new' : +e.target.value; $('#newAddr').hidden = chosen !== 'new'; if (chosen === 'new') $('#aName')?.focus(); }
      if (e.target.id === 'isGift') $('#giftNote').hidden = !e.target.checked;
    });
    f.addEventListener('submit', submit);
  }

  async function submit(e) {
    e.preventDefault();
    const f = e.target, btn = $('#coSubmit'), banner = $('#coErr'), label = btn.innerHTML;
    banner.hidden = true;
    let address_id = chosen;
    if (chosen === 'new') {
      const {a, e: errs} = readAddr($('#newAddr'));
      if (!fieldErrors(f, errs)) return;
      btn.disabled = true; btn.innerHTML = 'saving your address…';
      try { address_id = (await api('/api/me/addresses', {method: 'POST', body: JSON.stringify(a)})).id; chosen = address_id; }
      catch (x) { btn.disabled = false; btn.innerHTML = label; fieldErrors(f, x.fields); banner.textContent = x.message; banner.hidden = false; return; }
    }
    btn.disabled = true; btn.innerHTML = 'placing your order…';
    try {
      const res = await api('/api/shop/orders', {method: 'POST', body: JSON.stringify({
        items: items().map(b => ({id: b.id, qty: b.qty, line: b.line, style: b.style})), address_id,
        is_gift: f.is_gift.checked, gift_note: f.gift_note.value.trim(), notes: f.notes.value.trim(),
      })});
      A.bagApi.clear();
      const code = res.order.code;
      if (res.razorpay) {
        btn.innerHTML = 'opening secure payment…';
        const out = await pay(code, res.razorpay).catch(err => { toast(err.message, null, false); return 'closed'; });
        location.href = `account.html?o=${encodeURIComponent(code)}&${out === 'paid' ? 'paid' : 'new'}=1`;
      } else location.href = `account.html?o=${encodeURIComponent(code)}&new=1`;
    } catch (x) {
      btn.disabled = false; btn.innerHTML = label;
      if (x.fields && Object.keys(x.fields).length) fieldErrors(f, x.fields);
      banner.textContent = x.message; banner.hidden = false; banner.scrollIntoView({behavior: 'smooth', block: 'center'});
      if (x.status === 401) render();
    }
  }

  root.addEventListener('click', async e => {
    if (e.target.closest('[data-signin]')) { const u = await auth.signIn('to check out and track your order.'); if (u) render(); }
    if (e.target.closest('[data-signout]')) { auth.signOut(); render(); }
    if (e.target.closest('[data-retry]')) render();
    if (e.target.closest('[data-edit-bag]')) $('#bagBtn').click();
  });
  addEventListener('storage', e => { if (e.key === 'aayena-bag') render(); });
  document.addEventListener('click', e => { if (e.target.closest('#drawer [data-q], #drawer [data-rm]')) setTimeout(render, 0); });
  render();
}

/* ======================================================================
   ACCOUNT
   ====================================================================== */
const STEPS = [['placed', 'order placed'], ['confirmed', 'payment received'], ['packed', 'made & packed'], ['shipped', 'shipped'], ['delivered', 'delivered']];
function account() {
  const root = $('#acc'), qs = new URLSearchParams(location.search);
  let focus = qs.get('o'), data = null, me = null, addresses = [], cfg = {};

  async function render() {
    const user = auth.user();
    if (!user) {
      $('#accTitle').innerHTML = 'your <span class="it maroon">account.</span>';
      root.innerHTML = `<div class="acc-signin co-card"><h2>sign in to see your orders</h2><p class="co-hint">track deliveries, pay for an order, and manage your addresses.</p><button class="btn btn-order" type="button" data-signin>continue with google <span class="arr">→</span></button></div>`;
      return;
    }
    root.innerHTML = '<p class="lede">loading your orders…</p>';
    try { [data, {user: me, addresses}, cfg] = await Promise.all([api('/api/me/orders'), api('/api/me'), config()]); }
    catch (e) { if (e.status === 401) return render(); root.innerHTML = `<div class="co-banner">${esc(e.message)}</div><button class="btn" type="button" data-retry style="margin-top:14px">try again</button>`; return; }
    const first = String(me.name || '').split(' ')[0].toLowerCase();
    $('#accTitle').innerHTML = `hi${first ? ' ' + esc(first) : ''}<span class="it maroon">.</span>`;
    const o = focus && data.orders.find(x => x.code === focus);
    root.innerHTML = `
      ${o ? banner(o) : ''}
      <div class="acc-grid">
        <div class="acc-main">
          ${o ? `<div id="focus">${orderCard(o, true)}</div>` : ''}
          ${(() => { const rest = data.orders.filter(x => x.code !== focus); if (o && !rest.length) return ''; return `<h2 class="acc-h">${o ? 'other orders' : 'your orders'}</h2>` + (rest.map(x => orderCard(x)).join('') || `<div class="co-card acc-none"><p>no orders yet.</p><a class="btn btn-sm" href="shop.html">shop the mirrors</a></div>`); })()}
          ${data.custom.length ? `<h2 class="acc-h">custom requests</h2>${data.custom.map(c => `<a class="ord-mini" href="${esc(c.link)}"><b>${esc(c.code)}</b><span>${esc(c.items.map(i => i.name).join(', '))}</span><small>${date(c.created_at)} · ${esc(c.status.replace(/_/g, ' '))}</small><span class="arr">→</span></a>`).join('')}` : ''}
        </div>
        <aside class="acc-side">
          <div class="co-card">
            <legend class="acc-lg">profile</legend>
            <div class="acc-me">${me.picture ? `<img src="${esc(me.picture)}" alt="" referrerpolicy="no-referrer">` : ''}<div><b>${esc(me.name || '')}</b><small>${esc(me.email)}</small></div></div>
            <form id="profile" class="acc-prof" novalidate>
              <div class="field"><label for="pName">name</label><input id="pName" name="name" value="${esc(me.name || '')}" autocomplete="name"></div>
              <div class="field"><label for="pPhone">mobile</label><div class="pre"><span>+91</span><input id="pPhone" name="phone" inputmode="numeric" maxlength="10" value="${esc((me.phone || '').replace(/^\+?91/, ''))}" autocomplete="tel-national"></div></div>
              <div class="acc-row"><button class="btn btn-sm" type="submit">save</button><button class="ulink" type="button" data-signout>sign out</button></div>
            </form>
          </div>
          <div class="co-card">
            <legend class="acc-lg">addresses</legend>
            <div class="addr-list">${addresses.map(a => `<div class="addr-item" data-id="${a.id}"><b>${esc(a.name)}${a.is_default ? ' <span class="pill">default</span>' : ''}</b><small>${addrText(a)} · +91 ${esc(a.phone)}</small>
              <div class="acc-row">${a.is_default ? '' : '<button class="ulink" type="button" data-default>make default</button>'}<button class="ulink" type="button" data-del-addr>remove</button></div></div>`).join('') || '<p class="fine">no saved addresses yet — they’re saved when you check out.</p>'}</div>
            <details class="addr-add"><summary class="ulink">+ add an address</summary><form id="addAddr" novalidate>${addrFields({}, me)}<button class="btn btn-sm" type="submit">save address</button></form></details>
          </div>
          <div class="co-card acc-help"><legend class="acc-lg">need help?</legend><p class="co-hint">reply to any order email, or <a href="https://ig.me/m/${esc(D.instagram)}" target="_blank" rel="noopener">DM us on instagram</a> with your order number.</p></div>
        </aside>
      </div>`;
    liveClean($('#profile')); liveClean($('#addAddr'));
    if (o) $('#focus').scrollIntoView({block: 'start'});
  }

  function banner(o) {
    if (qs.get('paid') || (qs.get('new') && o.payment_status === 'paid')) return `<div class="ord-hero ok"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div><h2>payment received — it’s confirmed!</h2><p>order <b>${esc(o.code)}</b> is in our making queue. we’ve emailed your receipt.</p></div></div>`;
    if (qs.get('new') && o.payment_status === 'pending' && o.status !== 'cancelled') return `<div class="ord-hero"><div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div><h2>order ${esc(o.code)} is saved</h2><p>${cfg.razorpay ? 'your payment didn’t finish — tap “pay now” below whenever you’re ready.' : 'we’ll email you a secure payment link shortly. your mirror goes on the making table as soon as it’s paid.'}</p></div></div>`;
    return '';
  }

  function orderCard(o, open = false) {
    const cancelled = o.status === 'cancelled';
    const at = Object.fromEntries((o.history || []).map(h => [h.status, h.at]));
    const reached = o.status === 'delivered' ? STEPS.length : STEPS.findIndex(([k]) => k === o.status);
    const timeline = cancelled ? `<p class="ord-cancel">cancelled${at.cancelled ? ' · ' + dateTime(at.cancelled) : ''}${o.payment_status === 'refunded' ? ' · refunded' : ''}</p>` :
      `<ol class="tl tl-shop">${STEPS.map(([k, t], i) => `<li class="${i < reached ? 'done' : i === reached ? 'now' : ''}"><i></i><b>${t}</b>${at[k] ? `<small>${dateTime(at[k])}</small>` : ''}</li>`).join('')}</ol>`;
    const canPay = o.payment_status === 'pending' && !cancelled;
    const ship = o.shipping_info;
    return `<details class="ord-card shop-ord" data-code="${esc(o.code)}" ${open ? 'open' : ''}>
      <summary>
        <span class="so-imgs">${o.items.slice(0, 3).map(i => thumb(i.image || img(i.id), i.name)).join('')}</span>
        <span class="so-main"><b>${esc(o.code)}</b><small>${date(o.created_at)} · ${o.items.reduce((s, i) => s + i.qty, 0)} item${o.items.reduce((s, i) => s + i.qty, 0) > 1 ? 's' : ''} · ${fmt(o.total)}</small></span>
        <span class="pill s-shop-${o.status}${canPay ? ' s-unpaid' : ''}">${canPay ? 'payment pending' : LABEL[o.status]}</span>
      </summary>
      <div class="so-body">
        ${canPay ? `<div class="so-pay"><p>${o.payment_link || cfg.razorpay ? 'complete your payment to confirm this order.' : 'we’ll email you a secure payment link shortly.'}</p>
          ${cfg.razorpay ? `<button class="btn btn-order btn-sm" type="button" data-pay>pay ${fmt(o.total)} now</button>` : o.payment_link ? `<a class="btn btn-order btn-sm" href="${esc(o.payment_link)}" target="_blank" rel="noopener">pay ${fmt(o.total)} now</a>` : ''}</div>` : ''}
        ${ship ? `<div class="so-ship"><p><b>${esc(ship.courier || 'courier')}</b> · tracking <b>${esc(ship.tracking || '')}</b></p>${ship.tracking_url ? `<a class="btn btn-sm" href="${esc(ship.tracking_url)}" target="_blank" rel="noopener">track parcel</a>` : ''}</div>` : ''}
        ${timeline}
        <ul class="co-items">${o.items.map(i => `<li>${thumb(i.image || img(i.id), i.name)}<div><b><a href="product.html?id=${esc(i.id)}">${esc(i.name)}</a></b><small>qty ${i.qty}${i.line ? ` · “${esc(i.line)}” · ${esc(i.styleName || i.style)}` : ''}${i.size ? ' · ' + esc(i.size) : ''}</small></div><span>${fmt(i.price * i.qty)}</span></li>`).join('')}</ul>
        <div class="co-lines"><div><span>subtotal</span><span>${fmt(o.subtotal)}</span></div><div><span>delivery</span><span>${o.shipping ? fmt(o.shipping) : 'free'}</span></div><div class="t"><span>total</span><span>${fmt(o.total)}</span></div></div>
        <p class="so-addr"><b>delivering to</b> ${esc(o.address.name)}, ${addrText(o.address)}${o.is_gift ? ' · 🎁 gift' : ''}</p>
        ${o.status === 'delivered' ? `<a class="ulink" href="product.html?id=${esc(o.items[0].id)}#comments">loved it? leave a comment →</a>` : ''}
        ${o.status === 'placed' && o.payment_status === 'pending' ? '<button class="ulink so-cancel" type="button" data-cancel>cancel this order</button>' : ''}
      </div>
    </details>`;
  }

  root.addEventListener('click', async e => {
    if (e.target.closest('[data-signin]')) { if (await auth.signIn('to see your orders.')) render(); return; }
    if (e.target.closest('[data-signout]')) { auth.signOut(); location.href = 'index.html'; return; }
    if (e.target.closest('[data-retry]')) return render();
    const card = e.target.closest('[data-code]'), code = card?.dataset.code;
    const payB = e.target.closest('[data-pay]');
    if (payB) {
      payB.disabled = true; payB.textContent = 'opening…';
      try {
        const r = await api(`/api/me/orders/${encodeURIComponent(code)}/pay`, {method: 'POST'});
        if (r.razorpay) { const out = await pay(code, r.razorpay); if (out === 'paid') { focus = code; qs.set('paid', '1'); } }
        else if (r.payment_link) location.href = r.payment_link;
      } catch (x) { toast(x.message, null, false); }
      return render();
    }
    const c = e.target.closest('[data-cancel]');
    if (c) {
      if (c.dataset.sure !== '1') { c.dataset.sure = '1'; c.textContent = 'tap again to cancel the order'; return; }
      try { await api(`/api/me/orders/${encodeURIComponent(code)}/cancel`, {method: 'POST'}); toast('order cancelled', null, false); } catch (x) { toast(x.message, null, false); }
      return render();
    }
    const item = e.target.closest('.addr-item');
    if (item && e.target.closest('[data-del-addr]')) { await api(`/api/me/addresses/${item.dataset.id}`, {method: 'DELETE'}).catch(x => toast(x.message, null, false)); return render(); }
    if (item && e.target.closest('[data-default]')) {
      const a = addresses.find(x => x.id === +item.dataset.id);
      await api(`/api/me/addresses/${a.id}`, {method: 'PATCH', body: JSON.stringify({...a, is_default: true})}).catch(x => toast(x.message, null, false));
      return render();
    }
  });
  root.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'profile') {
      try { const r = await api('/api/me', {method: 'PATCH', body: JSON.stringify({name: f.name.value.trim(), phone: f.phone.value.trim()})}); auth.setUser({...auth.user(), ...r.user}); toast('saved ✓', null, false); render(); }
      catch (x) { fieldErrors(f, x.fields); }
    }
    if (f.id === 'addAddr') {
      const {a, e: errs} = readAddr(f); if (!fieldErrors(f, errs)) return;
      try { await api('/api/me/addresses', {method: 'POST', body: JSON.stringify(a)}); toast('address saved ✓', null, false); render(); }
      catch (x) { fieldErrors(f, x.fields); toast(x.message, null, false); }
    }
  });
  auth.onChange(() => render());
  render();
}

if (page === 'checkout') checkout();
if (page === 'account') account();
})();
