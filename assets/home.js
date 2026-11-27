(() => {
const {D, $, fmt, esc, byId, card, waLink, igLink, pUrl, ICON, reduce} = window.Aayena;

/* ticker */
const tick = ['100% handmade', '<em>100% you</em>', 'made to order', '<em>hand-set, piece by piece</em>', 'shipped padded &amp; pre-wired'];
const one = tick.map(t => `<span class="item">${t}${ICON.star}</span>`).join('');
$('#ticker').innerHTML = one.repeat(4);

/* moods */
$('#moodGrid').innerHTML = D.moods.map((m, i) => {
  const words = m.name.split(' ');
  const last = words.pop();
  return `<a class="mood rv" style="--d:${i * .08}s" href="shop.html?mood=${m.id}">
    <img src="${m.img}" alt="" loading="lazy">
    <span class="idx">no. ${String(i + 1).padStart(2, '0')}</span>
    <span class="go">${ICON.arrow}</span>
    <span class="lbl"><b>${esc(words.join(' '))} <em>${esc(last)}</em></b><small>${esc(m.note)}</small></span>
  </a>`;
}).join('');

/* drop */
$('#dropGrid').innerHTML = D.products.map((p, i) => card(p, i)).join('');

/* moodboard */
const rots = ['-1.8deg', '1.4deg', '-0.8deg', '2deg', '-1.2deg', '1deg'];
const pins = D.lifestyle.map((l, i) => l.src
  ? `<figure class="pin rv" style="--r:${rots[i % 6]};--tr:${i % 2 ? '5deg' : '-4deg'};--d:${(i % 3) * .08}s">${i % 2 === 0 ? '<span class="tape" aria-hidden="true"></span>' : ''}<img src="${l.src}" alt="${esc(l.alt)}" loading="lazy"><figcaption>${esc(l.caption)}</figcaption></figure>`
  : `<div class="pin ghost rv" style="--d:${(i % 3) * .08}s"><div class="mirror-ph"><span>${esc(l.caption)}<br>could be here</span></div><p class="fine" style="margin-bottom:10px">Got an Aayena on your wall? Send us a picture.</p><a href="${igLink}" target="_blank" rel="noopener">Tag @${esc(D.instagram)} ↗</a></div>`);
pins.splice(2, 0, `<div class="board-quote rv"><p>Shot outside, <em class="it">on purpose.</em></p><small>Grass underneath, sky in the glass, a hand holding the phone. It’s the most honest way we know to show a mirror.</small></div>`);
$('#board').innerHTML = pins.join('');

/* reflect */
$('#notify').href = waLink('Hi Aayena! Please let me know when the Reflect 2027 vision board mirror drops ✨');
const lines = ['you’re allowed to take up space.', 'look who’s doing it.', 'soft, not small.', 'this is your year.', 'main character, obviously.', 'proud of you, btw.'];
let li = -1;
$('#affirm').addEventListener('click', e => {
  const s = e.currentTarget.querySelector('span');
  li = (li + 1) % lines.length;
  s.style.opacity = 0;
  setTimeout(() => { s.textContent = lines[li]; s.style.opacity = 1; }, reduce ? 0 : 220);
});

/* gram */
const gram = [
  {type: 'video', src: 'img/reel.mp4', poster: 'img/reel-poster.jpg', id: 'fast', tag: 'Reel'},
  {src: 'img/p1_c.jpg', id: 'fast', alt: 'Fast Lane mirror on a lawn'},
  {src: 'img/garden.jpg', id: 'garden', alt: 'Garden mirror on grass'},
  {src: 'img/pearl.jpg', id: 'pearl', alt: 'Pearl Halo mirror with pink flowers'},
];
$('#gramStrip').innerHTML = gram.map((g, i) => {
  const p = byId[g.id];
  const media = g.type === 'video'
    ? `<video src="${g.src}" poster="${g.poster}" muted ${reduce ? '' : 'autoplay'} loop playsinline preload="none" aria-label="Aayena reel"></video>`
    : `<img src="${g.src}" alt="${esc(g.alt)}" loading="lazy">`;
  return `<div class="reel rv" style="--d:${i * .08}s">${media}${g.tag ? `<span class="rtag">${g.tag}</span>` : ''}
    <a class="shop-tag" href="${pUrl(p)}"><span><b>${esc(p.name)}</b>from ${fmt(p.price)}</span>${ICON.arrow.replace('<svg', '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"')}</a></div>`;
}).join('');
$('#igBtn').href = igLink;

/* reviews */
window.Aayena.reviewWall($('#revWall'));
window.Aayena.feelForm($('#feel'));

/* finale */
$('#finaleWa').href = waLink('Hi Aayena! I’d love to order a mirror ✨');
const fin = $('#finale'), lens = $('#lens');
if (matchMedia('(hover:hover)').matches && !reduce) {
  fin.addEventListener('pointermove', e => {
    const r = fin.getBoundingClientRect();
    lens.style.setProperty('--x', (e.clientX - r.left) + 'px');
    lens.style.setProperty('--y', (e.clientY - r.top) + 'px');
    lens.style.setProperty('--s', e.target.closest('a,button') ? .35 : 1);
  });
}
})();
