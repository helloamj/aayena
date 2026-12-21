/* Shop: Google sign-in, customer accounts, ready-made orders, Razorpay,
   product comments, and the admin endpoints that manage all of it. */
import crypto from 'node:crypto';
import {q} from './db.js';
import {verifyGoogle, issueSession, readSession} from './auth.js';
import {catalog, product, products, buyable, shipping, SHIP_RULES, setOverrides, overrides} from './catalog.js';
import {layout, p, summaryBox, esc, rupees, sendMail, notifyAdmin} from './notify.js';

const env = process.env;
const SITE = (env.SITE_URL || 'http://localhost:8765').replace(/\/$/, '');
const rzpOn = () => !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

export const SHOP_STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const NEXT = {placed: ['confirmed', 'cancelled'], confirmed: ['packed', 'cancelled'], packed: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: []};

const PHONE = /^(\+?91[\s-]?)?[6-9]\d{9}$/;
const PIN = /^[1-9]\d{5}$/;
export const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

export function mountShop(app, {admin, limit, bad, str}) {
  const now = () => new Date().toISOString();
  const fail = (res, e) => bad(res, e.message || 'something went wrong', e.status || 500);
  const accountLink = code => `${SITE}/account?o=${encodeURIComponent(code)}`;

  /* ---------- who is calling ---------- */
  async function currentUser(req) {
    const id = readSession((req.get('authorization') || '').replace(/^Bearer /, ''));
    if (!id) return null;
    const {rows} = await q('select * from users where id = $1', [id]);
    return rows[0] && !rows[0].blocked ? rows[0] : null;
  }
  const user = async (req, res, next) => {
    const u = await currentUser(req);
    if (!u) return bad(res, 'please sign in again', 401);
    req.user = u; next();
  };
  const me = u => ({id: u.id, email: u.email, name: u.name, picture: u.picture, phone: u.phone});

  /* ---------- sign in ---------- */
  async function upsertUser({sub, email, name, picture}) {
    const {rows: [u]} = await q(
      `insert into users (google_sub, email, name, picture) values ($1,$2,$3,$4)
       on conflict (google_sub) do update set email = excluded.email, picture = excluded.picture,
         name = coalesce(nullif(users.name, ''), excluded.name), last_login = now()
       returning *`, [sub, email, name, picture]);
    if (u.blocked) throw Object.assign(new Error('this account can’t place orders — please contact us'), {status: 403});
    // link custom requests made earlier with the same email
    await q('update orders set user_id = $1 where user_id is null and lower(email) = $2', [u.id, u.email]);
    return u;
  }

  app.get('/api/auth/config', (_req, res) => res.json({
    google: !!env.GOOGLE_CLIENT_ID, googleClientId: (env.GOOGLE_CLIENT_ID || '').split(',')[0].trim() || null,
    dev: env.DEV_LOGIN === '1', razorpay: rzpOn(),
    shipRules: SHIP_RULES, // which shipping rule this server charges (catalog.js); checkout shows the same one
  }));

  app.post('/api/auth/google', async (req, res) => {
    if (!limit('auth:' + req.ip, 30, 15 * 60e3)) return bad(res, 'too many attempts, try again in a few minutes', 429);
    try {
      const u = await upsertUser(await verifyGoogle(req.body?.credential));
      res.json({token: issueSession(u.id), user: me(u)});
    } catch (e) { fail(res, e); }
  });

  // local testing only — never enabled on the live server
  app.post('/api/auth/dev', async (req, res) => {
    if (env.DEV_LOGIN !== '1') return bad(res, 'not found', 404);
    const email = str(req.body?.email, 120).toLowerCase() || 'test@example.com';
    const u = await upsertUser({sub: 'dev:' + email, email, name: str(req.body?.name, 80) || 'Test Customer', picture: ''});
    res.json({token: issueSession(u.id), user: me(u)});
  });

  /* ---------- account ---------- */
  app.get('/api/me', user, async (req, res) => {
    const {rows} = await q('select * from addresses where user_id = $1 order by is_default desc, id desc', [req.user.id]);
    res.json({user: me(req.user), addresses: rows, states: STATES});
  });

  app.patch('/api/me', user, async (req, res) => {
    const name = str(req.body?.name, 80), phone = str(req.body?.phone, 20).replace(/[\s-]/g, '');
    const fields = {};
    if (name && name.length < 2) fields.name = 'add your name';
    if (phone && !PHONE.test(phone)) fields.phone = 'add a valid 10-digit mobile number';
    if (Object.keys(fields).length) return res.status(422).json({error: 'please check the highlighted fields', fields});
    const {rows: [u]} = await q('update users set name = coalesce(nullif($2, \'\'), name), phone = coalesce(nullif($3, \'\'), phone) where id = $1 returning *', [req.user.id, name, phone]);
    res.json({user: me(u)});
  });

  function cleanAddress(b) {
    const a = {
      name: str(b.name, 80), phone: str(b.phone, 20).replace(/[\s-]/g, ''), line1: str(b.line1, 200), line2: str(b.line2, 200),
      city: str(b.city, 80), state: str(b.state, 60), pincode: str(b.pincode, 6),
    };
    const fields = {};
    if (a.name.length < 2) fields.name = 'add the receiver’s name';
    if (!PHONE.test(a.phone)) fields.phone = 'add a valid 10-digit mobile number';
    if (a.line1.length < 6) fields.line1 = 'add house no., building and street';
    if (a.city.length < 2) fields.city = 'add your city';
    if (!STATES.includes(a.state)) fields.state = 'pick your state';
    if (!PIN.test(a.pincode)) fields.pincode = 'add a 6-digit PIN code';
    return {a, fields};
  }

  app.post('/api/me/addresses', user, async (req, res) => {
    const {a, fields} = cleanAddress(req.body || {});
    if (Object.keys(fields).length) return res.status(422).json({error: 'please check the highlighted fields', fields});
    const {rows: [{n}]} = await q('select count(*)::int n from addresses where user_id = $1', [req.user.id]);
    if (n >= 10) return bad(res, 'you can save up to 10 addresses', 422);
    const def = !n || !!req.body?.is_default;
    if (def) await q('update addresses set is_default = false where user_id = $1', [req.user.id]);
    const {rows: [row]} = await q(
      `insert into addresses (user_id, name, phone, line1, line2, city, state, pincode, is_default) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
      [req.user.id, a.name, a.phone, a.line1, a.line2, a.city, a.state, a.pincode, def]);
    if (!req.user.phone) await q('update users set phone = $2 where id = $1', [req.user.id, a.phone]);
    res.status(201).json(row);
  });

  app.patch('/api/me/addresses/:id', user, async (req, res) => {
    const {a, fields} = cleanAddress(req.body || {});
    if (Object.keys(fields).length) return res.status(422).json({error: 'please check the highlighted fields', fields});
    if (req.body?.is_default) await q('update addresses set is_default = false where user_id = $1', [req.user.id]);
    const {rows: [row]} = await q(
      `update addresses set name=$3, phone=$4, line1=$5, line2=$6, city=$7, state=$8, pincode=$9, is_default = is_default or $10
       where id = $1 and user_id = $2 returning *`,
      [req.params.id, req.user.id, a.name, a.phone, a.line1, a.line2, a.city, a.state, a.pincode, !!req.body?.is_default]);
    if (!row) return bad(res, 'address not found', 404);
    res.json(row);
  });

  app.delete('/api/me/addresses/:id', user, async (req, res) => {
    const {rows: [row]} = await q('delete from addresses where id = $1 and user_id = $2 returning is_default', [req.params.id, req.user.id]);
    if (row?.is_default) await q('update addresses set is_default = true where id = (select id from addresses where user_id = $1 order by id desc limit 1)', [req.user.id]);
    res.json({ok: true});
  });

  /* ---------- orders ---------- */
  const view = o => ({
    code: o.code, status: o.status, payment_status: o.payment_status, items: o.items, subtotal: o.subtotal, shipping: o.shipping, total: o.total,
    address: o.address, notes: o.notes, is_gift: o.is_gift, gift_note: o.gift_note, payment_link: o.payment_status === 'pending' ? o.payment_link : null,
    shipping_info: ['shipped', 'delivered'].includes(o.status) ? {courier: o.courier, tracking: o.tracking, tracking_url: o.tracking_url} : null,
    history: (o.history || []).map(h => ({status: h.status, at: h.at})), created_at: o.created_at, paid_at: o.paid_at,
  });

  async function setShopStatus(o, patch, by) {
    const history = [...(o.history || [])];
    if (patch.status && patch.status !== o.status) history.push({status: patch.status, at: now(), by});
    if (patch.payment_status && patch.payment_status !== o.payment_status) history.push({status: 'payment_' + patch.payment_status, at: now(), by});
    const all = {...patch, history: JSON.stringify(history)};
    const keys = Object.keys(all), vals = [o.id, ...keys.map(k => all[k])];
    const {rows: [u]} = await q(`update shop_orders set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')}, updated_at = now() where id = $1 returning *`, vals);
    return u;
  }

  async function razorpay(path, body) {
    const r = await fetch('https://api.razorpay.com/v1' + path, {
      method: 'POST',
      headers: {'content-type': 'application/json', authorization: 'Basic ' + Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString('base64')},
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j?.error?.description || 'payment service error'), {status: 502});
    return j;
  }
  async function checkoutData(o, u) {
    if (!rzpOn()) return null;
    let rid = o.razorpay_order_id;
    if (!rid) {
      const rp = await razorpay('/orders', {amount: o.total * 100, currency: 'INR', receipt: o.code, notes: {code: o.code}});
      rid = rp.id; await q('update shop_orders set razorpay_order_id = $2 where id = $1', [o.id, rid]);
    }
    return {key: env.RAZORPAY_KEY_ID, order_id: rid, amount: o.total * 100, currency: 'INR', name: 'aayena', description: `order ${o.code}`,
      prefill: {name: o.address.name, email: o.email, contact: o.address.phone}};
  }

  async function markPaid(o, paymentId, by) {
    if (o.payment_status === 'paid') return o;
    const u = await setShopStatus(o, {payment_status: 'paid', paid_at: now(), razorpay_payment_id: paymentId || o.razorpay_payment_id,
      status: o.status === 'placed' ? 'confirmed' : o.status}, by);
    sendMail(u.email, shopEmail('confirmed', u));
    notifyAdmin(`new order ✦ ${u.code} · ${rupees(u.total)} paid`, [`${u.address.name} · ${u.address.phone}`, `${u.address.city}, ${u.address.state} ${u.address.pincode}`, itemsLine(u), u.is_gift ? `gift: ${u.gift_note || 'yes'}` : '', u.notes ? `note: ${u.notes}` : ''].filter(Boolean), {code: u.code, shop: true});
    return u;
  }

  app.post('/api/shop/orders', user, async (req, res) => {
    if (!limit('shop:' + req.user.id, 12, 60 * 60e3)) return bad(res, 'too many orders in a short time — please try again later', 429);
    const b = req.body || {};
    const fields = {};
    // items are priced here, from the catalogue — never from the browser
    const want = (Array.isArray(b.items) ? b.items : []).slice(0, 20);
    const merged = new Map();
    for (const i of want) {
      const id = str(i.id, 40), pr = product(id);
      // personalised products (Reminder Mirror) carry the customer's line and sticker style
      let line = '', style = '';
      if (pr?.personal) {
        line = str(i.line, 80).replace(/\s+/g, ' ').trim();
        style = Object.keys(pr.personal.styles || {}).includes(i.style) ? i.style : Object.keys(pr.personal.styles || {})[0] || '';
        if (!line) { fields.items = `write the line for your ${pr.name}`; continue; }
        if (line.length > (pr.personal.max || 24)) { fields.items = `the line for your ${pr.name} can be up to ${pr.personal.max || 24} characters`; continue; }
        // designs bought online must be one of the listed designs; anything else is a custom request (reserve form)
        if (pr.personal.designs && !(catalog().reminderDesigns || []).some(d => d.label === line)) { fields.items = `please pick your ${pr.name} design from the list`; continue; }
      }
      const key = [id, line, style].join('|'), cur = merged.get(key);
      merged.set(key, {id, line, style, qty: Math.min(10, (cur?.qty || 0) + Math.max(1, parseInt(i.qty, 10) || 1))});
    }
    const items = [];
    for (const {id, line, style, qty} of merged.values()) {
      const pr = product(id);
      if (!buyable(pr)) { fields.items = `${pr ? pr.name : 'one item'} can’t be bought online right now — remove it to continue`; continue; }
      const it = {id: pr.id, name: pr.name, price: pr.price, qty, image: pr.images?.[0] || null, size: pr.specs?.size || null};
      if (pr.personal) { it.line = line; it.style = style; it.styleName = pr.personal.styles?.[style] || style; }
      items.push(it);
    }
    if (!items.length && !fields.items) fields.items = 'your bag is empty';

    let address;
    if (b.address_id) {
      const {rows} = await q('select * from addresses where id = $1 and user_id = $2', [b.address_id, req.user.id]);
      if (!rows[0]) fields.address = 'pick a delivery address';
      else { const {id: _i, user_id: _u, created_at: _c, is_default: _d, ...rest} = rows[0]; address = rest; }
    } else {
      const {a, fields: af} = cleanAddress(b.address || {});
      if (Object.keys(af).length) Object.assign(fields, af); else address = a;
    }
    if (Object.keys(fields).length) return res.status(422).json({error: fields.items || 'please check the highlighted fields', fields});

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const ship = shipping(items, subtotal);
    const {rows: [{nextval}]} = await q("select nextval('shop_code_seq')");
    const code = 'AY-' + nextval;
    const {rows: [o]} = await q(
      `insert into shop_orders (code, user_id, items, subtotal, shipping, total, address, email, notes, is_gift, gift_note, history)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning *`,
      [code, req.user.id, JSON.stringify(items), subtotal, ship, subtotal + ship, JSON.stringify(address), req.user.email,
        str(b.notes, 500), !!b.is_gift, b.is_gift ? str(b.gift_note, 200) : null, JSON.stringify([{status: 'placed', at: now(), by: 'customer'}])]);
    if (!req.user.phone) await q('update users set phone = $2 where id = $1', [req.user.id, address.phone]);

    let pay = null;
    try { pay = await checkoutData(o, req.user); } catch (e) { console.error('[razorpay]', e.message); }
    res.status(201).json({order: view(o), razorpay: pay});

    // with online payment, nobody is emailed until the payment goes through (one clean "order placed" email then)
    if (pay) return;
    sendMail(o.email, shopEmail('placed', o));
    notifyAdmin(`new order ${code} · ${rupees(o.total)}${pay ? ' (awaiting payment)' : ' — send a payment link'}`,
      [`${address.name} · ${address.phone}`, `${address.city}, ${address.state} ${address.pincode}`, itemsLine(o), o.is_gift ? `gift: ${o.gift_note || 'yes'}` : '', o.notes ? `note: ${o.notes}` : ''].filter(Boolean),
      {code, shop: true});
  });

  app.get('/api/me/orders', user, async (req, res) => {
    const {rows: shop} = await q('select * from shop_orders where user_id = $1 order by created_at desc limit 100', [req.user.id]);
    const {rows: custom} = await q(
      `select code, token, status, items, final_price, created_at from orders where user_id = $1 or lower(email) = $2 order by created_at desc limit 50`,
      [req.user.id, req.user.email]);
    res.json({orders: shop.map(view), custom: custom.map(c => ({...c, link: `order?o=${encodeURIComponent(c.code)}&t=${encodeURIComponent(c.token)}`, token: undefined}))});
  });

  async function own(req, res) {
    const {rows} = await q('select * from shop_orders where code = $1 and user_id = $2', [String(req.params.code).toUpperCase(), req.user.id]);
    if (!rows[0]) { bad(res, 'order not found', 404); return null; }
    return rows[0];
  }
  app.get('/api/me/orders/:code', user, async (req, res) => {
    const o = await own(req, res); if (!o) return;
    res.json({order: view(o)});
  });

  app.post('/api/me/orders/:code/pay', user, async (req, res) => {
    const o = await own(req, res); if (!o) return;
    if (o.payment_status !== 'pending' || o.status === 'cancelled') return bad(res, 'this order doesn’t need a payment', 409);
    try {
      const pay = await checkoutData(o, req.user);
      if (!pay) return res.json({razorpay: null, payment_link: o.payment_link});
      res.json({razorpay: pay});
    } catch (e) { fail(res, e); }
  });

  app.post('/api/me/orders/:code/verify', user, async (req, res) => {
    const o = await own(req, res); if (!o) return;
    if (!rzpOn()) return bad(res, 'online payment is not set up', 503);
    const {razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig} = req.body || {};
    const expect = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(`${oid}|${pid}`).digest('hex');
    if (!oid || oid !== o.razorpay_order_id || !sig || sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) {
      return bad(res, 'we couldn’t confirm that payment — if money was taken, it will show up here within a few minutes', 400);
    }
    const u = await markPaid(o, pid, 'razorpay');
    res.json({order: view(u)});
  });

  app.post('/api/me/orders/:code/cancel', user, async (req, res) => {
    const o = await own(req, res); if (!o) return;
    if (o.status !== 'placed' || o.payment_status !== 'pending') return bad(res, 'this order can’t be cancelled here anymore — message us and we’ll help', 409);
    const u = await setShopStatus(o, {status: 'cancelled'}, 'customer');
    res.json({order: view(u)});
    sendMail(u.email, shopEmail('cancelled', u));
    notifyAdmin(`${u.code} cancelled by the customer`, [itemsLine(u)], {code: u.code, shop: true});
  });

  // Razorpay calls this even if the customer closes the tab after paying
  app.post('/api/razorpay/webhook', async (req, res) => {
    const secret = env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret || !req.rawBody) return res.status(200).end();
    const expect = crypto.createHmac('sha256', secret).update(req.rawBody).digest('hex');
    const got = String(req.get('x-razorpay-signature') || '');
    if (got.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect))) return res.status(400).end();
    const ev = req.body || {};
    const pay = ev.payload?.payment?.entity, ord = ev.payload?.order?.entity;
    const rid = ord?.id || pay?.order_id;
    if (rid && ['payment.captured', 'order.paid'].includes(ev.event)) {
      const {rows} = await q('select * from shop_orders where razorpay_order_id = $1', [rid]);
      if (rows[0]) await markPaid(rows[0], pay?.id, 'razorpay');
    }
    res.json({ok: true});
  });

  /* ---------- comments ---------- */
  const shortName = n => { const [a = '', b = ''] = String(n || 'aayena customer').trim().split(/\s+/); return (a + (b ? ' ' + b[0] + '.' : '')).toLowerCase(); };

  app.get('/api/products/:id/comments', async (req, res) => {
    const viewer = await currentUser(req);
    const {rows} = await q(
      `select c.id, c.body, c.rating, c.reply, c.replied_at, c.created_at, c.user_id, u.name, u.picture,
         exists (select 1 from shop_orders s where s.user_id = c.user_id and s.payment_status = 'paid' and s.items @> jsonb_build_array(jsonb_build_object('id', c.product_id))) as verified
       from comments c join users u on u.id = c.user_id
       where c.product_id = $1 and (not c.hidden or c.user_id = $2) order by c.created_at desc limit 200`,
      [req.params.id, viewer?.id || 0]);
    const rated = rows.filter(r => r.rating);
    res.json({
      comments: rows.map(r => ({id: r.id, body: r.body, rating: r.rating, reply: r.reply, replied_at: r.replied_at, created_at: r.created_at,
        name: shortName(r.name), picture: r.picture || null, verified: r.verified, mine: viewer?.id === r.user_id})),
      rating: rated.length ? {avg: Math.round(rated.reduce((s, r) => s + r.rating, 0) / rated.length * 10) / 10, count: rated.length} : null,
    });
  });

  app.post('/api/products/:id/comments', user, async (req, res) => {
    if (!product(req.params.id)) return bad(res, 'product not found', 404);
    if (!limit('comment:' + req.user.id, 6, 60 * 60e3)) return bad(res, 'you’ve commented a lot just now — try again in a bit', 429);
    const body = str(req.body?.body, 800);
    const rating = [1, 2, 3, 4, 5].includes(+req.body?.rating) ? +req.body.rating : null;
    if (body.length < 2) return res.status(422).json({error: 'write a little something', fields: {body: 'write a little something'}});
    const {rows: [c]} = await q('insert into comments (product_id, user_id, body, rating) values ($1,$2,$3,$4) returning *', [req.params.id, req.user.id, body, rating]);
    res.status(201).json({id: c.id});
    notifyAdmin(`new comment on ${product(req.params.id).name}`, [`${req.user.name || req.user.email}${rating ? ` · ${rating}★` : ''}: “${body}”`]);
  });

  app.delete('/api/comments/:id', user, async (req, res) => {
    await q('delete from comments where id = $1 and user_id = $2', [req.params.id, req.user.id]);
    res.json({ok: true});
  });

  /* ---------- admin ---------- */
  app.get('/api/admin/stats', admin, async (_req, res) => {
    const {rows: [s]} = await q(`select
      (select count(*)::int from shop_orders where status = 'placed' and payment_status = 'pending') as awaiting_payment,
      (select count(*)::int from shop_orders where status in ('confirmed','packed')) as to_ship,
      (select count(*)::int from shop_orders where status = 'shipped') as in_transit,
      (select coalesce(sum(total),0)::int from shop_orders where payment_status = 'paid' and paid_at > date_trunc('month', now())) as revenue_month,
      (select count(*)::int from shop_orders where payment_status = 'paid') as paid_orders,
      (select count(*)::int from orders where status in ('new','no_answer','call_done','changes_requested')) as custom_todo,
      (select count(*)::int from comments where reply is null and not hidden) as comments_unreplied,
      (select count(*)::int from users) as customers`);
    res.json(s);
  });

  app.get('/api/admin/shop/orders', admin, async (req, res) => {
    const st = req.query.status, term = str(req.query.q, 80);
    const where = [], vals = [];
    if (st === 'todo') where.push(`(status in ('confirmed','packed') or (status = 'placed' and payment_status = 'pending'))`);
    else if (st === 'unpaid') where.push(`payment_status = 'pending' and status <> 'cancelled'`);
    else if (SHOP_STATUSES.includes(st)) { vals.push(st); where.push(`status = $${vals.length}`); }
    if (term) { vals.push('%' + term.toLowerCase() + '%'); where.push(`(lower(code) like $${vals.length} or lower(email) like $${vals.length} or lower(address->>'name') like $${vals.length} or address->>'phone' like $${vals.length})`); }
    const {rows} = await q(`select id, code, status, payment_status, total, items, address, email, created_at from shop_orders ${where.length ? 'where ' + where.join(' and ') : ''} order by created_at desc limit 300`, vals);
    const {rows: counts} = await q('select status, count(*)::int n from shop_orders group by status');
    res.json({orders: rows, counts: Object.fromEntries(counts.map(c => [c.status, c.n]))});
  });

  async function adminLoad(req, res) {
    const {rows} = await q('select s.*, u.name as user_name, u.phone as user_phone, u.picture as user_picture from shop_orders s join users u on u.id = s.user_id where s.code = $1', [String(req.params.code).toUpperCase()]);
    if (!rows[0]) { bad(res, 'order not found', 404); return null; }
    return rows[0];
  }
  app.get('/api/admin/shop/orders/:code', admin, async (req, res) => {
    const o = await adminLoad(req, res); if (!o) return;
    const {rows: [{n}]} = await q('select count(*)::int n from shop_orders where user_id = $1', [o.user_id]);
    res.json({...o, customer_orders: n, next: NEXT[o.status], razorpay: rzpOn()});
  });

  app.patch('/api/admin/shop/orders/:code', admin, async (req, res) => {
    const o = await adminLoad(req, res); if (!o) return;
    const b = req.body || {}, patch = {};
    for (const [k, n] of [['courier', 60], ['tracking', 80], ['tracking_url', 300], ['admin_note', 1000]]) if (k in b) patch[k] = str(b[k], n);
    if (patch.tracking_url && !/^https?:\/\//.test(patch.tracking_url)) return res.status(422).json({error: 'tracking link should start with https://', fields: {tracking_url: 'start with https://'}});
    const u = await setShopStatus(o, patch, 'admin');
    res.json(u);
  });

  app.post('/api/admin/shop/orders/:code/payment-link', admin, async (req, res) => {
    const o = await adminLoad(req, res); if (!o) return;
    const url = str(req.body?.url, 300);
    if (!/^https:\/\/\S+$/.test(url)) return res.status(422).json({error: 'paste the full payment link (https://…)', fields: {payment_link: 'paste the full link'}});
    const u = await setShopStatus(o, {payment_link: url}, 'admin');
    res.json(u);
    sendMail(u.email, shopEmail('pay_link', u));
  });

  app.post('/api/admin/shop/orders/:code/payment', admin, async (req, res) => {
    const o = await adminLoad(req, res); if (!o) return;
    const action = req.body?.action;
    if (action === 'paid') return res.json(await markPaid(o, str(req.body?.reference, 80) || null, 'admin'));
    if (action === 'refunded') {
      if (o.payment_status !== 'paid') return bad(res, 'only a paid order can be refunded', 409);
      const u = await setShopStatus(o, {payment_status: 'refunded', status: o.status === 'delivered' ? 'delivered' : 'cancelled'}, 'admin');
      sendMail(u.email, shopEmail('refunded', u));
      return res.json(u);
    }
    bad(res, 'unknown action');
  });

  app.post('/api/admin/shop/orders/:code/status', admin, async (req, res) => {
    const o = await adminLoad(req, res); if (!o) return;
    const status = req.body?.status;
    if (!(NEXT[o.status] || []).includes(status)) return bad(res, `can’t move a ${o.status} order to ${status}`, 409);
    if (status === 'confirmed' && o.payment_status !== 'paid') return bad(res, 'mark the payment as received first', 422);
    if (status === 'shipped' && !o.tracking) return bad(res, 'add the courier and tracking number first', 422);
    const u = await setShopStatus(o, {status}, 'admin');
    res.json(u);
    if (['packed', 'shipped', 'delivered', 'cancelled'].includes(status) && req.body?.notify !== false) sendMail(u.email, shopEmail(status, u));
  });

  app.get('/api/admin/comments', admin, async (req, res) => {
    const f = req.query.filter;
    const where = f === 'hidden' ? 'where c.hidden' : f === 'unreplied' ? 'where c.reply is null and not c.hidden' : '';
    const {rows} = await q(`select c.*, u.name, u.email from comments c join users u on u.id = c.user_id ${where} order by c.created_at desc limit 300`);
    res.json({comments: rows.map(r => ({...r, product_name: product(r.product_id)?.name || r.product_id}))});
  });

  app.patch('/api/admin/comments/:id', admin, async (req, res) => {
    const b = req.body || {}, sets = [], vals = [req.params.id];
    if ('hidden' in b) { vals.push(!!b.hidden); sets.push(`hidden = $${vals.length}`); }
    if ('reply' in b) { vals.push(str(b.reply, 800) || null); sets.push(`reply = $${vals.length}`, 'replied_at = now()'); }
    if (!sets.length) return bad(res, 'nothing to change');
    const {rows: [c]} = await q(`update comments set ${sets.join(', ')} where id = $1 returning *`, vals);
    if (!c) return bad(res, 'comment not found', 404);
    res.json(c);
  });

  app.delete('/api/admin/comments/:id', admin, async (req, res) => {
    await q('delete from comments where id = $1', [req.params.id]);
    res.json({ok: true});
  });

  app.get('/api/admin/customers', admin, async (req, res) => {
    const term = str(req.query.q, 80).toLowerCase();
    const {rows} = await q(
      `select u.id, u.name, u.email, u.phone, u.picture, u.blocked, u.created_at, u.last_login,
         count(s.id)::int as orders, coalesce(sum(s.total) filter (where s.payment_status = 'paid'), 0)::int as spent, max(s.created_at) as last_order
       from users u left join shop_orders s on s.user_id = u.id
       ${term ? 'where lower(u.email) like $1 or lower(u.name) like $1 or u.phone like $1' : ''}
       group by u.id order by coalesce(max(s.created_at), u.created_at) desc limit 300`, term ? ['%' + term + '%'] : []);
    res.json({customers: rows});
  });

  app.get('/api/admin/customers/:id', admin, async (req, res) => {
    const {rows: [u]} = await q('select * from users where id = $1', [req.params.id]);
    if (!u) return bad(res, 'customer not found', 404);
    const {rows: addresses} = await q('select * from addresses where user_id = $1 order by is_default desc', [u.id]);
    const {rows: orders} = await q('select code, status, payment_status, total, created_at from shop_orders where user_id = $1 order by created_at desc', [u.id]);
    const {rows: comments} = await q('select id, product_id, body, rating, created_at from comments where user_id = $1 order by created_at desc', [u.id]);
    res.json({user: u, addresses, orders, comments: comments.map(c => ({...c, product_name: product(c.product_id)?.name || c.product_id}))});
  });

  app.patch('/api/admin/customers/:id', admin, async (req, res) => {
    const {rows: [u]} = await q('update users set blocked = $2 where id = $1 returning *', [req.params.id, !!req.body?.blocked]);
    if (!u) return bad(res, 'customer not found', 404);
    res.json(u);
  });



  /* ---------- messages from the website (experience notes, affirmation waitlist) → email ---------- */
  app.post('/api/messages', async (req, res) => {
    const b = req.body || {};
    if (b.website) return res.json({ok: true});              // honeypot: bots fill hidden fields
    if (!limit('msg:' + req.ip, 6, 60 * 60e3)) return bad(res, 'you’ve sent a few already — please try again in a bit', 429);
    const kind = ['waitlist', 'reserve'].includes(b.kind) ? b.kind : 'feedback';
    const m = {name: str(b.name, 80), email: str(b.email, 120).toLowerCase(), city: str(b.city, 80), mirror: str(b.mirror, 60),
      text: str(b.text, 800), line: str(b.line, 40), style: str(b.style, 20),
      phone: str(b.phone, 20), codes: str(b.codes, 300), custom: str(b.custom, 800), qty: Math.min(20, Math.max(1, parseInt(b.qty, 10) || 1))};
    const fields = {};
    if (m.name.length < 2) fields.name = 'add your name';
    if (m.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) fields.email = 'check your email address';
    if (kind === 'waitlist' && !m.email) fields.email = 'add your email so we can tell you when it drops';
    if (kind === 'feedback' && m.text.length < 3) fields.text = 'write a little something';
    if (kind === 'reserve') {
      if (!m.email) fields.email = 'add your email so we can confirm with you';
      if (m.phone.replace(/\D/g, '').length < 10) fields.phone = 'add your phone number';
      if (!m.codes && !m.custom) fields.codes = 'add sticker codes or describe what you’d like';
    }
    if (Object.keys(fields).length) return res.status(422).json({error: 'please check the highlighted fields', fields});
    const mirrorName = m.mirror === 'custom' ? 'a custom mirror' : (product(m.mirror)?.name || '');
    if (kind === 'reserve') {
      const body = [`qty: ${m.qty}`, `phone: ${m.phone}`, m.codes && `codes: ${m.codes}`, m.custom && `custom: ${m.custom}`].filter(Boolean).join('\n');
      await q('insert into messages (kind, name, email, city, mirror, body) values ($1,$2,$3,$4,$5,$6)', ['reserve', m.name, m.email, m.city || null, 'Reminder Mirror', body]);
      res.json({ok: true});
      const rows = [['name', esc(m.name)], ['phone', esc(m.phone)], ['email', esc(m.email)], ['city', esc(m.city || '—')], ['mirrors', String(m.qty)]];
      if (m.codes) rows.push(['sticker codes', `<b>${esc(m.codes)}</b>`]);
      if (m.custom) rows.push(['custom request', esc(m.custom)]);
      sendMail(env.FEEDBACK_EMAIL || env.ADMIN_EMAIL, {subject: `reminder mirror reservation · ${m.name}`, replyTo: m.email,
        html: layout({title: 'new reminder mirror reservation ✦', preheader: m.codes || m.custom.slice(0, 80), body: summaryBox(rows) + p('confirm the design and price with them, then create the order and send the payment link. reply to this email to write to them directly.')})});
      sendMail(m.email, {subject: 'your reminder mirror is reserved ✦',
        html: layout({title: 'you’re on our list ✦', preheader: 'we’ll confirm your design and price with you soon', body: p(`thank you, ${esc(m.name)}! here’s what you reserved:`) + summaryBox(rows.slice(4)) + p('we’ll confirm your design and price with you soon, then send a secure payment link. nothing to pay until then.')})});
      return;
    }
    const body = kind === 'waitlist' ? `line: “${m.line}” · style: ${m.style}` : m.text;
    await q('insert into messages (kind, name, email, city, mirror, body) values ($1,$2,$3,$4,$5,$6)', [kind, m.name, m.email || null, m.city || null, mirrorName || null, body]);
    res.json({ok: true});
    const to = env.FEEDBACK_EMAIL || env.ADMIN_EMAIL;
    const rows = [['from', esc(m.name) + (m.city ? `, ${esc(m.city)}` : '')], ['email', m.email ? esc(m.email) : '(not given)']];
    if (mirrorName) rows.push(['mirror', esc(mirrorName)]);
    const html = kind === 'waitlist'
      ? layout({title: 'new reminder mirror reservation ✦', preheader: m.line, body: summaryBox([...rows, ['their line', `“${esc(m.line)}”`], ['style', esc(m.style)]]) + p('reply to them with the price and how to order.')})
      : layout({title: 'a customer shared their experience 💛', preheader: m.text.slice(0, 80), body: p(`“${esc(m.text)}”`) + summaryBox(rows) + p(m.email ? 'reply to this email to answer them directly.' : 'they didn’t leave an email.')});
    sendMail(to, {subject: kind === 'waitlist' ? `reminder mirror reservation · ${m.name}` : `new experience note · ${m.name}`, html, replyTo: m.email || undefined});
  });

  /* ---------- products: admin-editable details ---------- */
  async function refreshOverrides() {
    const {rows} = await q('select product_id, data, updated_at from product_overrides');
    setOverrides(Object.fromEntries(rows.map(r => [r.product_id, {...r.data, updated_at: r.updated_at}])));
  }
  app.get('/api/products', (_req, res) => {
    res.set('cache-control', 'no-cache');
    res.json({overrides: overrides()});
  });
  app.get('/api/admin/products', admin, (_req, res) => {
    res.json({products: products().map(p => ({id: p.id, name: p.name, line: p.line, image: p.images?.[0] || null, price: p.price ?? null,
      available: p.available !== false, badge: p.badge || '', specs: p.specs || {}, updated_at: overrides()[p.id]?.updated_at || null}))});
  });
  const SPEC_KEYS = {size: 120, hanging: 160, weight: 60, mirror: 160, material: 240, finish: 160, care: 500};
  app.put('/api/admin/products/:id', admin, async (req, res) => {
    const id = req.params.id;
    if (!catalog().products.some(p => p.id === id)) return bad(res, 'product not found', 404);
    const b = req.body || {}, fields = {};
    let price = null;
    if (b.price !== '' && b.price != null) {
      price = Math.round(Number(String(b.price).replace(/[₹,\s]/g, '')));
      if (!Number.isFinite(price) || price < 1 || price > 1000000) fields.price = 'enter a price in rupees, e.g. 2499 (or leave it empty for “launching soon”)';
    }
    if (Object.keys(fields).length) return res.status(422).json({error: 'please check the highlighted fields', fields});
    const specs = {};
    for (const [k, n] of Object.entries(SPEC_KEYS)) specs[k] = str(b.specs?.[k], n) || null;
    const data = {price, available: price != null && b.available !== false, badge: str(b.badge, 30) || null, specs};
    await q(`insert into product_overrides (product_id, data, updated_at) values ($1, $2, now())
             on conflict (product_id) do update set data = excluded.data, updated_at = now()`, [id, JSON.stringify(data)]);
    await refreshOverrides();
    res.json({ok: true, product: product(id)});
  });

  /* ---------- emails ---------- */
  const pslug = pr => pr ? (pr.slug || String(pr.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) : '';
  function itemsLine(o) { return (o.items || []).map(i => `${i.qty} × ${i.name}${i.line ? ` (“${i.line}”, ${i.styleName || i.style})` : ''}`).join(', '); }
  function itemsTable(o) {
    const rows = (o.items || []).map(i => `<tr><td style="padding:10px 0;border-bottom:1px solid #F3E4E1"><b>${esc(i.qty)} × ${esc(i.name)}</b>${i.line ? `<br><span style="color:#4A1714;font-size:14px">line: “${esc(i.line)}” · ${esc(i.styleName || i.style)}</span>` : ''}${i.size ? `<br><span style="color:#7A7280;font-size:14px">${esc(i.size)}</span>` : ''}</td><td align="right" style="padding:10px 0;border-bottom:1px solid #F3E4E1;white-space:nowrap">${rupees(i.price * i.qty)}</td></tr>`).join('');
    const tot = `<tr><td style="padding:8px 0;color:#7A7280">shipping</td><td align="right" style="padding:8px 0">${o.shipping ? rupees(o.shipping) : 'free'}</td></tr><tr><td style="padding:8px 0"><b>total</b></td><td align="right" style="padding:8px 0"><b>${rupees(o.total)}</b></td></tr>`;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 16px;font-size:15px">${rows}${tot}</table>`;
  }
  const addr = a => esc([a.name, a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`, a.phone].filter(Boolean).join(' · '));
  function shopEmail(kind, o) {
    const link = accountLink(o.code), first = esc(String(o.address?.name || '').split(' ')[0].toLowerCase());
    const T = {
      placed: o.payment_status === 'paid' ? null : {
        subject: `order ${o.code} placed ✦`, title: `thanks for your order, ${first}!`,
        body: p(`order <b>${esc(o.code)}</b> is saved.`) + itemsTable(o) +
          p(rzpOn() ? 'if your payment didn’t go through, you can finish it any time from your orders page.' : 'we’ll email you a secure payment link shortly. your mirror goes on the making table as soon as it’s paid.'),
        cta: {label: 'view your order', href: link},
      },
      pay_link: {subject: `your payment link · ${o.code}`, title: 'ready when you are', body: p(`here’s the secure payment link for order <b>${esc(o.code)}</b> (${rupees(o.total)}).`), cta: {label: 'pay ' + rupees(o.total), href: o.payment_link}},
      confirmed: {subject: `order placed ✦ ${o.code}`, title: 'thank you — your order is in!',
        body: p(`we’ve received your payment of <b>${rupees(o.total)}</b>. your mirror is now in our making queue, and we’ll email you again when it ships.`) + itemsTable(o) + summaryBox([['delivering to', addr(o.address)]]),
        cta: {label: 'track your order', href: link}},
      packed: {subject: `packed with care · ${o.code}`, title: 'all packed up!', body: p('your mirror is made, checked and packed. it’ll be with the courier very soon.'), cta: {label: 'view your order', href: link}},
      shipped: {subject: `your mirror is on its way · ${o.code}`, title: 'it’s on the way!',
        body: p('your parcel is with the courier.') + summaryBox([['courier', esc(o.courier)], ['tracking number', esc(o.tracking)]]) + p('<b>please record a video while unboxing</b> — if anything arrives damaged, reply with it and we’ll make it right.'),
        cta: o.tracking_url ? {label: 'track the parcel', href: o.tracking_url} : {label: 'view your order', href: link}},
      delivered: {subject: `it’s home ✦ ${o.code}`, title: 'your mirror is home!',
        body: p('we hope it makes your space speak like you.') + p('<b>care tips:</b> dust gently with a soft dry brush, keep it away from water, and clean the glass with a barely damp cloth.') + p('loved it? leave a comment on the product page — it really helps a small studio.'),
        cta: {label: 'leave a comment', href: `${SITE}/products/${pslug(product(o.items?.[0]?.id))}#comments`}},
      cancelled: {subject: `order ${o.code} cancelled`, title: 'your order is cancelled', body: p(o.payment_status === 'paid' ? 'your order has been cancelled and your refund is being processed.' : 'your order has been cancelled. if this is a surprise, just reply to this email.')},
      refunded: {subject: `refund issued · ${o.code}`, title: 'your refund is on its way', body: p(`we’ve refunded ${rupees(o.total)} for order <b>${esc(o.code)}</b>. it usually reaches your account in 5–7 working days.`)},
    }[kind];
    if (!T) return null;
    return {subject: T.subject, html: layout({title: T.title, preheader: T.subject, body: T.body, cta: T.cta})};
  }

  return {currentUser, refreshOverrides};
}
