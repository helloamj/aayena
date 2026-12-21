# Aayena website: project brief for Claude

Read this first, before you touch the code. This brief describes the repo `helloamj/aayena` as of commit `215c377` (5 Dec 2026), plus decisions made after that commit.

> **README.md and DESIGN.md are partly out of date.** They still describe WhatsApp ordering and the old "zine" look (Anton / DM Serif / Bricolage, maroon `#8B0A0A`, butter yellow). The live look and flow are the ones described here. If they disagree, this file wins. Update or replace them when you get the chance.

## 1. The brand

- **Aayena** (aayena.in): handmade statement mirrors. Founder: **Anisha**. Kunal (GitHub `helloamj`, backend engineer) builds and runs the site.
- Brand idea: identity and self-expression, "making things feel like you".
- **Tagline: "Make your space speak like you."** Homepage H1: `make your space <span class="it">speak like you.</span>`
- Instagram: **@theaayena**. Started with about ₹2,500 while Anisha was still in college. Every piece is handmade to order.
- Voice: warm, lowercase, affirming, a bit witty and Gen-Z ("Your room called. It wants a personality."). Hinglish is fine in sticker lines ("placement pakki", "kaleshi aurat"). **No fake reviews, ratings or customer photos.** Empty slots invite people to tag @theaayena instead.

### Products (current names: use these, never the old ones)

| id in code | Name | Notes |
|---|---|---|
| `convex` | Red Flag | Convex mirror. Live. **Show first.** |
| `reminder` | Reminder Mirror | Affirmation/sticker mirror (formerly "affirmation mirror"). **Launched**, not "coming soon". **Show first** with Red Flag, since these two have the most sales potential. Customer picks a design from the 2027 sticker catalogue or writes their own line (max 120 chars). Launch offer: `compareAt: 349`. |
| `pearl` | Pearl Crush | Pearl-bead rectangle mirror, ₹1,999, "Most gifted". Brand's first mirror (feel: peace, softness, elegance). |
| `garden` | Bloom Crush | Crochet flower mirror, ₹3,499. |
| (not in repo yet) | Cover Story | Vogue/magazine-cover mirror. Decided and announced, but **not yet added to `assets/data.js`** at commit 215c377. |

- No car mirror on the site (not live). **There is no mermaid/shell mirror.** Don't invent products.
- Price `null` shows "launching soon" instead of a buy button. Admin → Products can set prices; those overrides live in the DB.
- Product URLs are slugs from the name: `/products/red-flag`, `/products/reminder-mirror`, `/products/pearl-crush`, `/products/bloom-crush` (`pSlug()` in `app.js`; `p.slug` overrides it).

### Marketing context (affects site copy)

- **"Reflect 2027"**: the New Year campaign for the Reminder Mirror. It's a vision board with the mirror at its centre. The pitch: vision boards get ignored, but you see a mirror every day, so you see your goal with your reflection.
- Creator PR: gifting Reminder Mirrors with custom catchphrase stickers. Collab pitch to un:fltrd around a "stay unfiltered" mirror (that line is already in `affirmations`).

## 2. Design system (what's actually live)

The live look is the **"gen-z layer"** in `assets/genz.css`, which loads **after** `site.css` and overrides it. Every page loads `site.css` → `genz.css` → `responsive.css`.

**References Anisha likes:** FeelWorthy (feelworthy.in) for its feel, Gen-Z layout and review section; forbiddenreflections.com for its clean structure (each section = one headline, one line, one button; uniform grids).

### Colour

| Token | Value | Use |
|---|---|---|
| oxblood (brand, from the logo) | `#4A1714` (`--maroon`) | Main brand colour, big colour blocks, text accents, buttons |
| `--maroon-2` | darker oxblood | Footer, Reflect/quiz dark sections |
| blush | `--blush #F3E4E1`, `--blush-2 #EAD3CE`, `--blush-3 #F9F0EE` | Pills, chips, price tags, soft backgrounds |
| paper/cream | `--paper #FBF6F0` | Page background |
| ice blue | `#B5D0F3` | **Only** in the oxblood + ice-blue checker stripe that divides sections |

- **Rejected as main colours:** butter yellow `#FFF2BA` and ice blue. Keep the palette to oxblood + blush (+ cream).
- Emails use the same palette (`notify.js`: `BRAND #4A1714`, `CREAM #FBF6F0`, `BLUSH #F3E4E1`).

### Type

- **Instrument Serif** (regular + italic): display headlines, plus the italic "emotional word" in each headline (`<span class="it">`). Also taglines and small captions.
- **Figtree** (variable 300–900): body, buttons, nav, labels.
- Fonts are self-hosted in `assets/fonts/*.woff2`. Anton, DM Serif Display, Fraunces and Bricolage are also there, left over from the earlier design. Don't reintroduce them without asking.
- **Never use handwritten/marker "funky" fonts.** Anisha hates them.
- The **"aayena" wordmark is lowercase**, in the logo's oxblood.
- Text is lowercase wherever we style it: `genz.css` forces `text-transform: lowercase` on headings, buttons, nav, chips, badges and so on.

