import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import {q, migrate} from './db.js';
import {customerEmail, sendMail, notifyAdmin, rupees} from './notify.js';
import {mountShop} from './shop.js';

const env = process.env;
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

/* ---------- CORS: only the site may call the API ---------- */
const origins = (env.CORS_ORIGINS || env.SITE_URL || '*').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
app.use(cors({
  origin: (o, cb) => cb(null, !o || origins.includes('*') || origins.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o)),
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['content-type', 'authorization'],
}));
/* ---------- security headers on every API reply ---------- */
app.use((_req, res, next) => {
  res.set({'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer'});
  next();
});

/* ---------- request bodies: only the custom-order form may send photos (up to 4 × 3 MB) ---------- */
const keepRaw = (req, _res, buf) => { if (req.originalUrl.startsWith('/api/razorpay/')) req.rawBody = buf; };
const bigJson = express.json({limit: '14mb', verify: keepRaw});
const smallJson = express.json({limit: '200kb', verify: keepRaw});
app.use((req, res, next) => (req.method === 'POST' && req.path === '/api/orders' ? bigJson : smallJson)(req, res, next));

/* ---------- statuses ---------- */
export const STATUSES = ['new', 'no_answer', 'call_done', 'design_sent', 'changes_requested', 'confirmed', 'paid', 'making', 'shipped', 'delivered', 'cancelled'];
const EMAIL_ON = new Set(['no_answer', 'design_sent', 'confirmed', 'paid', 'making', 'shipped', 'delivered', 'cancelled']);

/* ---------- helpers ---------- */
const bad = (res, msg, code = 400) => res.status(code).json({error: msg});
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const now = () => new Date().toISOString();
const token = () => crypto.randomBytes(18).toString('base64url');
const safeEq = (a, b) => { const A = Buffer.from(String(a)), B = Buffer.from(String(b)); return A.length === B.length && crypto.timingSafeEqual(A, B); };

const hits = new Map();
function limit(key, max, windowMs) {
  const t = Date.now(), arr = (hits.get(key) || []).filter(x => t - x < windowMs);
  arr.push(t); hits.set(key, arr);
  return arr.length <= max;
}
// forget visitors with no activity in the last day, so the rate-limit memory doesn't keep growing
setInterval(() => { const t = Date.now(); for (const [k, arr] of hits) if (!arr.length || t - arr[arr.length - 1] > 864e5) hits.delete(k); }, 30 * 60e3).unref();

async function load(code) {
  const {rows} = await q('select * from orders where code = $1', [String(code).toUpperCase()]);
  return rows[0] || null;
}
async function loadForCustomer(req, res) {
  const o = await load(req.params.code);
  if (!o || !safeEq(o.token, req.query.t || req.body?.t || '')) { bad(res, 'order not found', 404); return null; }
  return o;
}
async function setStatus(o, status, by, extra = {}) {
  const history = [...(o.history || []), {status, at: now(), by}];
  const sets = ['status = $2', 'history = $3', 'updated_at = now()'];
  const vals = [o.id, status, JSON.stringify(history)];
  for (const [k, v] of Object.entries(extra)) { vals.push(v); sets.push(`${k} = $${vals.length}`); }
  const {rows} = await q(`update orders set ${sets.join(', ')} where id = $1 returning *`, vals);
  return rows[0];
}
function publicView(o, imageIds) {
  const showDesign = ['design_sent', 'changes_requested', 'confirmed', 'paid', 'making', 'shipped', 'delivered'].includes(o.status);
  return {
    code: o.code, status: o.status, created_at: o.created_at,
    name: o.name, city: o.city, call_slot: o.call_slot, call_days: o.call_days,
    items: o.items, notes: o.notes, is_gift: o.is_gift,
    history: (o.history || []).map(h => ({status: h.status, at: h.at})),
    design: showDesign ? {checklist: o.checklist, final_price: o.final_price, delivery_date: o.delivery_date, design_note: o.design_note} : null,
    change_note: o.change_note,
    shipping: ['shipped', 'delivered'].includes(o.status) ? {courier: o.courier, tracking: o.tracking, tracking_url: o.tracking_url} : null,
    images: imageIds,
  };
}

/* ---------- validation ---------- */
const PHONE = /^(\+?91[\s-]?)?[6-9]\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PIN = /^[1-9]\d{5}$/;
const IMG = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

