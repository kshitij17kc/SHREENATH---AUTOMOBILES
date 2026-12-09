# Before launch: content still needed from the owner

Everything below is entered in **/admin** unless noted. Until a field is filled in, the site simply
leaves it out: it never shows invented hours, ratings, prices or photos.

## Must have before going live

- [ ] **Domain.** Buy or confirm the domain, connect it in Vercel, then set:
  - Vercel env var `NEXT_PUBLIC_SITE_URL=https://your-domain` (no trailing slash)
  - /admin → Site Settings → SEO & tracking → **Production domain** (the same URL)

  Until then, canonical URLs, the sitemap and JSON-LD point at `localhost`.
- [ ] **Opening hours.** Site Settings → Opening hours. Shown in the footer, on the contact page and in Google
  structured data. Add a **Hours note** for holidays, e.g. "Closed on Holi and Diwali", if useful.
- [ ] **PIN code.** Site Settings → Business → PIN code (Ratu Road, Ranchi).
- [ ] **Real photos.** No stock photos presented as the workshop.
  - [ ] Homepage hero image (replace `public/images/hero-car.svg`; see `public/images/README.md`).
  - [ ] Workshop bay photo (replace `public/images/workshop-bay.svg`).
  - [ ] Gallery: at least 6–9 photos (workshop, team, before/after). /admin → Gallery. The gallery
    page shows "Photos are on their way" until the first photo is added.
  - [ ] Optional: one photo per service (/admin → Services → each service → Image).
- [ ] **Google review link.** Site Settings → Google & social → Google review URL. In Google Business Profile, use
  "Ask for reviews" and copy the link (`https://g.page/r/.../review`).
- [ ] **Map embed.** Site Settings → Location → Google Maps embed URL. In Google Maps open the business,
  Share → Embed a map → copy only the `src="…"` URL. Also fill in **Latitude / Longitude**: right-click
  the pin in Google Maps to copy them.
- [ ] **Pickup & drop details.** Site Settings → Business → Pickup details (optional). The site currently says only "Pickup & Drop
  Available" and that the workshop confirms timing and charges by phone. If you want to state
  charges or the areas you cover, write them in **Pickup details** (max 80 characters), e.g.
  "Within Ranchi city. Charges confirmed on call." Untick **Pickup service available** to hide pickup
  everywhere.

## Recommended

- [ ] **Testimonials.** Only real customer reviews, with the customer's permission (/admin → Testimonials).
  Until then the homepage shows an honest "No reviews published here yet" panel.
- [ ] **Social links.** Facebook, Instagram, YouTube and Justdial in Site Settings → Google & social.
  Each one appears in the footer and in Google structured data.
- [ ] **Brand logos.** Optional logo per car brand (/admin → Brands). Only use logos you are allowed to.
- [ ] **Open Graph image.** Site Settings → SEO & tracking → Social share image (1200 × 630), e.g. a real workshop photo
  with the name. The generated branded image is used until then.
- [ ] **Google Search Console verification code** and **Google Analytics 4 ID**: Site Settings → SEO & tracking.
- [ ] **Check every service's text** (/admin → Services), especially "What's included", so it matches
  what the workshop actually does.

## Technical (developer)

- [ ] Admin login: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` if you want `npm run seed` to
  create the admin (an admin already exists in the database, created from /admin).
- [ ] Delete the test bookings (#1, #5, #6, named "Test Booking (Claude)" / "Pickup Test (Claude)")
  in /admin → Bookings.
- [ ] Production services: `MEDIA_STORAGE=vercel-blob` (or Cloudinary), Upstash Redis for rate
  limiting, and optionally Cloudflare Turnstile. See README → Deploying.
- [ ] Local development on the Jio router: set the PC's DNS to 1.1.1.1 / 8.8.8.8 (the router refuses
  `*.neon.tech` lookups, so the database can't be reached).
