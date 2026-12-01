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

export const product = id => catalog().products.find(p => p.id === id) || null;
export const buyable = p => !!p && Number.isFinite(p.price) && p.price > 0 && p.available !== false;

export function shipping(subtotal) {
  const s = catalog().shop || {};
  const fee = Number.isFinite(s.shippingFee) ? s.shippingFee : 0;
  if (Number.isFinite(s.freeShippingAbove) && subtotal >= s.freeShippingAbove) return 0;
  return fee;
}