function validateOrder(b) {
  const o = {
    name: str(b.name, 80), phone: str(b.phone, 20).replace(/[\s-]/g, ''), email: str(b.email, 120).toLowerCase(),
    address: str(b.address, 400), city: str(b.city, 80), pincode: str(b.pincode, 6),
    call_slot: str(b.call_slot, 40), call_days: str(b.call_days, 60), notes: str(b.notes, 600), is_gift: !!b.is_gift,
  };
  const errors = {};
  if (o.name.length < 2) errors.name = 'add your name';
  if (!PHONE.test(o.phone)) errors.phone = 'add a valid 10-digit mobile number';
  if (!EMAIL.test(o.email)) errors.email = 'add a valid email';
  if (o.address.length < 8) errors.address = 'add your full address';
  if (o.city.length < 2) errors.city = 'add your city';
  if (!PIN.test(o.pincode)) errors.pincode = 'add a 6-digit PIN code';
  const items = Array.isArray(b.items) ? b.items.slice(0, 20) : [];
  o.items = items.map(i => ({
    id: str(i.id, 40), name: str(i.name, 80),
    qty: Math.min(20, Math.max(1, parseInt(i.qty, 10) || 1)),
    price: Number.isFinite(+i.price) && +i.price > 0 ? Math.round(+i.price) : null,
    note: str(i.note, 400),
  })).filter(i => i.name);
  if (!o.items.length) errors.items = 'your bag is empty';
  const images = (Array.isArray(b.images) ? b.images : []).slice(0, 4).map(d => IMG.exec(String(d))).filter(Boolean)
    .map(m => ({mime: m[1], data: Buffer.from(m[2], 'base64')})).filter(i => i.data.length <= 3 * 1024 * 1024);
  return {o, images, errors};
}

/* ---------- public routes ---------- */
app.get('/health', async (_req, res) => {
  try { await q('select 1'); res.json({ok: true}); } catch (e) { res.status(500).json({ok: false}); }
});

app.post('/api/orders', async (req, res) => {
  if (req.body?.website) return res.json({code: 'AYN-0000', token: 'x'}); // honeypot
  if (!limit('order:' + req.ip, 8, 60 * 60 * 1000)) return bad(res, 'too many orders from this connection — please try again later', 429);
  const {o, images, errors} = validateOrder(req.body || {});
  if (Object.keys(errors).length) return res.status(422).json({error: 'please check the highlighted fields', fields: errors});
  const {rows: [{nextval}]} = await q("select nextval('order_code_seq')");
  const code = 'AYN-' + nextval, tok = token();
  const who = await shop.currentUser(req);
  const history = JSON.stringify([{status: 'new', at: now(), by: 'customer'}]);
  const {rows: [saved]} = await q(
    `insert into orders (code, token, name, phone, email, address, city, pincode, call_slot, call_days, items, notes, is_gift, history, user_id)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) returning *`,
    [code, tok, o.name, o.phone, o.email, o.address, o.city, o.pincode, o.call_slot, o.call_days, JSON.stringify(o.items), o.notes, o.is_gift, history, who?.id || null]);
  for (const img of images) await q('insert into order_images (order_id, mime, data) values ($1,$2,$3)', [saved.id, img.mime, img.data]);

  res.status(201).json({code, token: tok});

  const est = o.items.reduce((s, i) => s + (i.price || 0) * i.qty, 0);
  sendMail(saved.email, customerEmail('received', saved));
  notifyAdmin(`new custom request ${code} ✦ ${o.name}`, [
    `${o.items.map(i => `${i.qty} × ${i.name}${i.note ? ` (${i.note})` : ''}`).join('; ')}`,
    `estimate: ${est ? 'from ' + rupees(est) : 'price on call'}`,
    `call: ${o.phone} · ${o.call_slot || 'any time'}${o.call_days ? ', ' + o.call_days : ''}`,
    `${o.city} ${o.pincode}${o.is_gift ? ' · gift' : ''}${images.length ? ` · ${images.length} reference photo(s)` : ''}`,
    o.notes ? `notes: ${o.notes}` : '',
  ].filter(Boolean), saved);
});

app.get('/api/orders/:code', async (req, res) => {
  const o = await loadForCustomer(req, res); if (!o) return;
  const {rows} = await q('select id from order_images where order_id = $1 order by id', [o.id]);
  res.json(publicView(o, rows.map(r => r.id)));
});

