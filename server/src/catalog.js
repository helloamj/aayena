/* The server prices every order from the same assets/data.js the website shows,
   so there is one place to edit products and the browser can't change a price. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(here, '../../assets/data.js');

let cache = null, mtime = 0;
export function catalog() {
  try {
    const st = fs.statSync(FILE);
    if (!cache || st.mtimeMs !== mtime) {
      const sandbox = {window: {}};
      vm.runInNewContext(fs.readFileSync(FILE, 'utf8'), sandbox, {timeout: 500});
      cache = sandbox.window.AAYENA; mtime = st.mtimeMs;
    }
  } catch (e) {
    console.error('[catalog] could not read assets/data.js:', e.message);
    if (!cache) cache = {products: [], shop: {}};
  }
  return cache;
}

/* Admin edits (price, details, availability) stored in the database, merged on top of data.js. */
let OV = {};
export const setOverrides = map => { OV = map || {}; };
export const overrides = () => OV;
export function mergeProduct(base, ov) {
  if (!ov) return base;
  const out = {...base, specs: {...(base.specs || {}), ...(ov.specs || {})}};
  if ('price' in ov) out.price = ov.price;
  if ('available' in ov) out.available = ov.available;
  if ('badge' in ov) out.badge = ov.badge;
  return out;
}
export const product = id => { const b = catalog().products.find(p => p.id === id) || (catalog().hiddenProducts || []).find(p => p.id === id); return b ? mergeProduct(b, OV[id]) : null; };
export const products = () => catalog().products.map(p => mergeProduct(p, OV[p.id]));
export const buyable = p => !!p && Number.isFinite(p.price) && p.price > 0 && p.available !== false;

/* Shipping for an order: the flat shop.shippingFee (if any), plus each product's own ship: {fee, per, max?, rideAlong?}:
   ₹fee for every parcel, with up to `per` mirrors in a parcel (3 Red Flags at {fee: 200, per: 2} = ₹400),
   never more than ₹max for that product, and nothing at all for a rideAlong product when the order also has a
   product that isn't rideAlong (a Reminder Mirror ships inside the Red Flag's parcel).
   SHIP_RULES is the version of this rule; /api/auth/config reports it so checkout shows the same sum.
   assets/app.js shipCost() does the same sum for the bag and checkout. */
export const SHIP_RULES = 2;
export function shipping(items, subtotal) {
  const s = catalog().shop || {};
  if (Number.isFinite(s.freeShippingAbove) && subtotal >= s.freeShippingAbove) return 0;
  const qty = new Map();
  for (const i of items || []) qty.set(i.id, (qty.get(i.id) || 0) + i.qty);
  const rule = id => { const r = product(id)?.ship; return r && Number.isFinite(r.fee) && r.fee > 0 ? r : null; };
  const hasMain = [...qty.keys()].some(id => rule(id) && !rule(id).rideAlong);
  let total = Number.isFinite(s.shippingFee) ? s.shippingFee : 0;
  for (const [id, n] of qty) {
    const r = rule(id);
    if (!r || (r.rideAlong && hasMain)) continue;
    const cost = Math.ceil(n / Math.max(1, r.per || 1)) * r.fee;
    total += Number.isFinite(r.max) ? Math.min(cost, r.max) : cost;
  }
  return total;
}