### Shapes and layout

- Soft rounded shapes: `--r-lg 28px`, `--r 20px`, `--r-sm 14px`. **Pill buttons** (`border-radius: 999px`, min-height 52px). Rounded photos.
- Gen-Z, FeelWorthy-style layout: full-bleed hero, a sticker/marquee band (`.ribbon`), **big oxblood colour blocks** (where FeelWorthy uses green), and the checker stripe between sections.
- Section labels are pills with a ✦ (`.sec-num`). Interactive "tap for a reminder" mirror moments (`.tap-front` / `.tap-back`).
- Signature photo style: mirrors shot from above, outside on grass, reflecting the sky. Treat that as the brand's look, not something to hide.
- Logo: in progress. Anisha wants a mascot, but the current one doesn't feel mature enough. Mascots and stickers everywhere read as childish, so use them sparingly.
- Motion: scroll text reveals, hover image swap, bag bump on add. **Everything is disabled under `prefers-reduced-motion`.**
- Mobile matters. `shots/` has iPhone SE and iPhone 15 screenshots of home, bag, product page and checkout, used for QA.

## 3. How the site is built

**No framework, no build step.** Plain HTML pages, vanilla JS and CSS. Node/Express + Postgres backend in `server/`.

### Hosting

- **Frontend: Vercel** (static). `vercel.json`: `cleanUrls`, no trailing slash, and the rewrite `/products/:slug → /product`. `.vercelignore` excludes `server/`, `render.yaml`, `DESIGN.md` and this `CLAUDE.md` (anything not listed there is publicly served, so add new internal docs to it). It used to be on GitHub Pages (`.nojekyll` is still there; the old URL was helloamj.github.io/aayena).
- **Backend: Render**, free plan, service `aayena-api` (`render.yaml`, `rootDir: server`, health check `/health`). Base URL is in `data.js` → `apiBase: 'https://aayena-api.onrender.com'`. On localhost the frontend calls `http://localhost:8787` automatically.
- **Domain: aayena.in**, bought on Hostinger. Site email `hello@aayena.in`. The sitemap and canonical URLs use `https://aayena.in/`.
- **Database:** Postgres via `DATABASE_URL` (`sslmode=require`). Tables are created idempotently in `server/src/db.js` (`migrate()`): `orders`, `order_images`, `users`, `addresses`, `shop_orders`, `comments`, `messages`, `product_overrides`.
- Branches: `main` (deployed) and `redesign` (currently the same commit).

### Pages

| Page | Purpose |
|---|---|
| `index.html` + `home.js` | Homepage |
| `shop.html` | All mirrors: mood filters, search (`?q=`), sort |
| `product.html` + `product.js` | Product page template, served at `/products/<slug>`: gallery, specs (dimensions/materials), personalisation for Reminder, comments |
| `reminder.html` | Reminder Mirror / Reflect 2027 landing page. `affirmation.html` is just a redirect here. |
| `custom.html` + `builder.js` | Custom order / build-your-own with live preview, and the vibe quiz |
| `checkout.html` + `shop.js` | Checkout for ready-made products (Google sign-in first) |
| `account.html` | Customer account: orders (`?o=CODE`), addresses |
| `order.html` + `orders.js` | Private page for a custom-order request: timeline, reschedule call, approve design |
| `admin.html` + `admin.js` | Anisha's admin panel |
| `story.html` | Founder story, how ordering works, FAQs |
| `policies.html` | Shipping, returns, privacy, terms and contact (Razorpay requires these) |

### Content and config: `assets/data.js` is the single source of truth

`window.AAYENA = {...}` holds products, prices, specs, sizes, images, moods, announcements, taglines, `reminderDesigns` (all purchasable sticker designs with catalogue codes), `stickers`, `affirmations`, `colorways`, `lifestyle`, `reviews` (real ones only, currently empty) and `ugc`, plus `business` (policy page details), `shop` (shipping fee, dispatch promise, returns policy), `apiBase` and `googleClientId`.

- **The server prices orders from this same file.** `server/src/catalog.js` loads `../../assets/data.js` in a VM sandbox and merges admin overrides from the DB on top. One place to edit, and the browser can't change a price. Keep `data.js` loadable as plain JS with no imports.
- Product `specs` values set to `null` hide that row. `size: {w, h}` in cm shows a to-scale size guide.
- The sticker catalogue PDF is at `img/aayena-2027-sticker-catalog.pdf`. Reminder Mirror photos are in `img/rm/` (`*-close.jpg`, `*-board.jpg`).

### Frontend conventions

- `app.js` is shared by every page: header, bag, API helper, session. localStorage keys: `aayena-bag`, `aayena-user`, `aayena-products` (cached admin overrides).
- Each page has its own JS file. Scripts load in this order: `data.js` → `app.js` → the page script.
- Keep it dependency-free and fast. Images are local JPGs in `img/`.

