(() => {
const {D, $, fmt, esc, byId, card, waLink, igLink, pUrl, reduce, affirmBuilder} = window.Aayena;

/* hero strip: close-ups and full shots of the live mirrors */
const strip = [
  {id: 'garden', src: 'img/garden.jpg', alt: 'Garden mirror with crochet flowers'},
  {id: 'pearl', src: 'img/pearl-detail.jpg', alt: 'Close-up of the Pearl Halo pearl border'},
  {id: 'garden', src: 'img/garden-detail.jpg', alt: 'Close-up of crochet flowers on the Garden mirror'},
  {id: 'pearl', src: 'img/pearl.jpg', alt: 'Pearl Halo mirror with pink flowers'},
];
$('#heroStrip').innerHTML = strip.map((s, i) => {
  const p = byId[s.id];
  return `<a class="hs rv" style="--d:${.15 + i * .08}s" href="${pUrl(p)}"><img src="${s.src}" alt="${esc(s.alt)}" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} width="825" height="1100"><span>${esc(p.name)} <em>from ${fmt(p.price)}</em></span></a>`;
}).join('');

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
$('#finaleWa').href = waLink('Hi Aayena! I’d love to order a mirror ✨');
})();