app.get('/api/orders/:code/images/:id', async (req, res) => {
  const o = await loadForCustomer(req, res); if (!o) return;
  const {rows} = await q('select mime, data from order_images where id = $1 and order_id = $2', [req.params.id, o.id]);
  if (!rows[0]) return bad(res, 'not found', 404);
  res.set('content-type', rows[0].mime).set('cache-control', 'private, max-age=86400').send(rows[0].data);
});

app.post('/api/orders/:code/approve', async (req, res) => {
  const o = await loadForCustomer(req, res); if (!o) return;
  if (o.status !== 'design_sent') return bad(res, 'there’s no design waiting for approval right now', 409);
  const u = await setStatus(o, 'confirmed', 'customer', {change_note: null});
  res.json({status: u.status});
  sendMail(u.email, customerEmail('confirmed', u));
  notifyAdmin(`${u.code} approved the design ✦`, [`${u.name} approved. final price ${rupees(u.final_price)}. share payment details next.`], u);
});

app.post('/api/orders/:code/changes', async (req, res) => {
  const o = await loadForCustomer(req, res); if (!o) return;
  if (o.status !== 'design_sent') return bad(res, 'there’s no design waiting for approval right now', 409);
  const note = str(req.body?.note, 600);
  if (note.length < 3) return res.status(422).json({error: 'tell us what should change', fields: {note: 'tell us what should change'}});
  const u = await setStatus(o, 'changes_requested', 'customer', {change_note: note});
  res.json({status: u.status});
  notifyAdmin(`${u.code} asked for changes`, [`${u.name}: “${note}”`, `call back: ${u.phone}`], u);
});

app.post('/api/orders/:code/reschedule', async (req, res) => {
  const o = await loadForCustomer(req, res); if (!o) return;
  if (!['new', 'no_answer'].includes(o.status)) return bad(res, 'your call is already done', 409);
  const call_slot = str(req.body?.call_slot, 40), call_days = str(req.body?.call_days, 60);
  if (!call_slot) return res.status(422).json({error: 'pick a time', fields: {call_slot: 'pick a time'}});
  const u = await setStatus(o, 'new', 'customer', {call_slot, call_days});
  res.json({status: u.status});
  notifyAdmin(`${u.code} picked a new call time`, [`${u.name}: ${call_slot}${call_days ? ', ' + call_days : ''}`, `phone: ${u.phone}`], u);
});

/* ---------- admin auth (one shared password, signed token) ---------- */
const SECRET = env.ADMIN_SECRET || env.ADMIN_PASSWORD || crypto.randomBytes(32).toString('hex');
const sign = data => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
function issue() { const exp = Date.now() + 7 * 864e5; const body = `admin.${exp}`; return `${body}.${sign(body)}`; }
function verify(t) {
  const [a, exp, sig] = String(t || '').split('.');
  return a === 'admin' && +exp > Date.now() && sig && safeEq(sig, sign(`${a}.${exp}`));
}
/* reference photos open in a new tab, so they can't send the login header: each photo gets its own
   short-lived signed link instead of putting the admin login key in the address */
const signImg = id => { const exp = Date.now() + 60 * 60e3; return `${exp}.${sign(`img.${id}.${exp}`)}`; };
const verifyImg = (id, s) => { const [exp, sig] = String(s || '').split('.'); return +exp > Date.now() && !!sig && safeEq(sig, sign(`img.${id}.${exp}`)); };
app.post('/api/admin/login', (req, res) => {
  if (!limit('login:' + req.ip, 10, 15 * 60 * 1000)) return bad(res, 'too many attempts, try again in a few minutes', 429);
  if (!env.ADMIN_PASSWORD) return bad(res, 'admin password is not set on the server', 503);
  if (!safeEq(str(req.body?.password, 200), env.ADMIN_PASSWORD)) return bad(res, 'wrong password', 401);
  res.json({token: issue()});
});
const admin = (req, res, next) => verify((req.get('authorization') || '').replace(/^Bearer /, '')) ? next() : bad(res, 'please log in again', 401);

