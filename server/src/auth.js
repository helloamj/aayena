/* Google sign-in: the browser gets an ID token from Google, we verify its
   signature against Google's public keys, then issue our own session token. */
import crypto from 'node:crypto';

const env = process.env;
const ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
let keys = {at: 0, jwks: []};

async function googleKeys() {
  if (Date.now() - keys.at < 6 * 3600e3 && keys.jwks.length) return keys.jwks;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('could not reach Google');
  keys = {at: Date.now(), jwks: (await r.json()).keys || []};
  return keys.jwks;
}
const b64json = s => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));

export async function verifyGoogle(idToken) {
  const clientIds = (env.GOOGLE_CLIENT_ID || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!clientIds.length) throw Object.assign(new Error('Google sign-in isn’t set up yet'), {status: 503});
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw Object.assign(new Error('invalid sign-in'), {status: 401});
  const [h, p, sig] = parts;
  const head = b64json(h), claims = b64json(p);
  if (head.alg !== 'RS256') throw Object.assign(new Error('invalid sign-in'), {status: 401});
  let jwk = (await googleKeys()).find(k => k.kid === head.kid);
  if (!jwk) { keys.at = 0; jwk = (await googleKeys()).find(k => k.kid === head.kid); }
  if (!jwk) throw Object.assign(new Error('invalid sign-in'), {status: 401});
  const ok = crypto.verify('RSA-SHA256', Buffer.from(`${h}.${p}`), crypto.createPublicKey({key: jwk, format: 'jwk'}), Buffer.from(sig, 'base64url'));
  const t = Date.now() / 1000;
  if (!ok || !ISSUERS.has(claims.iss) || !clientIds.includes(claims.aud) || !(claims.exp > t - 60)) {
    throw Object.assign(new Error('sign-in expired — please try again'), {status: 401});
  }
  if (!claims.email || claims.email_verified === false) throw Object.assign(new Error('your Google email isn’t verified'), {status: 401});
  return {sub: claims.sub, email: String(claims.email).toLowerCase(), name: claims.name || '', picture: claims.picture || ''};
}

/* ---------- our session tokens: u.<userId>.<exp>.<hmac> ---------- */
const SECRET = env.SESSION_SECRET || env.ADMIN_SECRET || env.ADMIN_PASSWORD || crypto.randomBytes(32).toString('hex');
const sign = s => crypto.createHmac('sha256', 'user:' + SECRET).update(s).digest('base64url');
const eq = (a, b) => { const A = Buffer.from(String(a)), B = Buffer.from(String(b)); return A.length === B.length && crypto.timingSafeEqual(A, B); };

export function issueSession(userId) {
  const body = `u.${userId}.${Date.now() + 60 * 864e5}`;
  return `${body}.${sign(body)}`;
}
export function readSession(tok) {
  const [u, id, exp, sig] = String(tok || '').split('.');
  if (u !== 'u' || !sig || !(+exp > Date.now()) || !eq(sig, sign(`${u}.${id}.${exp}`))) return null;
  return Number(id) || null;
}
