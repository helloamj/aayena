/* aayena ordering: checkout, order status page and the admin panel. */
(() => {
const A = window.Aayena;
const {D, $, $$, esc, fmt, byId, api, API, toast} = A;
const page = document.body.dataset.page;

const SLOTS = ['morning (10am–1pm)', 'afternoon (1–5pm)', 'evening (5–8pm)'];
const DAYS = ['weekdays', 'weekends', 'any day'];
const LABEL = {
  new: 'call pending', no_answer: 'couldn’t reach', call_done: 'call done', design_sent: 'design sent',
  changes_requested: 'changes asked', confirmed: 'approved', paid: 'paid', making: 'being made',
  shipped: 'shipped', delivered: 'delivered', cancelled: 'cancelled',
};
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del: k => { try { localStorage.removeItem(k); } catch (e) {} },
};
const chips = (name, list, current, req) => `<div class="moodpick" role="radiogroup">${list.map((t, i) => `<input type="radio" name="${name}" id="${name}${i}" value="${esc(t)}" ${t === current ? 'checked' : ''} ${req && !i ? 'required' : ''}><label for="${name}${i}">${esc(t)}</label>`).join('')}</div>`;
const date = d => new Date(d).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'});
const dateTime = d => new Date(d).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'});
const lineTotal = b => (b.price || 0) * b.qty;
const priceText = b => b.price == null ? 'price on call' : fmt(lineTotal(b));
const noApi = () => !API;

function fieldErrors(form, fields = {}) {
  $$('.field', form).forEach(f => { f.classList.remove('err'); const m = f.querySelector('.ferr'); if (m) m.remove(); });
  let first = null;
  for (const [k, msg] of Object.entries(fields)) {
    const el = form.querySelector(`[name="${k}"]`); const f = el?.closest('.field'); if (!f) continue;
    f.classList.add('err'); f.insertAdjacentHTML('beforeend', `<span class="ferr">${esc(msg)}</span>`);
    first = first || el;
  }
  if (first) { first.focus({preventScroll: true}); first.scrollIntoView({behavior: 'smooth', block: 'center'}); }
}

/* ======================================================================
   CHECKOUT
   ====================================================================== */
function checkout() {
  const root = $('#co');
  const saved = store.get('aayena-checkout', {});
  let photos = [];

  function render() {
    const bag = A.bagApi.get();
    if (!bag.length) {
      root.innerHTML = `<div class="co-empty"><span class="ph-m"></span><h2>your bag is empty</h2><p class="lede">pick a mirror first — then come back here to place your order.</p><a class="btn" href="shop.html">shop the mirrors <span class="arr">→</span></a></div>`;
      return;
    }
    const est = bag.reduce((s, b) => s + lineTotal(b), 0), unpriced = bag.some(b => b.price == null);
    root.innerHTML = `
    <form class="co-form" id="coForm" novalidate>
      <div class="co-banner" id="coErr" hidden></div>
      <fieldset class="co-card">
        <legend><span>1</span>your details</legend>
        <div class="co-grid">
          <div class="field co-full"><label for="cName">full name</label><input id="cName" name="name" autocomplete="name" value="${esc(saved.name)}" required></div>
          <div class="field"><label for="cPhone">mobile number</label><div class="pre"><span>+91</span><input id="cPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" value="${esc(saved.phone)}" required></div><small>we’ll call you on this number</small></div>
          <div class="field"><label for="cEmail">email</label><input id="cEmail" name="email" type="email" autocomplete="email" value="${esc(saved.email)}" required><small>for your order updates</small></div>
        </div>
      </fieldset>
      <fieldset class="co-card">
        <legend><span>2</span>delivery address</legend>
        <div class="co-grid">
          <div class="field co-full"><label for="cAddr">house, street, area</label><textarea id="cAddr" name="address" autocomplete="street-address" rows="2" required>${esc(saved.address)}</textarea></div>
          <div class="field"><label for="cCity">city</label><input id="cCity" name="city" autocomplete="address-level2" value="${esc(saved.city)}" required></div>
          <div class="field"><label for="cPin">PIN code</label><input id="cPin" name="pincode" inputmode="numeric" autocomplete="postal-code" maxlength="6" value="${esc(saved.pincode)}" required></div>
        </div>
      </fieldset>
      <fieldset class="co-card">
        <legend><span>3</span>a quick call</legend>
        <p class="co-hint">a 5-minute call so we get your mirror exactly right — size, colours, every letter of your name. when should we ring?</p>
        <div class="field"><span class="flabel">best time</span>${chips('call_slot', SLOTS, saved.call_slot || SLOTS[2], true)}</div>
        <div class="field"><span class="flabel">best days</span>${chips('call_days', DAYS, saved.call_days || DAYS[2])}</div>
      </fieldset>
      <fieldset class="co-card">
        <legend><span>4</span>show us your vibe <em>optional</em></legend>
        <p class="co-hint">pinterest pins, your room, a colour you love — up to 4 photos.</p>
        <div class="drop" id="drop">
          <input type="file" id="cPhotos" accept="image/*" multiple hidden>
          <div class="drop-thumbs" id="thumbs"></div>
          <button type="button" class="drop-add" id="addPhotos"><b>+</b><span>add photos</span></button>
        </div>
        <div class="field" style="margin-top:16px"><label for="cNotes">anything else?</label><textarea id="cNotes" name="notes" rows="3" maxlength="600" placeholder="a deadline, an occasion, where it’s going to hang…">${esc(saved.notes)}</textarea></div>
        <label class="co-check"><input type="checkbox" name="is_gift" ${saved.is_gift ? 'checked' : ''}><span>this is a gift 🎁</span></label>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
      </fieldset>
      <button class="btn btn-block btn-order co-submit" type="submit" id="coSubmit">place order request <span class="arr">→</span></button>
      <p class="fine co-fine">no payment today. by placing a request you agree to a quick call from aayena to confirm your design.</p>
    </form>
    <aside class="co-sum">
      <div class="co-sum-card">
        <div class="co-sum-head"><h2>your bag</h2><button type="button" class="ulink" id="editBag">edit</button></div>
        <ul class="co-items">${bag.map(b => `<li>${b.img ? `<img src="${b.img}" alt="">` : '<span class="co-noimg"></span>'}<div><b>${esc(b.name)}${b.qty > 1 ? ` × ${b.qty}` : ''}</b>${b.note ? `<small>${esc(b.note)}</small>` : ''}</div><span>${priceText(b)}</span></li>`).join('')}</ul>
        <div class="co-total"><span>estimated</span><b>${est ? 'from ' + fmt(est) : 'on call'}${est && unpriced ? ' +' : ''}</b></div>
        <p class="fine">final price confirmed on our call — nothing to pay now.</p>
      </div>
      <div class="co-next">
        <h3>what happens next</h3>
        <ol>
          <li><b>we call you</b> within 24 hours</li>
          <li><b>you approve</b> your design by email</li>
          <li><b>you pay</b> once it’s confirmed</li>
          <li><b>we make it</b> by hand &amp; ship it</li>
        </ol>
      </div>
    </aside>`;
    bind();
  }

  function drawThumbs() {
    $('#thumbs').innerHTML = photos.map((p, i) => `<div class="drop-t"><img src="${p}" alt="reference photo ${i + 1}"><button type="button" data-rm="${i}" aria-label="remove photo">×</button></div>`).join('');
    $('#addPhotos').hidden = photos.length >= 4;
  }
  function shrink(file) {
    return new Promise((ok, no) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, 1400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', .82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('that file isn’t an image we can read')); };
      img.src = url;
    });
  }

  function bind() {
    const f = $('#coForm');
    $('#editBag').addEventListener('click', () => $('#bagBtn').click());
    $('#addPhotos').addEventListener('click', () => $('#cPhotos').click());
    $('#cPhotos').addEventListener('change', async e => {
      for (const file of [...e.target.files].slice(0, 4 - photos.length)) {
        try { photos.push(await shrink(file)); } catch (x) { toast(x.message, null, false); }
      }
      e.target.value = ''; drawThumbs();
    });
    $('#thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { photos.splice(+b.dataset.rm, 1); drawThumbs(); } });
    f.addEventListener('input', e => {
      const fl = e.target.closest('.field'); if (fl?.classList.contains('err')) { fl.classList.remove('err'); fl.querySelector('.ferr')?.remove(); }
      if (e.target.name === 'phone' || e.target.name === 'pincode') e.target.value = e.target.value.replace(/\D/g, '');
    });
    f.addEventListener('submit', submit);
    drawThumbs();
  }

  async function submit(e) {
    e.preventDefault();
    const f = e.target, fd = new FormData(f);
    const data = {
      name: fd.get('name').trim(), phone: fd.get('phone').trim(), email: fd.get('email').trim(),
      address: fd.get('address').trim(), city: fd.get('city').trim(), pincode: fd.get('pincode').trim(),
      call_slot: fd.get('call_slot') || '', call_days: fd.get('call_days') || '',
      notes: fd.get('notes').trim(), is_gift: !!fd.get('is_gift'), website: fd.get('website'),
    };
    const errs = {};
    if (data.name.length < 2) errs.name = 'add your name';
    if (!/^[6-9]\d{9}$/.test(data.phone)) errs.phone = 'add a valid 10-digit mobile number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errs.email = 'add a valid email';
    if (data.address.length < 8) errs.address = 'add your full address';
    if (data.city.length < 2) errs.city = 'add your city';
    if (!/^[1-9]\d{5}$/.test(data.pincode)) errs.pincode = 'add a 6-digit PIN code';
    if (Object.keys(errs).length) return fieldErrors(f, errs);
    const {website, ...keep} = data;
    store.set('aayena-checkout', keep);

    const btn = $('#coSubmit'), banner = $('#coErr');
    banner.hidden = true;
    if (noApi()) { banner.hidden = false; banner.textContent = 'ordering isn’t switched on yet — please DM us on instagram for now.'; return; }
    btn.disabled = true; btn.classList.add('busy'); btn.innerHTML = 'placing your order…';
    try {
      const bag = A.bagApi.get();
      const res = await api('/api/orders', {method: 'POST', body: JSON.stringify({
        ...data, images: photos,
        items: bag.map(b => ({id: b.id || '', name: b.name, qty: b.qty, price: b.price, note: b.note})),
      })});
      const mine = store.get('aayena-orders', []); mine.unshift({code: res.code, token: res.token, at: Date.now()}); store.set('aayena-orders', mine.slice(0, 10));
      A.bagApi.clear();
      location.href = `order.html?o=${encodeURIComponent(res.code)}&t=${encodeURIComponent(res.token)}&new=1`;
    } catch (x) {
      btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = 'place order request <span class="arr">→</span>';
      if (x.fields && Object.keys(x.fields).length) fieldErrors(f, x.fields);
      banner.hidden = false; banner.textContent = x.status ? x.message : 'we couldn’t reach our server. check your connection and try again — your details are saved.';
      banner.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  }
  render();
  addEventListener('storage', e => { if (e.key === 'aayena-bag') render(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-q], [data-rm]') && e.target.closest('#drawer')) setTimeout(render, 0); });
}

/* ======================================================================
   ORDER STATUS (customer)
   ====================================================================== */
const STEPS = [
  {k: 'placed', t: 'order placed', s: ['new', 'no_answer']},
  {k: 'call', t: 'requirement call', s: ['call_done', 'changes_requested']},
  {k: 'design', t: 'design approval', s: ['design_sent']},
  {k: 'pay', t: 'payment', s: ['confirmed']},
  {k: 'make', t: 'being made', s: ['paid', 'making']},
  {k: 'ship', t: 'shipped', s: ['shipped']},
  {k: 'home', t: 'delivered', s: ['delivered']},
];
const HEAD = {
  new: ['we’ll call you soon', 'a quick call to get every detail exactly right — usually within 24 hours.'],
  no_answer: ['we missed you!', 'we tried calling but couldn’t reach you. pick a time that suits you better.'],
  call_done: ['we’re drawing up your design', 'thanks for the chat! your design summary lands in your inbox soon.'],
  design_sent: ['your design is ready', 'read it carefully — we only start making once you approve.'],
  changes_requested: ['we’re updating your design', 'got your changes — we’ll call you if we need anything.'],
  confirmed: ['approved — thank you!', 'we’ll share payment details with you shortly.'],
  paid: ['next on the making table', 'payment received. your mirror is next in line.'],
  making: ['being made by hand', 'your mirror is being built right now, one piece at a time.'],
  shipped: ['on its way to you', 'packed with care and handed to the courier.'],
  delivered: ['home at last ✦', 'we hope it makes your space speak like you.'],
  cancelled: ['order cancelled', 'if this is a surprise, reply to any of our emails and we’ll sort it out.'],
};
const CHECK_LABELS = [['mirror', 'mirror'], ['size', 'size'], ['shape', 'shape'], ['colours', 'colours'], ['trim', 'trinkets / trim'], ['personal', 'personalisation'], ['gift', 'gift'], ['deadline', 'needed by'], ['extra', 'other details']];

function orderPage() {
  const root = $('#ord');
  const qs = new URLSearchParams(location.search);
  const code = qs.get('o'), t = qs.get('t'), isNew = qs.get('new') === '1';
  const base = `/api/orders/${encodeURIComponent(code || '')}`;
  let o = null;

  async function load() {
    if (!code || !t) return fail('this link looks incomplete. open the link from your order email.');
    if (noApi()) return fail('order tracking isn’t switched on yet.');
    try { o = await api(`${base}?t=${encodeURIComponent(t)}`); render(); }
    catch (x) { fail(x.status === 404 ? 'we couldn’t find that order. open the link from your order email.' : 'we couldn’t load your order right now. please try again in a minute.'); }
  }
  function fail(msg) {
    root.innerHTML = `<div class="co-empty"><span class="ph-m"></span><h2>hmm.</h2><p class="lede">${esc(msg)}</p><a class="btn" href="index.html">back home</a></div>`;
  }
  function stepIndex() {
    if (o.status === 'cancelled') return -1;
    return STEPS.findIndex(s => s.s.includes(o.status));
  }
  function render() {
    const [h, sub] = HEAD[o.status] || ['your order', ''];
    const cur = stepIndex();
    const est = o.items.reduce((s, b) => s + lineTotal(b), 0);
    root.innerHTML = `
      ${isNew ? `<div class="ord-new rv"><b>order received ✦</b><span>we’ve emailed you a copy. bookmark this page to follow your mirror.</span></div>` : ''}
      <div class="ord-head">
        <p class="sec-num">order <span class="code-up">${esc(o.code)}</span> · placed ${date(o.created_at)}</p>
        <h1 class="display h-lg words">${esc(h)}</h1>
        <p class="lede">${esc(sub)}</p>
      </div>
      <div class="ord-grid">
        <div class="ord-main">
          ${actionCard()}
          <div class="ord-card">
            <h2>where it’s at</h2>
            <ol class="tl">${STEPS.map((s, i) => {
              const when = (o.history || []).filter(x => s.s.includes(x.status)).map(x => x.at)[0];
              return `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><i></i><b>${s.t}</b>${i <= cur && when ? `<small>${dateTime(when)}</small>` : ''}</li>`;
            }).join('')}</ol>
            ${o.status === 'cancelled' ? '<p class="fine">this order was cancelled.</p>' : ''}
          </div>
        </div>
        <aside class="ord-side">
          <div class="co-sum-card">
            <div class="co-sum-head"><h2>your order</h2></div>
            <ul class="co-items">${o.items.map(b => { const p = byId[b.id]; return `<li>${p?.images?.[0] ? `<img src="${p.images[0]}" alt="">` : '<span class="co-noimg"></span>'}<div><b>${esc(b.name)}${b.qty > 1 ? ` × ${b.qty}` : ''}</b>${b.note ? `<small>${esc(b.note)}</small>` : ''}</div><span>${priceText(b)}</span></li>`; }).join('')}</ul>
            <div class="co-total"><span>${o.design?.final_price ? 'final price' : 'estimated'}</span><b>${o.design?.final_price ? fmt(o.design.final_price) : est ? 'from ' + fmt(est) : 'on call'}</b></div>
            <dl class="ord-dl">
              <dt>delivering to</dt><dd>${esc(o.city)}</dd>
              ${o.call_slot ? `<dt>call time</dt><dd>${esc(o.call_slot)}${o.call_days ? `, ${esc(o.call_days)}` : ''}</dd>` : ''}
              ${o.is_gift ? '<dt>gift</dt><dd>yes 🎁</dd>' : ''}
              ${o.notes ? `<dt>your notes</dt><dd>${esc(o.notes)}</dd>` : ''}
            </dl>
            ${o.images?.length ? `<div class="ord-photos">${o.images.map(id => `<img src="${API}${base}/images/${id}?t=${encodeURIComponent(t)}" alt="your reference photo" loading="lazy">`).join('')}</div>` : ''}
          </div>
          <p class="fine ord-help">questions? reply to any of our emails or DM <a href="https://ig.me/m/${esc(D.instagram)}" target="_blank" rel="noopener">@${esc(D.instagram)}</a>.</p>
        </aside>
      </div>`;
    A.observeNew(root);
    bind();
    if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({behavior: 'smooth', block: 'start'}), 150);
  }

  function reschedForm(open) {
    return `<form class="resched" id="reschedule" ${open ? '' : 'hidden'} novalidate>
      <div class="field"><span class="flabel">best time</span>${chips('call_slot', SLOTS, o.call_slot)}</div>
      <div class="field"><span class="flabel">best days</span>${chips('call_days', DAYS, o.call_days)}</div>
      <button class="btn btn-sm" type="submit">save new time</button>
    </form>`;
  }
  function actionCard() {
    const s = o.status;
    if (s === 'new') return `<div class="ord-card act"><h2>your call</h2><p>we’ll ring you ${o.call_slot ? `in the <b>${esc(o.call_slot)}</b>${o.call_days ? `, ${esc(o.call_days)}` : ''}` : 'soon'}. keep your phone close ✦</p><button class="ulink" type="button" id="showResched">need a different time?</button>${reschedForm(false)}</div>`;
    if (s === 'no_answer') return `<div class="ord-card act hot"><h2>pick a new call time</h2><p>we couldn’t get through. choose a time that suits you and we’ll call again.</p>${reschedForm(true)}</div>`;
    if (s === 'design_sent' && o.design) return `<div class="ord-card act hot" id="design"><h2>your design</h2>
      <dl class="ord-dl design">${CHECK_LABELS.filter(([k]) => o.design.checklist?.[k]).map(([k, l]) => `<dt>${l}</dt><dd>${k === 'personal' ? `<b>“${esc(o.design.checklist[k])}”</b>` : esc(o.design.checklist[k])}</dd>`).join('')}</dl>
      <div class="design-price"><div><span>final price</span><b>${fmt(o.design.final_price)}</b></div><div><span>ready by</span><b>${esc(o.design.delivery_date)}</b></div></div>
      ${o.design.design_note ? `<p class="design-note">“${esc(o.design.design_note)}”</p>` : ''}
      <p class="fine">please check every detail, especially spellings. we start making only after you approve.</p>
      <div class="design-actions"><button class="btn btn-order" type="button" id="approve">looks perfect — approve <span class="arr">→</span></button><button class="btn btn-ghost" type="button" id="showChanges">something’s not right</button></div>
      <form class="changes" id="changes" hidden novalidate><div class="field"><label for="chNote">what should change?</label><textarea id="chNote" name="note" rows="3" maxlength="600" placeholder="the name should be spelled…, slightly bigger…"></textarea></div><button class="btn btn-sm" type="submit">send changes</button></form>
    </div>`;
    if (s === 'changes_requested') return `<div class="ord-card act"><h2>we got your changes</h2>${o.change_note ? `<p class="design-note">“${esc(o.change_note)}”</p>` : ''}<p>we’ll update your design and send it again — and call you if anything needs a chat.</p></div>`;
    if (s === 'confirmed') return `<div class="ord-card act"><h2>payment is next</h2><p>you approved your design ✦ we’ll share payment details with you shortly. your mirror goes on the making table right after.</p></div>`;
    if (s === 'shipped' && o.shipping) return `<div class="ord-card act"><h2>tracking</h2><dl class="ord-dl"><dt>courier</dt><dd>${esc(o.shipping.courier)}</dd><dt>tracking no.</dt><dd>${esc(o.shipping.tracking)}</dd></dl>${o.shipping.tracking_url ? `<a class="btn btn-sm" href="${esc(o.shipping.tracking_url)}" target="_blank" rel="noopener">track the parcel</a>` : ''}<p class="fine" style="margin-top:12px">please record a video while unboxing — if anything arrives damaged, we’ll make it right.</p></div>`;
    if (s === 'delivered') return `<div class="ord-card act"><h2>enjoy it ✦</h2><p>dust gently with a soft dry brush and clean the glass with a barely damp cloth. tag <b>@${esc(D.instagram)}</b> — we’d love to see it on your wall.</p><a class="btn btn-sm" href="index.html#reviews">tell us how it feels</a></div>`;
    return '';
  }
  function bind() {
    $('#showResched')?.addEventListener('click', () => { const f = $('#reschedule'); f.hidden = !f.hidden; });
    $('#reschedule')?.addEventListener('submit', async e => {
      e.preventDefault(); const fd = new FormData(e.target);
      try { await api(`${base}/reschedule`, {method: 'POST', body: JSON.stringify({t, call_slot: fd.get('call_slot'), call_days: fd.get('call_days')})}); toast('new call time saved ✦', null, false); load(); }
      catch (x) { toast(x.message, null, false); }
    });
    $('#approve')?.addEventListener('click', async e => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = 'tap again to confirm ✓'; return; }
      b.disabled = true;
      try { await api(`${base}/approve`, {method: 'POST', body: JSON.stringify({t})}); toast('design approved ✦', null, false); load(); }
      catch (x) { b.disabled = false; toast(x.message, null, false); }
    });
    $('#showChanges')?.addEventListener('click', () => { const f = $('#changes'); f.hidden = !f.hidden; if (!f.hidden) $('#chNote').focus(); });
    $('#changes')?.addEventListener('submit', async e => {
      e.preventDefault(); const note = $('#chNote').value.trim();
      if (note.length < 3) return fieldErrors(e.target, {note: 'tell us what should change'});
      try { await api(`${base}/changes`, {method: 'POST', body: JSON.stringify({t, note})}); toast('changes sent ✦', null, false); load(); }
      catch (x) { toast(x.message, null, false); }
    });
  }
  load();
}

/* ======================================================================
   ADMIN
   ====================================================================== */
function adminPage() {
  const root = $('#adm');
  let key = store.get('aayena-admin', '');
  let filter = 'active', list = [], counts = {}, cur = null;
  const auth = () => ({authorization: 'Bearer ' + key});
  const aapi = (path, opts = {}) => api(path, {...opts, headers: {...auth(), ...(opts.headers || {})}}).catch(e => { if (e.status === 401) { key = ''; store.del('aayena-admin'); login(); } throw e; });
  const ACTIVE = ['new', 'no_answer', 'call_done', 'changes_requested', 'design_sent', 'confirmed', 'paid', 'making', 'shipped'];

  function login(msg = '') {
    root.innerHTML = `<form class="adm-login" id="login" novalidate>
      <p class="sec-num">aayena studio</p><h1 class="display h-md">orders</h1>
      <div class="field"><label for="pw">password</label><input id="pw" name="password" type="password" autocomplete="current-password" required></div>
      ${msg ? `<p class="ferr">${esc(msg)}</p>` : ''}
      <button class="btn btn-block" type="submit">log in</button>
    </form>`;
    $('#login').addEventListener('submit', async e => {
      e.preventDefault();
      if (noApi()) return login('the order server isn’t connected yet.');
      try { key = (await api('/api/admin/login', {method: 'POST', body: JSON.stringify({password: $('#pw').value})})).token; store.set('aayena-admin', key); boot(); }
      catch (x) { login(x.message); }
    });
    $('#pw')?.focus();
  }

  async function boot() {
    root.innerHTML = `<div class="adm-shell">
      <div class="adm-top"><div><p class="sec-num">aayena studio</p><h1 class="display h-md">orders</h1></div><div class="adm-top-r"><button class="btn btn-ghost btn-sm" id="refresh">refresh</button><button class="ulink" id="logout">log out</button></div></div>
      <div class="filters adm-filters" id="filters"></div>
      <div class="adm-grid"><div class="adm-list" id="list"></div><div class="adm-detail" id="detail"><div class="adm-empty"><span class="ph-m"></span><p>pick an order to see it here</p></div></div></div>
    </div>`;
    $('#logout').addEventListener('click', () => { store.del('aayena-admin'); key = ''; location.hash = ''; login(); });
    $('#refresh').addEventListener('click', refresh);
    $('#filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; drawList(); } });
    $('#list').addEventListener('click', e => { const r = e.target.closest('[data-code]'); if (r) location.hash = r.dataset.code; });
    await refresh();
    route();
  }
  async function refresh() {
    try { const r = await aapi('/api/admin/orders'); list = r.orders; counts = r.counts; drawList(); }
    catch (x) { if (x.status !== 401) toast(x.message, null, false); }
  }
  function drawList() {
    const n = k => k === 'all' ? list.length : k === 'active' ? list.filter(o => ACTIVE.includes(o.status)).length : counts[k] || 0;
    const tabs = [['active', 'to do'], ['new', LABEL.new], ['no_answer', LABEL.no_answer], ['call_done', LABEL.call_done], ['changes_requested', LABEL.changes_requested], ['design_sent', LABEL.design_sent], ['confirmed', LABEL.confirmed], ['paid', LABEL.paid], ['making', LABEL.making], ['shipped', LABEL.shipped], ['delivered', LABEL.delivered], ['cancelled', LABEL.cancelled], ['all', 'all']];
    $('#filters').innerHTML = tabs.map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${l} <span>${n(k)}</span></button>`).join('');
    const rows = list.filter(o => filter === 'all' ? true : filter === 'active' ? ACTIVE.includes(o.status) : o.status === filter);
    $('#list').innerHTML = rows.length ? rows.map(o => `<button class="adm-row ${cur && cur.code === o.code ? 'on' : ''}" data-code="${esc(o.code)}">
      <span class="adm-row-top"><b>${esc(o.code)}</b><span class="pill s-${o.status}">${LABEL[o.status]}</span></span>
      <span class="adm-row-name">${esc(o.name)} · ${esc(o.city)}</span>
      <small>${o.items.map(i => `${i.qty} × ${esc(i.name)}`).join(', ')} · ${date(o.created_at)}</small>
    </button>`).join('') : `<p class="adm-none">nothing here ✦</p>`;
  }
  function route() {
    const code = decodeURIComponent(location.hash.slice(1));
    if (code) open(code); else { cur = null; $('#detail').innerHTML = '<div class="adm-empty"><span class="ph-m"></span><p>pick an order to see it here</p></div>'; root.querySelector('.adm-grid')?.classList.remove('open'); }
  }
  async function open(code) {
    try { cur = await aapi(`/api/admin/orders/${encodeURIComponent(code)}`); drawDetail(); drawList(); root.querySelector('.adm-grid').classList.add('open'); }
    catch (x) { if (x.status !== 401) toast(x.message, null, false); }
  }

  function prefill(o) {
    const c = {...(o.checklist || {})};
    if (!c.mirror) c.mirror = o.items.map(i => `${i.qty > 1 ? i.qty + ' × ' : ''}${i.name}`).join(', ');
    const notes = o.items.map(i => i.note || '').join(' · ');
    if (!c.colours) { const m = notes.match(/([\w ]+) colourway/i); if (m) c.colours = m[1].trim(); }
    if (!c.size) { const m = notes.match(/size: ([^·]+)/i); c.size = m ? m[1].trim() : 'as shown'; }
    if (!c.personal) { const m = notes.match(/personalise: “([^”]+)”/i); if (m) c.personal = m[1]; }
    if (!c.gift && o.is_gift) c.gift = 'yes';
    if (!c.extra) { const m = notes.match(/extra: ([^·]+)/i); c.extra = [m?.[1]?.trim(), o.notes].filter(Boolean).join(' · '); }
    return c;
  }
  function drawDetail() {
    const o = cur, c = prefill(o), st = o.status;
    const est = o.items.reduce((s, b) => s + lineTotal(b), 0);
    const field = (k, l, ph = '', ta = false) => `<div class="field"><label for="ck_${k}">${l}</label>${ta ? `<textarea id="ck_${k}" name="${k}" rows="2" placeholder="${ph}">${esc(c[k])}</textarea>` : `<input id="ck_${k}" name="${k}" value="${esc(c[k])}" placeholder="${ph}">`}</div>`;
    const tel = '+91' + String(o.phone).replace(/^\+?91/, '');
    const actions = {
      new: [['call_done', 'call done ✓', 'btn-order'], ['no_answer', 'couldn’t reach — send reschedule email', 'btn-ghost']],
      no_answer: [['call_done', 'call done ✓', 'btn-order'], ['no_answer', 'still no answer — email again', 'btn-ghost']],
      call_done: [['design_sent', 'send design for approval →', 'btn-order']],
      changes_requested: [['design_sent', 'send updated design →', 'btn-order']],
      design_sent: [['design_sent', 'resend design email', 'btn-ghost']],
      confirmed: [['paid', 'mark as paid ✓', 'btn-order']],
      paid: [['making', 'started making ✓', 'btn-order']],
      making: [['shipped', 'mark as shipped →', 'btn-order']],
      shipped: [['delivered', 'mark as delivered ✓', 'btn-order']],
    }[st] || [];
    $('#detail').innerHTML = `
      <div class="adm-d">
        <div class="adm-d-head"><button class="ulink adm-back" type="button" id="back">← all orders</button>
          <div class="adm-d-title"><h2>${esc(o.code)}</h2><span class="pill s-${st}">${LABEL[st]}</span></div>
          <small>placed ${dateTime(o.created_at)}</small></div>

        <section class="adm-card">
          <h3>customer</h3>
          <p class="adm-big">${esc(o.name)}</p>
          <div class="adm-contact"><a class="btn btn-order btn-sm" href="tel:${esc(tel)}">call ${esc(o.phone)}</a><a class="btn btn-ghost btn-sm" href="mailto:${esc(o.email)}">email</a></div>
          <dl class="ord-dl"><dt>email</dt><dd>${esc(o.email)}</dd><dt>call time</dt><dd>${esc(o.call_slot || 'any time')}${o.call_days ? `, ${esc(o.call_days)}` : ''}</dd><dt>address</dt><dd>${esc(o.address)}<br>${esc(o.city)} ${esc(o.pincode)}</dd>${o.is_gift ? '<dt>gift</dt><dd>yes 🎁</dd>' : ''}</dl>
        </section>

        <section class="adm-card">
          <h3>what they ordered</h3>
          <ul class="co-items">${o.items.map(b => `<li><span class="co-noimg"></span><div><b>${esc(b.name)}${b.qty > 1 ? ` × ${b.qty}` : ''}</b>${b.note ? `<small>${esc(b.note)}</small>` : ''}</div><span>${priceText(b)}</span></li>`).join('')}</ul>
          <p class="fine">website estimate: ${est ? 'from ' + fmt(est) : 'no price'}</p>
          ${o.notes ? `<p class="adm-note">“${esc(o.notes)}”</p>` : ''}
          ${o.change_note && st === 'changes_requested' ? `<p class="adm-note hot">changes asked: “${esc(o.change_note)}”</p>` : ''}
          ${o.images.length ? `<div class="ord-photos">${o.images.map(id => `<a href="${API}/api/admin/images/${id}?k=${encodeURIComponent(key)}" target="_blank" rel="noopener"><img src="${API}/api/admin/images/${id}?k=${encodeURIComponent(key)}" alt="reference photo"></a>`).join('')}</div>` : ''}
        </section>

        <form class="adm-card" id="ck" novalidate>
          <h3>call checklist <small>fill this in on the call — it becomes the customer’s design summary</small></h3>
          <div class="co-grid">
            ${field('mirror', 'mirror')}${field('size', 'size', 'e.g. 45 cm round')}
            ${field('shape', 'shape', 'round, arch…')}${field('colours', 'colours', 'e.g. lilac + white')}
            ${field('trim', 'trinkets / trim', 'florals, pearls, butterflies…')}${field('personal', 'personalisation (spell it out)', 'exact text')}
            ${field('gift', 'gift?', 'yes / no + note')}${field('deadline', 'needed by', 'date or occasion')}
          </div>
          ${field('extra', 'other details', '', true)}
          ${field('call_notes', 'private call notes (customer won’t see)', '', true)}
          <h3 style="margin-top:8px">price &amp; date</h3>
          <div class="co-grid">
            <div class="field"><label for="ck_price">final price (₹)</label><input id="ck_price" name="final_price" inputmode="numeric" value="${esc(o.final_price ?? '')}" placeholder="${est || ''}"></div>
            <div class="field"><label for="ck_date">ready by</label><input id="ck_date" name="delivery_date" value="${esc(o.delivery_date)}" placeholder="e.g. 15 Dec"></div>
          </div>
          <div class="field"><label for="ck_note">note to the customer (optional)</label><textarea id="ck_note" name="design_note" rows="2" placeholder="so excited to make this one!">${esc(o.design_note)}</textarea></div>
          ${['making', 'shipped', 'delivered'].includes(st) ? `<h3 style="margin-top:8px">shipping</h3><div class="co-grid">
            <div class="field"><label for="ck_cour">courier</label><input id="ck_cour" name="courier" value="${esc(o.courier)}" placeholder="Delhivery, Blue Dart…"></div>
            <div class="field"><label for="ck_trk">tracking number</label><input id="ck_trk" name="tracking" value="${esc(o.tracking)}"></div>
            <div class="field co-full"><label for="ck_url">tracking link (optional)</label><input id="ck_url" name="tracking_url" value="${esc(o.tracking_url)}" placeholder="https://"></div></div>` : ''}
          <button class="btn btn-ghost btn-sm" type="submit">save</button>
        </form>

        <section class="adm-card adm-actions">
          <h3>next step</h3>
          ${actions.length ? actions.map(([s, l, cls]) => `<button class="btn btn-block ${cls}" type="button" data-status="${s}">${l}</button>`).join('') : '<p class="fine">nothing to do here ✦</p>'}
          <p class="fine">each step emails the customer automatically.</p>
          ${!['delivered', 'cancelled'].includes(st) ? '<button class="ulink adm-cancel" type="button" data-status="cancelled">cancel order</button>' : ''}
        </section>

        <section class="adm-card">
          <h3>history</h3>
          <ol class="adm-hist">${(o.history || []).slice().reverse().map(h => `<li><b>${LABEL[h.status] || h.status}</b><span>${dateTime(h.at)} · ${h.by}</span></li>`).join('')}</ol>
        </section>
      </div>`;
    $('#back').addEventListener('click', () => { location.hash = ''; });
    $('#ck').addEventListener('submit', async e => { e.preventDefault(); await saveForm(true); });
    $$('[data-status]', $('#detail')).forEach(b => b.addEventListener('click', () => go(b)));
  }
  async function saveForm(tell) {
    const f = $('#ck'), fd = new FormData(f), checklist = {};
    ['mirror', 'size', 'shape', 'colours', 'trim', 'personal', 'gift', 'deadline', 'extra', 'call_notes'].forEach(k => checklist[k] = fd.get(k) || '');
    const body = {checklist, final_price: (fd.get('final_price') || '').replace(/\D/g, ''), delivery_date: fd.get('delivery_date') || '', design_note: fd.get('design_note') || ''};
    if (fd.has('courier')) Object.assign(body, {courier: fd.get('courier'), tracking: fd.get('tracking'), tracking_url: fd.get('tracking_url')});
    try { cur = {...cur, ...(await aapi(`/api/admin/orders/${encodeURIComponent(cur.code)}`, {method: 'PATCH', body: JSON.stringify(body)}))}; if (tell) toast('saved ✓', null, false); return true; }
    catch (x) { toast(x.message, null, false); return false; }
  }
  async function go(b) {
    const s = b.dataset.status;
    if ((s === 'cancelled' || s === 'design_sent') && !b.dataset.sure) {
      b.dataset.sure = 1; b.textContent = s === 'cancelled' ? 'tap again to cancel this order' : 'tap again to email the design'; return;
    }
    b.disabled = true;
    if (!(await saveForm(false))) { b.disabled = false; return; }
    try {
      const u = await aapi(`/api/admin/orders/${encodeURIComponent(cur.code)}/status`, {method: 'POST', body: JSON.stringify({status: s})});
      cur = {...cur, ...u}; toast(`${cur.code}: ${LABEL[s]} ✓`, null, false);
      await refresh(); drawDetail();
    } catch (x) { b.disabled = false; toast(x.message, null, false); }
  }

  addEventListener('hashchange', () => { if (key) route(); });
  key ? boot() : login();
}

if (page === 'checkout') checkout();
if (page === 'order') orderPage();
if (page === 'admin') adminPage();
})();
