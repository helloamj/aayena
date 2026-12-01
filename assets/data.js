/* Aayena site content. Edit this file to change products, moods, taglines and photos. */
window.AAYENA = {
  whatsapp: '919828881138',
  phone: '+91 98288 81138',
  instagram: 'theaayena',
  /* Live site address, used in the product link inside Instagram inquiries. */
  siteUrl: 'https://helloamj.github.io/aayena/',
  /* Order backend (Render). Set after deploy; localhost is detected automatically. */
  apiBase: 'https://aayena-api.onrender.com',

  announcements: [
    'Affirmation mirrors are coming soon ✦',
    'Every mirror is handmade and made to order.',
    'Your room called. It wants a personality.',
  ],

  /* Rotating line under the main headline. */
  taglines: [
    'your reflection, your rules.',
    'mirrors with a personality.',
    'say it. see it. every single day.',
    'not just a mirror. a whole mood.',
    'made by hand, made for you.',
  ],

  /* Live products. price: number, or null to show "price on WhatsApp".
     images: [] shows a "photo coming soon" frame until real photos are added.
     size: {w, h} in cm, or null until confirmed (shows a to-scale guide when set). */
  products: [
    {
      id: 'garden', name: 'Garden', mood: 'soft-girl', price: 3499, shape: 'Round',
      trim: 'florals', color: 'sunset', badge: null,
      images: ['img/garden.jpg', 'img/garden-detail.jpg'],
      tags: ['soft girl', 'cottagecore', 'handmade'],
      line: 'A room that feels like a hug.',
      desc: 'Handmade daisies, sunflowers and butterflies wired right onto the frame edge. Soft, textured, and made for a room that feels like a hug.',
      mat: 'Cotton yarn florals · round glass mirror',
      alt: 'Round mirror edged with crochet flowers and butterflies, lying on dry grass',
      story: ['Every daisy, sunflower and butterfly on Garden is crocheted and wired onto the frame by hand, so no two are exactly alike.', 'It’s soft, textured and a little dreamy — the kind of mirror that makes a corner feel like a hug.'],
      perfectFor: ['cosy bedrooms', 'vanity corners', 'gifting a soft girl'],
      size: null,
    },
    {
      id: 'pearl', name: 'Pearl Halo', mood: 'clean-girl', price: 1999, shape: 'Rectangle',
      trim: 'pearls', color: 'cream', badge: 'Most gifted',
      images: ['img/pearl.jpg', 'img/pearl-detail.jpg'],
      tags: ['bridal', 'minimal'],
      line: 'Glossy, minimal, very gift-able.',
      desc: 'Triple rows of pearl beads wrap the glass in a soft, bridal halo. Minimal, glossy, and the most-gifted design in the studio. Pairs perfectly with a ribbon bow.',
      mat: 'Pearl beads · rectangle mirror',
      alt: 'Rectangular mirror framed in white pearl beads, on grass with pink flowers',
      story: ['Triple rows of pearl beads wrap the glass in a soft, bridal halo. Clean, glossy and quietly dramatic.', 'It’s the most-gifted design in the studio, and it looks even better with a ribbon bow.'],
      perfectFor: ['minimal rooms', 'bridal gifts', 'study desks'],
      size: null,
    },
    {
      id: 'convex', name: 'Convex', mood: 'statement', price: null, shape: 'Round',
      trim: 'pearls', color: 'cream', badge: 'Now live',
      images: [],
      tags: ['statement', 'wide angle', 'handmade'],
      line: 'The whole room, in one reflection.',
      desc: 'A curved convex mirror that pulls your whole room into one frame. Bold on the wall, fun up close, and customisable like every Aayena piece.',
      mat: 'Convex mirror · handmade frame',
      alt: 'Aayena convex mirror',
      story: ['A curved convex mirror that pulls your whole room into one reflection — bold on the wall, fun up close.', 'Like every Aayena piece, it’s handmade and can be customised to fit your space.'],
      perfectFor: ['statement walls', 'entryways', 'rooms that need a moment'],
      size: null,
    },
  ],

  /* Launching soon: affirmation mirrors. Example lines people can try in the preview. */
  affirmations: ['boss lady', 'kaleshi aurat', 'main character', 'soft, not small', 'it’s my year', 'proud of you', 'stay unfiltered'],

  colorways: {
    sunset: {label: 'Sunset', c: ['#FF3D7F', '#F2552C', '#E3262E', '#FFB52E', '#FFF6EA']},
    candy: {label: 'Candy', c: ['#FF8DC7', '#B79CFF', '#79CFFF', '#FFE36E', '#FFFFFF']},
    ocean: {label: 'Ocean', c: ['#5FB7C9', '#2E6F8E', '#E9C9A8', '#F4E9D8', '#FFFFFF']},
    cream: {label: 'Classic cream', c: ['#FFFDF8', '#EFE3CC', '#D9C4A0', '#FFFFFF', '#E8DCC6']},
  },

  /* href overrides the default shop filter link. */
  moods: [
    {id: 'soft-girl', name: 'Soft Girl Era', note: 'florals, butterflies, cosy corners'},
    {id: 'clean-girl', name: 'Clean Girl Minimal', note: 'pearls, bows, bridal glow'},
    {id: 'statement', name: 'Statement Room', note: 'convex, curved, a little dramatic'},
    {id: 'manifesting', name: 'Manifesting Era', note: 'affirmation mirrors · coming soon', href: 'affirmation.html'},
  ],

  /* Lifestyle moodboard. Add room shots as {src, alt, caption}. Entries with src:null show a "tag us" card. */
  lifestyle: [
    {src: 'img/garden.jpg', alt: 'Garden mirror on dry grass', caption: 'the hug mirror'},
    {src: null, caption: 'your vanity corner'},
    {src: 'img/pearl.jpg', alt: 'Pearl Halo mirror with pink bougainvillea', caption: 'pearls + pink'},
    {src: 'img/garden-detail.jpg', alt: 'Close-up of crochet flowers on the Garden mirror', caption: 'every petal, by hand'},
    {src: null, caption: 'your study desk'},
    {src: 'img/pearl-detail.jpg', alt: 'Close-up of the pearl border on Pearl Halo', caption: 'look up'},
  ],

  /* Real customer reviews only. Add as {name, city, mirror: 'garden', text}. */
  reviews: [],

  /* Customer photos. Leave empty until real ones come in. */
  ugc: [],
};
