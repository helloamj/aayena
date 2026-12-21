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
    legalName: 'Anisha Khandelwal',        // e.g. 'Anisha <surname>' (as on the PAN / bank account used for Razorpay)
    email: 'hello@aayena.in',            // support email customers can write to
    address: 'Plot No. 88, Pawanpuri, Benar Road, Jhotwara, Jaipur, Rajasthan 302039',          // business / pickup address, city, state, PIN
    hours: 'Mon–Sat, 11am–7pm IST',
    /* grievance officer (Consumer Protection (E-Commerce) Rules, 2020): shown on the policies page */
    grievance: {name: 'Anisha Khandelwal', role: 'founder', email: 'hello@aayena.in', phone: '+91 98288 81138'},
  },

  /* Shop settings. shippingFee in ₹ (0 = free), added once to every order. freeShippingAbove: ₹ amount or null.
     dispatch: what we promise on every product page.
     Per-product shipping lives on each product as ship: {fee, per, max?, rideAlong?}: ₹fee for every parcel,
     and up to `per` mirrors fit in one parcel. 3 Red Flags with {fee: 200, per: 2} = 2 parcels = ₹400.
     max: that product never adds more than ₹max to an order. rideAlong: it ships free inside the parcel of
     any product without rideAlong in the same order (Reminder Mirror + Red Flag = Red Flag's ₹200 only).
     No ship = free.
     The server charges from this same file, so the bag, checkout and the payment always agree. */
  shop: {
    shippingFee: 0,
    freeShippingAbove: null,
    dispatch: 'handmade to order · ships in 5–7 days',
    returns: 'Because every piece is handmade to order, we don’t take returns. If your mirror arrives damaged, send us your unboxing video within 48 hours and we’ll replace it free.',
    /* A sale. While on, every mirror whose price is below its compareAt (the price it really sold for before)
       shows the old price crossed out, its % off and this name; the top banner leads with the sale.
       The prices customers pay are set in Admin → Products. Mirrors you haven't lowered there show no sale.
       To end the sale: set on: false, and put the prices back in Admin → Products. */
    sale: {on: true, name: 'christmas sale'},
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
      trim: 'frame', color: 'cream', badge: 'Now live',
      ship: {fee: 200, per: 2},   // ₹200 per parcel under 1 kg; two Red Flags fit in one parcel
      compareAt: 1499,            // regular price: shown crossed out when the price is lower (sale)
      images: ['/img/red-flag-1.jpg', '/img/red-flag-2.jpg', '/img/red-flag-3.jpg'],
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
      ship: {fee: 80, per: 1, max: 80, rideAlong: true},  // ₹80 per order however many; free with a Red Flag
      images: ['/img/rm/dear-2027-close.jpg', '/img/rm/go-get-that-dream-close.jpg', '/img/rm/2027-should-be-your-year-close.jpg', '/img/rm/i-win-close.jpg', '/img/rm/i-can-and-i-will-close.jpg', '/img/rm/everything-happens-for-a-reason-close.jpg', '/img/rm/dear-2027-board.jpg'],
      tags: ['personalised', 'affirmation', 'handmade'],
      line: 'Your words, every single morning.',
      desc: 'Pick a design from our 2027 sticker catalogue, or your own words, set on a handmade Aayena mirror. The first thing you read every morning.',
      mat: 'Hand-cut sticker · round glass mirror',
      alt: 'Reminder Mirror by Aayena with a personalised line',
      story: ['Pick a design from our 2027 sticker catalogue, or tell us your own words, and we set it on a handmade mirror.', 'Every time you check your reflection, you read it. That’s the whole point.'],
      perfectFor: ['new year goals', 'vanity corners', 'gifting a best friend'],
      /* personalised: the customer writes a line (up to max characters) and picks a sticker style before buying */
      compareAt: 349,  /* regular price: shows ₹349 struck through next to the lower price */
      personal: {max: 120, styles: {std: 'as shown'}, designs: true},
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
      compareAt: 1999,  // regular price: crossed out during the sale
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
      compareAt: 3499,  // regular price: crossed out during the sale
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
  ],


  /* Reminder Mirror designs customers can buy straight away (photo designs + the 2027 sticker catalogue).
     Anything else goes through the reserve form as a custom request. */
  reminderDesigns: [ { "id": "P-dear-2027", "group": "From the photos", "label": "dear 2027, this time we’re serious." }, { "id": "P-go-get-that-dream", "group": "From the photos", "label": "go get that dream." }, { "id": "P-2027-should-be-your-year", "group": "From the photos", "label": "remember, 2027 should be your year" }, { "id": "P-i-win", "group": "From the photos", "label": "I. Win." }, { "id": "P-i-can-and-i-will", "group": "From the photos", "label": "i can & i will." }, { "id": "P-everything-happens-for-a-reason", "group": "From the photos", "label": "everything happens for a reason." }, { "id": "R-YOU-16", "group": "Catalogue · 2027 year", "label": "R-YOU-16 · dear 2027, this time we’re serious." }, { "id": "R-ALL-01", "group": "Catalogue · 2027 year", "label": "R-ALL-01 · 2027 is my year." }, { "id": "R-ALL-02", "group": "Catalogue · 2027 year", "label": "R-ALL-02 · 2027: the year everything changes." }, { "id": "#123", "group": "Catalogue · 2027 year", "label": "#123 · 2027: i’m gonna make it." }, { "id": "#12", "group": "Catalogue · 2027 year", "label": "#12 · 2027: the year I become HER." }, { "id": "#122", "group": "Catalogue · 2027 year", "label": "#122 · 2027 is my year. no debate." }, { "id": "#121", "group": "Catalogue · 2027 year", "label": "#121 · 2027: the year everything changes. (blue)" }, { "id": "#124", "group": "Catalogue · 2027 year", "label": "#124 · 2027: no more “someday”." }, { "id": "#72", "group": "Catalogue · 2027 year", "label": "#72 · 2027 resolutions list" }, { "id": "#246", "group": "Catalogue · 2027 year", "label": "#246 · a lot can happen in a year." }, { "id": "#236", "group": "Catalogue · Confidence", "label": "#236 · I always win" }, { "id": "#91", "group": "Catalogue · Confidence", "label": "#91 · i’m the plot twist" }, { "id": "#241", "group": "Catalogue · Confidence", "label": "#241 · do it for the plot twist" }, { "id": "#71", "group": "Catalogue · Confidence", "label": "#71 · i’m the whole damn cake and the cherry on top" }, { "id": "#15", "group": "Catalogue · Confidence", "label": "#15 · reminder: you’re the prize, babe." }, { "id": "#25", "group": "Catalogue · Confidence", "label": "#25 · You’re not too much. They’re not enough." }, { "id": "#94", "group": "Catalogue · Confidence", "label": "#94 · reminder: you’re that girl." }, { "id": "#132", "group": "Catalogue · Confidence", "label": "#132 · main character era" }, { "id": "#146", "group": "Catalogue · Confidence", "label": "#146 · i belong in every room i walk into." }, { "id": "#93", "group": "Catalogue · Confidence", "label": "#93 · actually, i can" }, { "id": "#88", "group": "Catalogue · Confidence", "label": "#88 · the grass is greener because i’m standing on it" }, { "id": "#96", "group": "Catalogue · Confidence", "label": "#96 · stop shrinking, start shining" }, { "id": "#98", "group": "Catalogue · Confidence", "label": "#98 · walk in like you own it" }, { "id": "#103", "group": "Catalogue · Confidence", "label": "#103 · be the sun in every room" }, { "id": "#244", "group": "Catalogue · Confidence", "label": "#244 · prove them wrong." }, { "id": "#249", "group": "Catalogue · Confidence", "label": "#249 · main character energy." }, { "id": "#252", "group": "Catalogue · Confidence", "label": "#252 · be the smartest, kindest person in the room." }, { "id": "#17", "group": "Catalogue · Money", "label": "#17 · Pretty AND paid." }, { "id": "#14", "group": "Catalogue · Money", "label": "#14 · 2027: high standards, higher income." }, { "id": "#45", "group": "Catalogue · Money", "label": "#45 · My bank balance is my glow-up." }, { "id": "#46", "group": "Catalogue · Money", "label": "#46 · financially free & emotionally unavailable." }, { "id": "#42", "group": "Catalogue · Money", "label": "#42 · Rich auntie in training." }, { "id": "#90", "group": "Catalogue · Money", "label": "#90 · it’s giving rich girl era" }, { "id": "#76", "group": "Catalogue · Money", "label": "#76 · my card never declines" }, { "id": "#74", "group": "Catalogue · Money", "label": "#74 · no revenge, just getting richer" }, { "id": "#18", "group": "Catalogue · Money", "label": "#18 · Act like the money’s already in." }, { "id": "R-YOU-01", "group": "Catalogue · Money", "label": "R-YOU-01 · 2027: moneymaxxing" }, { "id": "R-MON-04", "group": "Catalogue · Money", "label": "R-MON-04 · financially independent era." }, { "id": "#135", "group": "Catalogue · Career & hustle", "label": "#135 · 2027: brand deals in my inbox" }, { "id": "#130", "group": "Catalogue · Career & hustle", "label": "#130 · CEO era." }, { "id": "#35", "group": "Catalogue · Career & hustle", "label": "#35 · That girl? I’m the CEO of her." }, { "id": "#39", "group": "Catalogue · Career & hustle", "label": "#39 · Hot girls build empires." }, { "id": "#21", "group": "Catalogue · Career & hustle", "label": "#21 · ambitious is my love language." }, { "id": "#31", "group": "Catalogue · Career & hustle", "label": "#31 · quiet hustle, loud results." }, { "id": "#78", "group": "Catalogue · Career & hustle", "label": "#78 · busy getting my bag, try again later" }, { "id": "#134", "group": "Catalogue · Career & hustle", "label": "#134 · 2027: first office, my name on the door" }, { "id": "R-CAR-01", "group": "Catalogue · Career & hustle", "label": "R-CAR-01 · 2027: CEO era, of my own thing." }, { "id": "R-CAR-03", "group": "Catalogue · Career & hustle", "label": "R-CAR-03 · 2027: 1 lakh customers and counting." }, { "id": "R-CAR-04", "group": "Catalogue · Career & hustle", "label": "R-CAR-04 · offer letter signed." }, { "id": "R-YOU-05", "group": "Catalogue · Career & hustle", "label": "R-YOU-05 · 2027: placement pakki." }, { "id": "R-CAR-07", "group": "Catalogue · Career & hustle", "label": "R-CAR-07 · nobody is coming to pick you. pick yourself." }, { "id": "#247", "group": "Catalogue · Career & hustle", "label": "#247 · in my CEO era." }, { "id": "#1", "group": "Catalogue · Soft life", "label": "#1 · 2027: rich, rested and unbothered." }, { "id": "#34", "group": "Catalogue · Soft life", "label": "#34 · Expensive taste, earned it." }, { "id": "#79", "group": "Catalogue · Soft life", "label": "#79 · booked, blessed and a little bit expensive" }, { "id": "#26", "group": "Catalogue · Soft life", "label": "#26 · Soft heart, sharp mind, full wallet." }, { "id": "#54", "group": "Catalogue · Soft life", "label": "#54 · brunch on sunday, boardroom on monday." }, { "id": "R-LUX-05", "group": "Catalogue · Soft life", "label": "R-LUX-05 · 2027: dream car in my name." }, { "id": "#3", "group": "Catalogue · Travel & city life", "label": "#3 · 2027: main character, big city." }, { "id": "#2", "group": "Catalogue · Travel & city life", "label": "#2 · 2027: my own flat, my own rules." }, { "id": "#6", "group": "Catalogue · Travel & city life", "label": "#6 · 2027: booked, busy and booking flights." }, { "id": "#127", "group": "Catalogue · Travel & city life", "label": "#127 · 2027: travelmaxxing" }, { "id": "#30", "group": "Catalogue · Travel & city life", "label": "#30 · Your dream city is waiting. Pack." }, { "id": "#58", "group": "Catalogue · Travel & city life", "label": "#58 · One-way ticket to my dream life." }, { "id": "#53", "group": "Catalogue · Travel & city life", "label": "#53 · Sunsets from my own balcony." }, { "id": "#55", "group": "Catalogue · Travel & city life", "label": "#55 · City lights, my own keys." }, { "id": "#107", "group": "Catalogue · Travel & city life", "label": "#107 · new city, same queen energy" }, { "id": "#110", "group": "Catalogue · Travel & city life", "label": "#110 · late nights, big lights, my own rent" }, { "id": "R-TRV-05", "group": "Catalogue · Travel & city life", "label": "R-TRV-05 · 2027: first international trip on my own salary" }, { "id": "R-TRV-09", "group": "Catalogue · Travel & city life", "label": "R-TRV-09 · by december: 12 new places in 12 months." }, { "id": "#7", "group": "Catalogue · Glow-up", "label": "#7 · 2027: I glow, I grow, I go." }, { "id": "#125", "group": "Catalogue · Glow-up", "label": "#125 · 2027: glowmaxxing" }, { "id": "#133", "group": "Catalogue · Glow-up", "label": "#133 · glow-up era" }, { "id": "#24", "group": "Catalogue · Glow-up", "label": "#24 · Glow first, reply later." }, { "id": "#75", "group": "Catalogue · Glow-up", "label": "#75 · glowing up, logging off." }, { "id": "R-GLW-01", "group": "Catalogue · Glow-up", "label": "R-GLW-01 · 2027: glow-up from the inside out." }, { "id": "R-GLW-03", "group": "Catalogue · Glow-up", "label": "R-GLW-03 · soft skin, sharp mind era." }, { "id": "R-GLW-04", "group": "Catalogue · Glow-up", "label": "R-GLW-04 · this year I take care of me like it’s my job." }, { "id": "R-YOU-07", "group": "Catalogue · Fitness", "label": "R-YOU-07 · 2027: gymmaxxing" }, { "id": "R-FIT-01", "group": "Catalogue · Fitness", "label": "R-FIT-01 · 2027: gymmaxxing, stronger every day." }, { "id": "R-YOU-06", "group": "Catalogue · Fitness", "label": "R-YOU-06 · move a little, every day." }, { "id": "R-FIT-04", "group": "Catalogue · Fitness", "label": "R-FIT-04 · this year I move daily because I love my body." }, { "id": "R-FIT-06", "group": "Catalogue · Fitness", "label": "R-FIT-06 · run club girl era." }, { "id": "#136", "group": "Catalogue · Discipline", "label": "#136 · show up every day, no matter what." }, { "id": "#138", "group": "Catalogue · Discipline", "label": "#138 · discipline over motivation." }, { "id": "#41", "group": "Catalogue · Discipline", "label": "#41 · She’s not lucky. She’s locked in." }, { "id": "#95", "group": "Catalogue · Discipline", "label": "#95 · wake up, glow up, show up" }, { "id": "#139", "group": "Catalogue · Discipline", "label": "#139 · done is better than perfect." }, { "id": "#238", "group": "Catalogue · Discipline", "label": "#238 · To be a star you must burn." }, { "id": "#239", "group": "Catalogue · Discipline", "label": "#239 · Go the extra mile, it’s never crowded." }, { "id": "#240", "group": "Catalogue · Discipline", "label": "#240 · Keep trying till you make it." }, { "id": "R-YOU-15", "group": "Catalogue · Discipline", "label": "R-YOU-15 · resolution: show up." }, { "id": "R-YOU-13", "group": "Catalogue · Discipline", "label": "R-YOU-13 · overthinking band. execution chalu." }, { "id": "R-DSC-02", "group": "Catalogue · Discipline", "label": "R-DSC-02 · This is my winning season." }, { "id": "#243", "group": "Catalogue · Discipline", "label": "#243 · you can do hard things." }, { "id": "#254", "group": "Catalogue · Discipline", "label": "#254 · say yes to the life that scares you a little." }, { "id": "#126", "group": "Catalogue · Peace & boundaries", "label": "#126 · 2027: peacemaxxing" }, { "id": "#131", "group": "Catalogue · Peace & boundaries", "label": "#131 · healing era." }, { "id": "#28", "group": "Catalogue · Peace & boundaries", "label": "#28 · Nobody’s coming. Thank god. I’ve got me." }, { "id": "#143", "group": "Catalogue · Peace & boundaries", "label": "#143 · choose people who choose you." }, { "id": "#44", "group": "Catalogue · Peace & boundaries", "label": "#44 · not everyone deserves access to me." }, { "id": "#99", "group": "Catalogue · Peace & boundaries", "label": "#99 · not everyone deserves a front-row seat" }, { "id": "R-YOU-02", "group": "Catalogue · Peace & boundaries", "label": "R-YOU-02 · protect your peace." }, { "id": "R-YOU-03", "group": "Catalogue · Peace & boundaries", "label": "R-YOU-03 · one day at a time." }, { "id": "R-YOU-10", "group": "Catalogue · Peace & boundaries", "label": "R-YOU-10 · 2027: choose people who choose you." }, { "id": "R-MND-09", "group": "Catalogue · Peace & boundaries", "label": "R-MND-09 · by december: 365 pages of journaling." }, { "id": "#84", "group": "Catalogue · Manifesting", "label": "#84 · everything i want is already on its way" }, { "id": "#149", "group": "Catalogue · Manifesting", "label": "#149 · everything i want is meant for me." }, { "id": "#85", "group": "Catalogue · Manifesting", "label": "#85 · the universe has my back, obviously" }, { "id": "#86", "group": "Catalogue · Manifesting", "label": "#86 · good things just keep finding me" }, { "id": "#235", "group": "Catalogue · Manifesting", "label": "#235 · I always get what I want" }, { "id": "#234", "group": "Catalogue · Manifesting", "label": "#234 · I’m God’s favourite child." }, { "id": "#22", "group": "Catalogue · Manifesting", "label": "#22 · Stay delulu, stay booked." }, { "id": "#73", "group": "Catalogue · Manifesting", "label": "#73 · things i’m manifesting list" }, { "id": "R-LUX-03", "group": "Catalogue · Manifesting", "label": "R-LUX-03 · everything i want is on its way." }, { "id": "R-YOU-12", "group": "Catalogue · Manifesting", "label": "R-YOU-12 · manifesting, but with a to-do list." }, { "id": "R-SPR-04", "group": "Catalogue · Manifesting", "label": "R-SPR-04 · 108 chants every morning." }, { "id": "#248", "group": "Catalogue · Manifesting", "label": "#248 · What if it all goes right?" }, { "id": "#129", "group": "Catalogue · Growth", "label": "#129 · comeback era" }, { "id": "#233", "group": "Catalogue · Growth", "label": "#233 · I got dreams in my bag" }, { "id": "#128", "group": "Catalogue · Growth", "label": "#128 · 2027: lifemaxxing" }, { "id": "#23", "group": "Catalogue · Growth", "label": "#23 · Your future self is obsessed with you." }, { "id": "#142", "group": "Catalogue · Growth", "label": "#142 · progress, not perfection." }, { "id": "#213", "group": "Catalogue · Growth", "label": "#213 · make yourself proud." }, { "id": "#214", "group": "Catalogue · Growth", "label": "#214 · you have no idea how good it’s going to get." }, { "id": "R-GRW-01", "group": "Catalogue · Growth", "label": "R-GRW-01 · 2027 level up" }, { "id": "R-GRW-02", "group": "Catalogue · Growth", "label": "R-GRW-02 · becoming her era." }, { "id": "R-GRW-08", "group": "Catalogue · Growth", "label": "R-GRW-08 · i’m gonna make it." }, { "id": "R-GRW-09", "group": "Catalogue · Growth", "label": "R-GRW-09 · 2027: one new skill every quarter." }, { "id": "R-YOU-04", "group": "Catalogue · Growth", "label": "R-YOU-04 · ________ era. (fill in your word)" }, { "id": "R-ALL-06", "group": "Catalogue · Growth", "label": "R-ALL-06 · do it for your future self." }, { "id": "#250", "group": "Catalogue · Growth", "label": "#250 · trust the process." }, { "id": "#253", "group": "Catalogue · Growth", "label": "#253 · grow without burning out, and take people with you." }, { "id": "R-ACA-05", "group": "Catalogue · Academics", "label": "R-ACA-05 · 2027: admit letter from my dream college." }, { "id": "R-ACA-04", "group": "Catalogue · Academics", "label": "R-ACA-04 · 99 percentile." }, { "id": "R-ACA-01", "group": "Catalogue · Academics", "label": "R-ACA-01 · academic comeback era." }, { "id": "R-ACA-08", "group": "Catalogue · Academics", "label": "R-ACA-08 · topper energy only." }, { "id": "R-ACA-09", "group": "Catalogue · Academics", "label": "R-ACA-09 · first in my family to do this." }, { "id": "R-FAM-03", "group": "Catalogue · Family", "label": "R-FAM-03 · making my parents proud era." }, { "id": "R-FAM-09", "group": "Catalogue · Family", "label": "R-FAM-09 · 2027: a big gift for mumma & papa." }, { "id": "R-CRT-02", "group": "Catalogue · Creative", "label": "R-CRT-02 · creative comeback era." } ],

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
