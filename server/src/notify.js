import nodemailer from 'nodemailer';

const env = process.env;
const SITE = (env.SITE_URL || 'http://localhost:8765').replace(/\/$/, '');
const BRAND = '#4A1714', CREAM = '#FBF6F0', BLUSH = '#F3E4E1';

let transport = null;
// Resend over HTTPS (works on hosts that block SMTP ports, like Render's free plan)
const RESEND_KEY = env.RESEND_API_KEY || (/resend\.com$/.test(env.SMTP_HOST || '') ? env.SMTP_PASS : '');
if (RESEND_KEY) {
  transport = {sendMail: async m => {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: {authorization: `Bearer ${RESEND_KEY}`, 'content-type': 'application/json'},
      body: JSON.stringify({from: m.from, to: [m.to], subject: m.subject, html: m.html, ...(m.replyTo ? {reply_to: m.replyTo} : {})}),
    });
    if (!r.ok) throw new Error(`resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
  }};
  console.log('[mail] sending via Resend API');
} else if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
  transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 465),
    secure: Number(env.SMTP_PORT || 465) === 465,
    auth: {user: env.SMTP_USER, pass: env.SMTP_PASS},
  });
} else {
  console.warn('[mail] SMTP_* not set — emails are logged instead of sent.');
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const rupees = n => (n == null || n === '' ? '' : '₹' + Number(n).toLocaleString('en-IN'));
export const orderLink = o => `${SITE}/order.html?o=${encodeURIComponent(o.code)}&t=${encodeURIComponent(o.token)}`;
export const adminLink = o => `${SITE}/admin.html#${encodeURIComponent(o.code)}`;

/* ---------- email layout in the site's look ---------- */
export function layout({title, preheader = '', body, cta}) {
  return `<!doctype html><html><body style="margin:0;background:${CREAM};font-family:Helvetica,Arial,sans-serif;color:#1E1B26">
  <span style="display:none;opacity:0;font-size:1px">${esc(preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM}"><tr><td align="center" style="padding:24px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:22px;overflow:hidden">
    <tr><td style="background:${BRAND};padding:20px 28px;color:${CREAM};font-family:Georgia,serif;font-size:28px;font-style:italic">aayena</td></tr>
    <tr><td style="height:10px;background:repeating-linear-gradient(90deg,${BRAND} 0 18px,#B5D0F3 18px 36px);background-color:#B5D0F3"></td></tr>
    <tr><td style="padding:28px 28px 8px">
      <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-size:28px;line-height:1.15;color:${BRAND};font-weight:700">${title}</h1>
      ${body}
      ${cta ? `<p style="margin:26px 0 8px"><a href="${cta.href}" style="display:inline-block;background:${BRAND};color:${CREAM};text-decoration:none;padding:14px 26px;border-radius:999px;font-weight:bold;font-size:15px">${esc(cta.label)}</a></p>` : ''}
    </td></tr>
    <tr><td style="padding:18px 28px 26px;font-size:13px;color:#7A7280;line-height:1.5">made by hand, made for you · <a href="https://instagram.com/${esc(env.INSTAGRAM || 'theaayena')}" style="color:${BRAND}">@${esc(env.INSTAGRAM || 'theaayena')}</a><br>reply to this email if anything looks off.</td></tr>
  </table></td></tr></table></body></html>`;
}
export const p = t => `<p style="margin:0 0 12px;font-size:16px;line-height:1.6">${t}</p>`;

function itemsTable(o) {
  const rows = (o.items || []).map(i => `<tr><td style="padding:10px 0;border-bottom:1px solid ${BLUSH}"><b>${esc(i.qty)} × ${esc(i.name)}</b>${i.note ? `<br><span style="color:#7A7280;font-size:14px">${esc(i.note)}</span>` : ''}</td><td align="right" style="padding:10px 0;border-bottom:1px solid ${BLUSH};white-space:nowrap">${i.price ? 'from ' + rupees(i.price * i.qty) : 'price on call'}</td></tr>`).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 16px;font-size:15px">${rows}</table>`;
}
export function summaryBox(rows) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BLUSH};border-radius:14px;margin:6px 0 14px">${rows.filter(r => r[1]).map(([k, v]) => `<tr><td style="padding:10px 16px;font-size:14px;color:#4A4552;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:10px 16px;font-size:15px;color:#1E1B26">${v}</td></tr>`).join('')}</table>`;
}

