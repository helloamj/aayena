(() => {
const {D, $, fmt, esc, byId, card, waLink, igLink, pUrl, reduce, affirmBuilder} = window.Aayena;

/* band: "for the dreamers" style marquee with little brand stickers */
const icons = [
  '<img class="b-ico" src="img/swan.png" alt="">',
  '<span class="b-mirror"></span>',
  '<svg class="b-ico" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.3C1.4 8.3 3.6 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.4 0 5.6 3.3 4.3 6.7C19.5 16.4 12 21 12 21z" fill="#4A1714"/></svg>',
  '<svg class="b-ico" viewBox="0 0 24 24"><path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8z" fill="#4A1714"/></svg>',
];
const words = ['for the dreamers', 'made by hand', 'for your space', 'made with love'];
$('#band').innerHTML = words.map((w, i) => `<span class="b-word">${w}</span>${icons[i % icons.length]}`).join('').repeat(4);

/* positioning section: tap a sticker for a reminder */
const OX = '#4A1714', INK = '#2E0D0B', PK = '#F3C9CF', CR = '#FBF6F0';
const mirrorSVG = `<svg viewBox="0 0 120 120"><defs><radialGradient id="mg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#e3eef4"/><stop offset="1" stop-color="#93b2c4"/></radialGradient></defs>
  <circle cx="60" cy="60" r="44" fill="url(#mg)" stroke="${INK}" stroke-width="4"/>
  ${[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2, x = 60 + Math.cos(a) * 46, y = 60 + Math.sin(a) * 46, c = ['#F06A9B', '#F5A54A', '#fff', '#E8414E'][i % 4];
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="5" ry="8" transform="rotate(${r}) translate(0 -6)" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join('')}<circle r="3.5" fill="#F7D24B" stroke="${INK}" stroke-width="1.5"/></g>`; }).join('')}
  <path d="M42 46q8-10 20-11" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/></svg>`;
const bowSVG = `<svg viewBox="0 0 120 90"><path d="M60 45C40 15 8 12 10 40s34 22 50 5zM60 45c20-30 52-33 50-5s-34 22-50 5z" fill="${PK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M52 48l-14 36 12-4 6 8 4-38zM68 48l14 36-12-4-6 8-4-38z" fill="${PK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="60" cy="45" r="9" fill="${OX}" stroke="${INK}" stroke-width="4"/>${[22, 32, 88, 98].map((x, i) => `<circle cx="${x}" cy="${i % 3 ? 36 : 30}" r="3.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`).join('')}</svg>`;
const starSVG = `<svg viewBox="0 0 120 120"><path d="M60 6l14 36 38 2-30 24 11 38-33-22-33 22 11-38L8 44l38-2z" fill="${OX}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <text x="60" y="73" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="700" font-size="24" fill="${CR}" transform="rotate(-12 60 66)">2027</text></svg>`;
const heartSVG = `<svg viewBox="0 0 120 110"><path d="M60 100S12 70 10 38C8 18 24 8 38 10c10 1 17 8 22 16 5-8 12-15 22-16 14-2 30 8 28 28-2 32-50 62-50 62z" fill="#E8414E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M28 34q4-12 16-12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".85"/></svg>`;
const lipSVG = `<svg viewBox="0 0 70 130"><rect x="14" y="62" width="42" height="62" rx="6" fill="${OX}" stroke="${INK}" stroke-width="4"/><rect x="10" y="56" width="50" height="14" rx="4" fill="#D9B46A" stroke="${INK}" stroke-width="4"/>
  <path d="M20 56V30q0-6 6-10l22-14v50z" fill="#E8414E" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
const sparkSVG = `<svg viewBox="0 0 100 100"><path d="M50 4c4 26 20 42 46 46-26 4-42 20-46 46-4-26-20-42-46-46 26-4 42-20 46-46z" fill="#F7D24B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
const signHTML = `<span class="st-sign"><b>aayena ave.</b><small>speak like you</small></span>`;
const swanHTML = `<span class="st-swan"><img src="img/swan.png" alt=""></span>`;
const stickers = [
  {html: mirrorSVG, cls: 's-mirror', note: 'you look like someone who’s figuring it out.'},
  {html: bowSVG, cls: 's-bow', note: 'soft, not small.'},
  {html: starSVG, cls: 's-star', note: 'this is your year. say it out loud.'},
  {html: heartSVG, cls: 's-heart', note: 'proud of you, btw.'},
  {html: signHTML, cls: 's-sign', note: 'your space, your rules.'},
  {html: lipSVG, cls: 's-lip', note: 'main character, obviously.'},
  {html: swanHTML, cls: 's-swan', note: 'you’re allowed to take up space.'},
  {html: sparkSVG, cls: 's-spark', note: 'look who’s doing it.'},
];
$('#stickers').innerHTML = stickers.map((s, i) => `<button type="button" class="sticker ${s.cls}" data-i="${i}" aria-label="Show a reminder">${s.html}</button>`).join('');
const bubble = $('#mBubble'), box = $('.manifesto-in');
let bt;
$('#stickers').addEventListener('click', e => {
  const b = e.target.closest('.sticker'); if (!b) return;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  const r = b.getBoundingClientRect(), R = box.getBoundingClientRect();
  bubble.textContent = stickers[+b.dataset.i].note;
  bubble.hidden = false;
  const x = Math.min(Math.max(r.left - R.left + r.width / 2, 120), R.width - 120);
  const above = r.top - R.top > 90;
  bubble.style.left = x + 'px';
  bubble.style.top = (above ? r.top - R.top - 12 : r.bottom - R.top + 12) + 'px';
  bubble.classList.toggle('below', !above);
  bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
  clearTimeout(bt); bt = setTimeout(() => bubble.classList.remove('show'), 3600);
});

