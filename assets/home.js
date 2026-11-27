(() => {
const {D, $, fmt, esc, byId, card, waLink, igLink, pUrl, reduce, affirmBuilder} = window.Aayena;

/* hero tiles: an endless, slow row of rounded photo tiles with little captions */
const tiles = [
  {id: 'garden', src: 'img/garden.jpg', cap: 'for the soft girls'},
  {id: 'pearl', src: 'img/pearl-detail.jpg', cap: 'made by hand'},
  {id: 'garden', src: 'img/garden-detail.jpg', cap: 'for your cosy corner'},
  {id: 'pearl', src: 'img/pearl.jpg', cap: 'for the main character'},
  {id: 'garden', src: 'img/garden.jpg', cap: 'made with love <3', pos: '50% 20%'},
  {id: 'pearl', src: 'img/pearl-detail.jpg', cap: 'for the dreamers', pos: '30% 70%'},
];
const tileHTML = tiles.map(t => { const p = byId[t.id]; return `<a class="tile" href="${pUrl(p)}" tabindex="-1"><img src="${t.src}" alt="" loading="lazy" style="${t.pos ? `object-position:${t.pos}` : ''}"><span>${esc(t.cap)}</span></a>`; }).join('');
$('#heroStrip').innerHTML = tileHTML + tileHTML;

/* ribbon */
const rib = ['handmade with love', 'made to order', 'customise everything', 'arrives ready to hang', 'affirmation mirrors coming soon'];
$('#ribbon').innerHTML = (rib.map(r => `<span>${r}</span><i>✦</i>`).join('')).repeat(4);

/* tap for a reminder */
const notes = ['you’re allowed to take up space.', 'soft, not small.', 'look who’s doing it.', 'proud of you, btw.', 'this is your year.', 'main character, obviously.'];
$('#taps').innerHTML = notes.map((n, i) => `<button class="tap" type="button" style="--d:${i * .06}s" aria-label="Show reminder ${i + 1}"><span class="tap-front"><b>tap</b></span><span class="tap-back">${esc(n)}</span></button>`).join('');
$('#taps').addEventListener('click', e => { const t = e.target.closest('.tap'); if (t) t.classList.toggle('on'); });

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