/* ---------- customer emails, one per status ---------- */
export function customerEmail(kind, o) {
  const link = orderLink(o);
  const first = esc(String(o.name).split(' ')[0].toLowerCase());
  const T = {
    received: {
      subject: `custom request ${o.code} received ✦`,
      title: `we got your custom request, ${first}!`,
      body: p(`order <b>${esc(o.code)}</b> is in. we’ll <b>call you within 24 hours</b>${o.call_slot ? ` (you picked <b>${esc(o.call_slot)}</b>${o.call_days ? `, ${esc(o.call_days)}` : ''})` : ''} to get every detail exactly right.`) + itemsTable(o) + p('no payment yet — we confirm everything with you first.'),
      cta: {label: 'track your order', href: link},
    },
    no_answer: {
      subject: `we tried calling you · ${o.code}`,
      title: 'we missed you!',
      body: p(`we tried calling about order <b>${esc(o.code)}</b> but couldn’t reach you. pick a time that works better and we’ll call again.`),
      cta: {label: 'pick a new call time', href: link + '#reschedule'},
    },
    design_sent: {
      subject: `your design is ready to approve · ${o.code}`,
      title: 'here’s your mirror, on paper ✦',
      body: p('this is everything we noted on our call. please read it carefully — we only start making once you approve.') +
        summaryBox(checklistRows(o)) +
        summaryBox([['final price', rupees(o.final_price)], ['ready by', esc(o.delivery_date)], ['a note from us', esc(o.design_note)]]),
      cta: {label: 'review & approve', href: link + '#design'},
    },
    confirmed: {
      subject: `you’re confirmed ✦ ${o.code}`,
      title: 'design approved!',
      body: p(`thank you for approving your design. we’ll share payment details with you shortly, and your mirror goes on the making table right after.`) + summaryBox([['final price', rupees(o.final_price)], ['ready by', esc(o.delivery_date)]]),
      cta: {label: 'view your order', href: link},
    },
    paid: {
      subject: `payment received · ${o.code}`,
      title: 'payment received, thank you!',
      body: p('your mirror is next in line. we’ll let you know the moment we start making it.'),
      cta: {label: 'view your order', href: link},
    },
    making: {
      subject: `your mirror is on the making table ✦ ${o.code}`,
      title: 'we’ve started making it!',
      body: p('your mirror is being hand-built right now, one piece at a time.'),
      cta: {label: 'follow along', href: link},
    },
    shipped: {
      subject: `your mirror is on its way · ${o.code}`,
      title: 'it’s on the way!',
      body: p('your mirror is packed with care and handed to the courier.') + summaryBox([['courier', esc(o.courier)], ['tracking number', esc(o.tracking)]]) +
        p('<b>please record a video while unboxing</b> — if anything arrived damaged, reply with it and we’ll make it right.'),
      cta: o.tracking_url ? {label: 'track the parcel', href: o.tracking_url} : {label: 'view your order', href: link},
    },
    delivered: {
      subject: `it’s home ✦ ${o.code}`,
      title: 'your mirror is home!',
      body: p('we hope it makes your space speak like you.') +
        p('<b>care tips:</b> dust gently with a soft dry brush, keep it away from direct water, and clean the glass with a barely damp cloth.') +
        p(`we’d love to see it on your wall — tag <b>@${esc(env.INSTAGRAM || 'theaayena')}</b> and tell us how it feels.`),
      cta: {label: 'leave us a note', href: `${SITE}/index.html#reviews`},
    },
    cancelled: {
      subject: `order ${o.code} cancelled`,
      title: 'your order is cancelled',
      body: p('your order has been cancelled. if this is a surprise, just reply to this email and we’ll sort it out.'),
    },
  }[kind];
  if (!T) return null;
  return {subject: T.subject, html: layout({title: T.title, preheader: T.subject, body: T.body, cta: T.cta})};
}

export function checklistRows(o) {
  const c = o.checklist || {};
  return [
    ['mirror', esc(c.mirror)], ['size', esc(c.size)], ['shape', esc(c.shape)], ['colours', esc(c.colours)],
    ['trinkets / trim', esc(c.trim)], ['personalisation', c.personal ? `<b>“${esc(c.personal)}”</b>` : ''],
    ['gift', esc(c.gift)], ['needed by', esc(c.deadline)], ['other details', esc(c.extra)],
  ];
}

/* ---------- sending ---------- */
export async function sendMail(to, msg) {
  if (!msg || !to) return;
  if (!transport) { console.log(`[mail:dev] to=${to} subject="${msg.subject}"`); return; }
  try {
    await transport.sendMail({from: env.MAIL_FROM || env.SMTP_USER, to, subject: msg.subject, html: msg.html, replyTo: msg.replyTo || env.REPLY_TO || env.ADMIN_EMAIL || undefined});
    console.log(`[mail] sent "${msg.subject}" to ${to}`);
  } catch (e) { console.error('[mail] failed:', e.message); }
}

export async function notifyAdmin(subject, lines, o) {
  const text = [subject, ...lines, o ? adminLink(o) : ''].filter(Boolean).join('\n');
  const jobs = [];
  if (env.ADMIN_EMAIL) {
    jobs.push(sendMail(env.ADMIN_EMAIL, {subject, html: layout({title: esc(subject), body: lines.map(l => p(esc(l))).join(''), cta: o ? {label: 'open in admin', href: adminLink(o)} : null})}));
  }
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: {'content-type': 'application/json'},
      body: JSON.stringify({chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true}),
    }).catch(e => console.error('[telegram] failed:', e.message)));
  }
  if (!jobs.length) console.log('[admin:dev]', text.replace(/\n/g, ' | '));
  await Promise.all(jobs);
}
