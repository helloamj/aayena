/* Aayena site content. Edit this file to change products, moods, taglines and photos. */
window.AAYENA = {
  whatsapp: '919828881138',
  phone: '+91 98288 81138',
  instagram: 'theaayena',
  /* Live site address, used in the product link inside Instagram inquiries. */
  siteUrl: 'https://aayena.in/',
  /* Order backend (Render). Set after deploy; localhost is detected automatically. */
  apiBase: 'https://aayena-api.onrender.com',
  /* Google sign-in "Client ID" from Google Cloud (public, safe to keep here). */
  googleClientId: '520052706739-prn9aql3ui5bl55k34aapn3i9gdju28u.apps.googleusercontent.com',

  /* Shown on the policies & contact page (Razorpay checks these). Leave '' to hide a line. */
  business: {
    legalName: '',          // e.g. 'Anisha <surname>' (as on the PAN / bank account used for Razorpay)
    email: '',              // support email customers can write to
    address: '',            // business / pickup address, city, state, PIN
    hours: 'Mon–Sat, 11am–7pm IST',
  },

  /* Shop settings. shippingFee in ₹ (0 = free). freeShippingAbove: ₹ amount or null.
     dispatch: what we promise on every product page. */
  shop: {
    shippingFee: 0,
    freeShippingAbove: null,
    dispatch: 'handmade to order · ships in 5–7 days',
    returns: 'Because every piece is handmade to order, we don’t take returns. If your mirror arrives damaged, send us your unboxing video within 48 hours and we’ll replace it free.',
  },

  announcements: [
    'Just launched: the Reminder Mirror ✦ your words, on a mirror',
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

  /* Live products. price: number, or null to show "launching soon".
     images: [] shows a "photo coming soon" frame until real photos are added.
     size: {w, h} in cm, or null until confirmed (shows a to-scale guide when set). */
  products: [
    {
      id: 'convex', name: 'Red Flag', mood: 'statement', price: null, shape: 'Round',
      trim: 'pearls', color: 'cream', badge: 'Now live',
      images: [],
      tags: ['statement', 'wide angle', 'handmade'],
      line: 'The whole room, in one reflection.',
      desc: 'A curved convex mirror that pulls your whole room into one frame. Bold on the wall, fun up close, and made by hand like every Aayena piece.',
      mat: 'Convex mirror · handmade frame',
      alt: 'Red Flag convex mirror by Aayena',
      story: ['A curved convex mirror that pulls your whole room into one reflection — bold on the wall, fun up close.', 'Like every Aayena piece, it’s made by hand in our studio.'],
      perfectFor: ['statement walls', 'entryways', 'rooms that need a moment'],
      specs: {
        size: null,
        mirror: 'Convex (curved) mirror — shows the whole room',
        material: 'Handmade frame',
        finish: null,
        hanging: null,
        weight: null,
        care: 'Wipe the glass with a barely damp cloth. Dust the frame with a soft dry brush.',
      },
      /* price is null, so this shows "launching soon" instead of a buy button */
      available: true,
      size: null,
    },
    {
      id: 'reminder', name: 'Reminder Mirror', mood: 'manifesting', price: null, shape: 'Round',
      trim: 'sticker', color: 'cream', badge: 'Just launched',
      images: [],
      tags: ['personalised', 'affirmation', 'handmade'],
      line: 'Your words, every single morning.',
      desc: 'Your catchphrase, your goal or your favourite one-liner, hand-cut as a sticker and set on a handmade Aayena mirror. The first thing you read every morning.',
      mat: 'Hand-cut sticker · round glass mirror',
      alt: 'Reminder Mirror by Aayena with a personalised line',
      story: ['Write your line — a catchphrase, a goal, an inside joke — and we hand-cut it as a sticker and set it on a handmade mirror.', 'Every time you check your reflection, you read it. That’s the whole point.'],
      perfectFor: ['new year goals', 'vanity corners', 'gifting a best friend'],
      /* personalised: the customer writes a line (up to max characters) and picks a sticker style before buying */
      personal: {max: 24, styles: {serif: 'Elegant', bold: 'Bold', soft: 'Soft'}},
      specs: {
        size: null,
        mirror: 'Round glass mirror',
        material: 'Hand-cut sticker with your line',
        finish: null,
        hanging: null,
        weight: null,
        care: 'Wipe the glass gently with a soft, barely damp cloth, around the sticker rather than over it.',
      },
      /* set the price in Admin → Products; until then it shows "launching soon" */
      available: true,
      size: null,
    },
    {
      id: 'pearl', name: 'Pearl Crush', mood: 'clean-girl', price: 1999, shape: 'Rectangle',
      trim: 'pearls', color: 'cream', badge: 'Most gifted',
      images: ['/img/pearl.jpg', '/img/pearl-detail.jpg'],
      tags: ['bridal', 'minimal'],
      line: 'Glossy, minimal, very gift-able.',
      desc: 'Triple rows of pearl beads wrap the glass in a soft, bridal halo. Minimal, glossy, and the most-gifted design in the studio. Pairs perfectly with a ribbon bow.',
      mat: 'Pearl beads · rectangle mirror',
      alt: 'Rectangular mirror framed in white pearl beads, on grass with pink flowers',
      story: ['Triple rows of pearl beads wrap the glass in a soft, bridal halo. Clean, glossy and quietly dramatic.', 'It’s the most-gifted design in the studio, and it looks even better with a ribbon bow.'],
      perfectFor: ['minimal rooms', 'bridal gifts', 'study desks'],
      specs: {
        size: null,
        mirror: 'Rectangle glass mirror',
        material: 'Triple rows of pearl beads, set by hand around the glass',
        finish: 'Glossy, bridal, minimal',
        hanging: null,
        weight: null,
        care: 'Wipe the pearls and glass gently with a soft dry cloth. Keep away from water and perfume.',
      },
      available: true,
      size: null,
    },
    {
      id: 'garden', name: 'Bloom Crush', mood: 'soft-girl', price: 3499, shape: 'Round',
      trim: 'florals', color: 'sunset', badge: null,
      images: ['/img/garden.jpg', '/img/garden-detail.jpg'],
      tags: ['soft girl', 'cottagecore', 'handmade'],
      line: 'A room that feels like a hug.',
      desc: 'Handmade daisies, sunflowers and butterflies wired right onto the frame edge. Soft, textured, and made for a room that feels like a hug.',
      mat: 'Cotton yarn florals · round glass mirror',
      alt: 'Round mirror edged with crochet flowers and butterflies, lying on dry grass',
      story: ['Every daisy, sunflower and butterfly on Bloom Crush is crocheted and wired onto the frame by hand, so no two are exactly alike.', 'It’s soft, textured and a little dreamy — the kind of mirror that makes a corner feel like a hug.'],
      perfectFor: ['cosy bedrooms', 'vanity corners', 'gifting a soft girl'],
      /* Product details shown on the page. Leave a value null to hide that row. */
      specs: {
        size: null,
        mirror: 'Round glass mirror',
        material: 'Crocheted cotton-yarn daisies, sunflowers and butterflies, wired onto the frame by hand',
        finish: 'Soft, textured florals · every piece slightly different',
        hanging: null,
        weight: null,
        care: 'Dust the flowers with a soft dry brush. Wipe the glass with a barely damp cloth. Keep away from water and direct sun.',
      },
      available: true,
      size: null,
    },
    {
      id: 'cover-story', name: 'Cover Story', mood: 'statement', price: null, shape: 'Rectangle',
      trim: 'pearls', color: 'cream', badge: 'New',
      images: [],
      tags: ['magazine cover', 'statement', 'handmade'],
      line: 'You’re the cover story.',
      desc: 'A magazine-cover mirror that turns every reflection into a front page. Made by hand in our studio.',
      mat: 'Magazine-cover mirror · handmade',
      alt: 'Cover Story magazine-cover mirror by Aayena',
      story: ['A magazine-cover mirror that turns every reflection into a front page — so every outfit check feels like a photoshoot.', 'Like every Aayena piece, it’s made by hand in our studio.'],
      perfectFor: ['outfit checks', 'vanity corners', 'gifting your main-character friend'],
      specs: {
        size: null,
        mirror: null,
        material: null,
        finish: null,
        hanging: null,
        weight: null,
        care: 'Wipe the glass with a barely damp cloth. Keep away from water.',
      },
      /* price is null, so this shows "launching soon" until a price is set in Admin → Products */
      available: true,
      size: null,
    },
  ],

  /* Not listed anywhere on the site: reachable only by direct link (aayena.in/products/payment-test).
     Used once to check real payments end to end. Remove after the test. */
  hiddenProducts: [
    {
      id: 'payment-test', name: 'Payment Test', mood: 'statement', price: 1, shape: 'Round',
      trim: 'none', color: 'cream', badge: 'Test only',
      images: [], tags: ['test'],
      line: 'Do not ship — payment check.',
      desc: 'A ₹1 item used to check that real payments work. It is not a product and will not be shipped.',
      mat: 'Test', alt: 'Payment test item',
      story: ['A ₹1 item used to check that real payments work. Nothing is shipped.'],
      specs: {size: null, mirror: null, material: null, finish: null, hanging: null, weight: null, care: null},
      available: true, size: null,
    },
  ],

  /* Catalogue codes (see /img/aayena-2027-sticker-catalog.pdf) shown on the Reminder Mirror preview */
  stickers: {
    'R-YOU-16': 'dear 2027, this time we’re serious.', 'R-ALL-01': '2027 is my year.', 'R-ALL-02': '2027: the year everything changes.',
    '#123': '2027: i’m gonna make it.', 'R-FAM-03': 'making my parents proud era.', '#246': 'a lot can happen in a year.',
    'R-ACA-05': '2027: admit letter from my dream college.', '#129': 'comeback era', '#90': 'it’s giving rich girl era',
  },

  /* Reminder Mirror: example lines people can tap in the line builder. */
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
    {id: 'manifesting', name: 'Manifesting Era', note: 'reminder mirrors · your words on a mirror', href: '/reminder'},
  ],

  /* Lifestyle moodboard. Add room shots as {src, alt, caption}. Entries with src:null show a "tag us" card. */
  lifestyle: [
    {src: '/img/garden.jpg', alt: 'Bloom Crush mirror on dry grass', caption: 'the hug mirror'},
    {src: null, caption: 'your vanity corner'},
    {src: '/img/pearl.jpg', alt: 'Pearl Crush mirror with pink bougainvillea', caption: 'pearls + pink'},
    {src: '/img/garden-detail.jpg', alt: 'Close-up of crochet flowers on the Bloom Crush mirror', caption: 'every petal, by hand'},
    {src: null, caption: 'your study desk'},
    {src: '/img/pearl-detail.jpg', alt: 'Close-up of the pearl border on Pearl Crush', caption: 'look up'},
  ],

  /* Real customer reviews only. Add as {name, city, mirror: 'garden', text}. */
  reviews: [],

  /* Customer photos. Leave empty until real ones come in. */
  ugc: [],
};
