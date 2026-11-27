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
$('#customWa').href = waLink('Hi Aayena! I’d love a custom mirror. Here’s my idea / Pinterest board:');
$('#finaleWa').href = waLink('Hi Aayena! I’d love to order a mirror ✨');
})();