/* rotating tagline */
const tl = $('#tagline');
if (tl && D.taglines.length > 1 && !reduce) {
  let i = 0;
  setInterval(() => {
    tl.classList.add('out');
    setTimeout(() => { i = (i + 1) % D.taglines.length; tl.textContent = D.taglines[i]; tl.classList.remove('out'); }, 450);
  }, 3200);
}

/* moods */
$('#moodGrid').innerHTML = D.moods.map((m, i) => {
  const words = m.name.split(' ');
  const last = words.pop();
  return `<a class="mood2 rv" style="--d:${i * .08}s" href="${m.href || `shop.html?mood=${m.id}`}">
    <b>${esc(words.join(' '))} <em>${esc(last)}</em></b><small>${esc(m.note)} →</small>
  </a>`;
}).join('');

/* live products */
$('#dropGrid').innerHTML = D.products.map((p, i) => card(p, i)).join('');

/* affirmation preview */
affirmBuilder($('#affBuilder'));

/* moodboard */
const pins = D.lifestyle.map((l, i) => l.src
  ? `<figure class="pin rv" style="--d:${(i % 3) * .08}s"><img src="${l.src}" alt="${esc(l.alt)}" loading="lazy"><figcaption>${esc(l.caption)}</figcaption></figure>`
  : `<div class="pin ghost rv" style="--d:${(i % 3) * .08}s"><div class="mirror-ph"><span>${esc(l.caption)}<br>could be here</span></div><p class="fine" style="margin-bottom:10px">Got an Aayena on your wall? Send us a picture.</p><a href="${igLink}" target="_blank" rel="noopener">Tag @${esc(D.instagram)} ↗</a></div>`);
pins.splice(2, 0, `<div class="board-quote rv"><p>Shot outside, <em class="it">on purpose.</em></p><small>Grass underneath, sky in the glass, a hand holding the phone. It’s the most honest way we know to show a mirror.</small></div>`);
$('#board').innerHTML = pins.join('');

/* reviews */
window.Aayena.reviewWall($('#revWall'));
window.Aayena.feelForm($('#feel'));

/* finale */
$('#customWa').href = waLink('Hi Aayena! I’d love a custom mirror. Here’s my idea / Pinterest board:');
$('#finaleWa').href = waLink('Hi Aayena! I’d love to order a mirror ✨');
})();