## 4. Commerce flow (current decisions)

This changed several times. Here's where it ended up:

1. ~~WhatsApp ordering~~: **rejected as unprofessional.** Feedback, reservations and orders must **never** go to WhatsApp. They go by email to **business.anisha25@gmail.com** (`FEEDBACK_EMAIL` / `ADMIN_EMAIL`). Note: `data.js` still has `whatsapp` / `phone` fields. Don't build new WhatsApp CTAs.
2. ~~Call the customer for every order~~: also rejected as unprofessional.
3. **Now: a normal e-commerce flow** for fixed products (photos, dimensions and materials on the page, no customisation options except the Reminder Mirror's line/design). **Plus a separate custom-order path** handled by consultation with the customer (`custom.html` → `order.html`, with the call → design → approve workflow).

### Ready-made shop (`server/src/shop.js`)

- **Customers sign in with Google before ordering.** The browser gets a Google ID token, the server verifies it against Google's JWKS (`auth.js`), then issues its own HMAC session token `u.<id>.<exp>.<sig>`, sent as `Authorization: Bearer`.
- Customer accounts with saved addresses. Validation: Indian phone `^(\+?91)?[6-9]\d{9}$`, 6-digit PIN, Indian states list.
- **Razorpay** payments: create order → pay → verify signature, plus `/api/razorpay/webhook` (raw body kept for signature checks). The admin can also send a payment link or mark an order paid manually. Payments switch on only when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set.
- Shop order statuses: `placed → confirmed → packed → shipped → delivered` (or `cancelled`), with allowed transitions in `NEXT`. Courier and tracking show once shipped.
- **Product comments**: customers sign in to comment; the admin moderates them.
- `POST /api/messages`: contact form and Reminder Mirror reservations, emailed to `FEEDBACK_EMAIL`.
- Shipping is currently free (`shippingFee: 0`). Dispatch promise: "handmade to order · ships in 5–7 days". **No returns.** Damaged on arrival → unboxing video within 48 hours → free replacement. Safe shipping of fragile mirrors is still an open question.

### Custom orders (`server/src/index.js`)

- Statuses: `new, no_answer, call_done, design_sent, changes_requested, confirmed, paid, making, shipped, delivered, cancelled`. The customer gets an email on most changes (`EMAIL_ON`). The customer's private link uses an order code + token. Reference photos are stored in `order_images`.

### Admin panel

- Password login (`ADMIN_PASSWORD`, sessions signed with `ADMIN_SECRET`). Covers stats, shop orders, custom orders, customers (can block), comment moderation and product overrides (price, availability, badge, specs). Anisha uses it to track every order and delivery.

### Email and notifications (`notify.js`)

- **Resend** over HTTPS (`RESEND_API_KEY`). Chosen over a Gmail app password, and Render's free plan blocks SMTP ports anyway. The SMTP path is a fallback. With neither set, emails are logged to the console. The optional Telegram bot pings the admin about new orders.

### Backend env vars (Render; never commit `.env`)

`DATABASE_URL, SITE_URL, CORS_ORIGINS, ADMIN_PASSWORD, ADMIN_SECRET, SESSION_SECRET, GOOGLE_CLIENT_ID, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, RESEND_API_KEY, MAIL_FROM, REPLY_TO, ADMIN_EMAIL, FEEDBACK_EMAIL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, INSTAGRAM, DEV_LOGIN, PORT` (`SMTP_*` is only the fallback). `server/.env.example` and `render.yaml` predate Resend, Razorpay and Google sign-in, so add the new keys there too.

## 5. Working rules

- Show Red Flag and Reminder Mirror first wherever products are listed.
- Use the current product names everywhere, including alt text, emails, the sitemap and the admin panel.
- Lowercase, warm copy. One headline + one line + one button per section. Keep the oxblood/blush palette and the Instrument Serif + Figtree pairing.
- No WhatsApp. No fake social proof. No handwritten fonts. No new frameworks or build steps unless Kunal asks.
- Money and prices are computed on the server, never trusted from the browser.
- Check changes on mobile widths (iPhone SE ≈ 375px and iPhone 15 ≈ 393px) before calling them done.
- Vercel builds from `main`, and Render deploys `server/`, so merging into `main` puts a change live. Anisha is a collaborator on `helloamj/aayena` (her own GitHub account) and can push branches and merge PRs herself, as can Kunal.
- Work on a branch and open a PR. Never commit straight to `main`. Commit, push and merge only when asked.

## 6. Open items (as of 19 Dec 2026)

- Add **Cover Story** to `data.js`, with photos, size and price.
- Fill in real `size` / `specs` (dimensions, hanging, weight) and prices for Red Flag and Reminder Mirror.
- Bring README.md, DESIGN.md, `.env.example` and `render.yaml` in line with this brief.
- Shipping charges and safe packaging for fragile mirrors.
- Logo and mascot are still being refined.
- Reflect 2027 launch video and campaign assets.
