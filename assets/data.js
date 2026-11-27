/* Aayena site content. Edit this file to change products, moods and photos. */
window.AAYENA = {
  whatsapp: '919828881138',
  phone: '+91 98288 81138',
  instagram: 'theaayena',

  announcements: [
    'A little something to make your space feel like you.',
    'Every mirror is handmade and made to order.',
    'Your room called. It wants a personality.',
  ],

  /* size: {w, h} in cm, or null until confirmed. When set, the size guide shows on the product page. */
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
      size: null,
    },
    {
      id: 'fast', name: 'Fast Lane', mood: 'main-character', price: 3499, shape: 'Round',
      trim: 'cars', color: 'sunset', badge: null,
      images: ['img/fastlane.jpg', 'img/fastlane-detail.jpg', 'img/p1_c.jpg'],
      video: {src: 'img/reel.mp4', poster: 'img/reel-poster.jpg'},
      tags: ['loud', 'collector'],
      line: 'For the collector who never grew up.',
      desc: 'A full grid of racers circling the glass, bumper to bumper. Loud, colorful and unapologetically a flex, for the collector who never grew out of toy-car Sundays.',
      mat: 'Toy cars · round mirror',
      alt: 'Round mirror ringed with colorful toy cars, reflecting trees and sky',
      size: null,
    },
    {
      id: 'mermaid', name: 'Mermaidcore', mood: 'coastal', price: 2499, shape: 'Rectangle',
      trim: 'shells', color: 'ocean', badge: null,
      images: ['img/mermaid.jpg', 'img/mermaid-detail.jpg'],
      tags: ['coastal', 'mermaidcore', 'textured'],
      line: 'Every shell hand-set, rim to rim.',
      desc: 'Shells and pearls clustered like sea foam along the rim. Every piece beachcombed and hand-set, so the texture reads different from every angle.',
      mat: 'Shells · pearls · rectangle mirror',
      alt: 'Rectangular mirror framed in seashells, on grass, reflecting trees',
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
      size: null,
    },
  ],

  colorways: {
    sunset: {label: 'Sunset', c: ['#FF3D7F', '#F2552C', '#E3262E', '#FFB52E', '#FFF6EA']},
    candy: {label: 'Candy', c: ['#FF8DC7', '#B79CFF', '#79CFFF', '#FFE36E', '#FFFFFF']},
    ocean: {label: 'Ocean', c: ['#5FB7C9', '#2E6F8E', '#E9C9A8', '#F4E9D8', '#FFFFFF']},
    cream: {label: 'Classic cream', c: ['#FFFDF8', '#EFE3CC', '#D9C4A0', '#FFFFFF', '#E8DCC6']},
  },

  moods: [
    {id: 'soft-girl', name: 'Soft Girl Era', serif: 'soft', note: 'florals, butterflies, cosy corners', img: 'img/garden-detail.jpg'},
    {id: 'main-character', name: 'Main Character Energy', serif: 'main', note: 'loud, collectable, a flex', img: 'img/p1_c.jpg'},
    {id: 'coastal', name: 'Mermaidcore', serif: 'mermaid', note: 'shells, salt, sea foam', img: 'img/mermaid-detail.jpg'},
    {id: 'clean-girl', name: 'Clean Girl Minimal', serif: 'clean', note: 'pearls, bows, bridal glow', img: 'img/pearl-detail.jpg'},
  ],

  /* Lifestyle moodboard. Add room shots as {src, alt, caption}. Entries with src:null show a "tag us" card. */
  lifestyle: [
    {src: 'img/p1_c.jpg', alt: 'Fast Lane mirror on a lawn, bare feet and jeans at the edge of the frame', caption: 'sunday, outside'},
    {src: null, caption: 'your vanity corner'},
    {src: 'img/garden.jpg', alt: 'Garden mirror on dry grass', caption: 'the hug mirror'},
    {src: 'img/pearl.jpg', alt: 'Pearl Halo mirror with pink bougainvillea', caption: 'pearls + pink'},
    {src: null, caption: 'your study desk'},
    {src: 'img/mermaid.jpg', alt: 'Mermaidcore mirror reflecting a tree canopy', caption: 'look up'},
  ],

  /* Real customer reviews only. Add as {name, city, mirror: 'garden', text}. Shown on the homepage and product pages. */
  reviews: [],

  /* Customer photos. Leave empty until real ones come in; the section shows a call to tag us. */
  ugc: [],
};
