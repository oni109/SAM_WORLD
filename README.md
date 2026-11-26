# Samuels Glam & Sam’s Pet World — website

A fast, static website (HTML, CSS and JavaScript, no build step). Open `index.html` in a browser, or host the folder on GitHub Pages, Netlify or Vercel.

## What’s on the site

| Page | Features |
|---|---|
| **Home** | Hero, the two divisions, recent-work gallery, how booking works, featured puppies, review carousel, bestsellers, social links |
| **Glam** | Service menu with prices and durations, three bridal packages, before/after slider |
| **Pet World** | Health promise, pets with filters, sorting and status (available, reserved or sold), pet detail pop-up, grooming and visit services, pet essentials |
| **Gallery** | Category filters with counts, masonry grid, full-screen viewer (arrow keys, swipe), “load more” |
| **Book** | Four-step booking: service → calendar and time slots → details → review. Shows a live price and the 30% deposit, then sends the request to WhatsApp and keeps a “Your requests” list in the browser |
| **Shop** | Search, filters, sorting, a cart saved in the browser, free-delivery progress, checkout with delivery zones and payment choice, order sent to WhatsApp |
| **About / Contact** | Story, values, FAQ, contact details, opening hours, contact form (sends to WhatsApp) |
| **Everywhere** | Site search (press `/`), light/dark theme, mobile menu, floating WhatsApp button, newsletter sign-up, booking and delivery policy |

## Editing content — `assets/js/data.js`

Everything the owner will change is in **`assets/js/data.js`**: WhatsApp number, phone, email, address, hours, services, packages, gallery, pets, products, delivery fees, reviews and FAQs.

**Set the real WhatsApp number first:** change `whatsapp: '2340000000000'` (digits only, starting with country code 234).

## Adding photos of past work

1. Put the photos in `assets/img/gallery/` (pets in `assets/img/pets/`, products in `assets/img/products/`).
   Resize them to about 1600px on the long side and save as `.jpg` or `.webp` so they load fast.
2. In `data.js`, fill in `src` for an item, for example:
   ```js
   { src: 'assets/img/gallery/bride-adaeze.jpg', cat: 'bridal', title: 'Soft bronze bride', note: 'White wedding · Eko Hotel' },
   ```
3. Categories are `bridal`, `traditional`, `occasion`, `editorial`, `gele` and `pets`. Add as many items as you like.
4. Optional before/after: add `before: 'assets/img/gallery/x-before.jpg'` to an item. It then shows a drag slider in the viewer and on the Glam page.

Items with an empty `src` show a styled placeholder, so the layout looks finished while photos are being collected. The first `bridal` and first `pets` photos also fill the home-page hero.

## Going live: next steps

- Real-time availability: the calendar currently uses demo “booked” slots (`isBooked` in `app.js`). Connect it to a booking backend or Google Calendar.
- Online payments: add a Paystack or Flutterwave payment link or inline checkout for deposits and shop orders.
- Newsletter: connect the footer form to Mailchimp, Brevo or similar.
- Add the Google Maps embed and real social links in `data.js`.

## Single-file version

`python3 tools/bundle.py . dist.html` builds the whole site into one self-contained HTML file (CSS, JavaScript and logo inlined). This is the version published as the shareable preview.
