# Aayena

Website for **Aayena**, handmade and fully customizable statement mirrors.

Live site: https://helloamj.github.io/aayena/

It is a static site served by GitHub Pages from the `main` branch. Orders go through WhatsApp.

## Pages

| File | What it is |
|---|---|
| `index.html` | Homepage: hero, shop by aesthetic, the drop, moodboard, Reflect 2027 teaser, Instagram, founder story |
| `shop.html` | All mirrors, with aesthetic filters, search (`?q=`) and sort |
| `product.html?id=garden` | Product page template (gallery, colourway, personalisation, size/delivery/FAQ) |
| `custom.html` | Build-your-own mirror with live preview, plus the vibe quiz |
| `affirmation.html` | Affirmation mirror launch: live line preview, Reflect 2027, reserve on WhatsApp |
| `story.html` | Founder story, how ordering works, FAQs |

## Editing content

Everything you'd normally change lives in `assets/data.js`: products and prices,
aesthetics, announcement bar messages, lifestyle photos and customer photos.

- **Dimensions:** set a product's `size: {w: 40, h: 50}` (cm) and a to-scale size guide appears on its page.
- **Room / customer photos:** add `{src, alt, caption}` entries to `lifestyle`. Entries with `src: null` show a "tag us" card.

## How checkout works

The bag is stored in the visitor's browser. Checkout asks for a name, city and notes,
then opens WhatsApp with the full order (items, personalisation, order ref) ready to send.
Price, delivery date and payment are confirmed in the chat.

See `DESIGN.md` for the design direction and reasoning.

## Ordering (checkout → call → design approval)

| File | What it is |
|---|---|
| `checkout.html` | Checkout form: details, address, call time, reference photos |
| `order.html?o=…&t=…` | Customer's private order page: timeline, reschedule call, approve design |
| `admin.html` | Anisha's order panel: call checklist, price, status updates |
| `assets/orders.js` | Logic for the three pages above |
| `server/` | Order API (Node + Postgres), deployed on Render |

Statuses: new → call done → design sent → approved → paid → being made → shipped → delivered
(plus couldn't reach, changes asked, cancelled). Every status change emails the customer.

Frontend is static (Vercel / GitHub Pages). Set `apiBase` in `assets/data.js` to the Render URL.
Backend env vars are listed in `server/.env.example`.