app.get('/api/admin/orders', admin, async (req, res) => {
  const st = STATUSES.includes(req.query.status) ? req.query.status : null;
  const {rows} = await q(
    `select code, status, name, phone, city, items, final_price, call_slot, call_days, created_at, updated_at
     from orders ${st ? 'where status = $1' : ''} order by created_at desc limit 300`, st ? [st] : []);
  const {rows: counts} = await q('select status, count(*)::int as n from orders group by status');
  res.json({orders: rows, counts: Object.fromEntries(counts.map(c => [c.status, c.n]))});
});

app.get('/api/admin/orders/:code', admin, async (req, res) => {
  const o = await load(req.params.code); if (!o) return bad(res, 'order not found', 404);
  const {rows} = await q('select id from order_images where order_id = $1 order by id', [o.id]);
  const {token: _t, ...rest} = o;
  res.json({...rest, images: rows.map(r => r.id), image_sig: Object.fromEntries(rows.map(r => [r.id, signImg(r.id)]))});
});

app.get('/api/admin/images/:id', async (req, res) => {
  // ?s= is the per-photo link; ?k= (the admin login key) still works for pages loaded before this change
  if (!verifyImg(req.params.id, req.query.s) && !verify(req.query.k)) return bad(res, 'please log in again', 401);
  const {rows} = await q('select mime, data from order_images where id = $1', [req.params.id]);
  if (!rows[0]) return bad(res, 'not found', 404);
  res.set('content-type', rows[0].mime).set('cache-control', 'private, max-age=86400').send(rows[0].data);
});

const CHECK_KEYS = ['mirror', 'size', 'shape', 'colours', 'trim', 'personal', 'gift', 'deadline', 'extra', 'call_notes'];
app.patch('/api/admin/orders/:code', admin, async (req, res) => {
  const o = await load(req.params.code); if (!o) return bad(res, 'order not found', 404);
  const b = req.body || {};
  const checklist = {...(o.checklist || {})};
  if (b.checklist && typeof b.checklist === 'object') for (const k of CHECK_KEYS) if (k in b.checklist) checklist[k] = str(b.checklist[k], 600);
  const price = b.final_price === '' || b.final_price == null ? o.final_price : Math.max(0, Math.round(+b.final_price)) || null;
  const {rows: [u]} = await q(
    `update orders set checklist = $2, final_price = $3, delivery_date = $4, design_note = $5, courier = $6, tracking = $7, tracking_url = $8, updated_at = now()
     where id = $1 returning *`,
    [o.id, JSON.stringify(checklist), price,
      'delivery_date' in b ? str(b.delivery_date, 60) : o.delivery_date,
      'design_note' in b ? str(b.design_note, 800) : o.design_note,
      'courier' in b ? str(b.courier, 60) : o.courier,
      'tracking' in b ? str(b.tracking, 80) : o.tracking,
      'tracking_url' in b ? str(b.tracking_url, 300) : o.tracking_url]);
  const {token: _t, ...rest} = u;
  res.json(rest);
});

app.post('/api/admin/orders/:code/status', admin, async (req, res) => {
  const o = await load(req.params.code); if (!o) return bad(res, 'order not found', 404);
  const status = req.body?.status;
  if (!STATUSES.includes(status)) return bad(res, 'unknown status');
  if (status === 'design_sent') {
    const c = o.checklist || {};
    if (!o.final_price || !o.delivery_date) return bad(res, 'add the final price and ready-by date before sending the design', 422);
    if (!c.mirror && !c.size && !c.colours) return bad(res, 'fill in the call checklist before sending the design', 422);
  }
  if (status === 'shipped' && !o.tracking) return bad(res, 'add the courier and tracking number first', 422);
  const u = await setStatus(o, status, 'admin');
  const {token: _t, ...rest} = u;
  res.json(rest);
  if (EMAIL_ON.has(status) && req.body?.notify !== false) sendMail(u.email, customerEmail(status, u));
});

/* ---------- shop ---------- */
const shop = mountShop(app, {admin, limit, bad, str});

/* ---------- errors ---------- */
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.too.large') return bad(res, 'those photos are too large — try fewer or smaller ones', 413);
  console.error(err);
  bad(res, 'something went wrong on our side — please try again', 500);
});

const port = Number(env.PORT || 8787);
migrate()
  .then(() => shop.refreshOverrides())
  .then(() => app.listen(port, () => console.log(`[api] listening on :${port}`)))
  .catch(e => { console.error('[db] migration failed:', e.message); process.exit(1); });
