# Shreenath Automobiles: website and workshop admin

Website and booking system for **Shreenath Automobiles**, a multibrand car workshop on Ratu Road, Ranchi.

- **Public site:** home, services (one page per service), accident repair, gallery, about, contact,
  booking and enquiry forms, and optional pickup & drop.
- **Admin (`/admin`):** dashboard, bookings and enquiries with call, WhatsApp and map tools, CSV
  export, and editing for every piece of site content.

Built with Next.js 16 (App Router), Payload CMS 3, and PostgreSQL (Neon). It deploys to Vercel.

> Content still needed from the owner (photos, hours, PIN code, map, review link, pickup details,
> domain) is listed in **[TODO.md](./TODO.md)**.

---

## 1. Local setup

Requirements:
- Node.js **22.23.5+ or 24 LTS** (see `engines` in `package.json`);
- a PostgreSQL database (a free Neon project is enough).

```bash
npm install
cp .env.example .env      # then fill in the values (section 2)
npm run migrate           # create the database tables
npm run seed              # services, brands, business details, and the first admin
npm run dev               # http://localhost:3000, admin at http://localhost:3000/admin
```

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server. Changes to collections are pushed to the database automatically. |
| `npm run build` / `npm start` | Production build and server. |
| `npm test` | Unit and integration tests (Vitest). |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript. |
| `npm run migrate:create` | Create a migration after changing a collection or global. **Commit it.** |
| `npm run generate:types` / `npm run generate:importmap` | Regenerate `payload-types.ts` / the admin import map after schema or admin-component changes. |

Live access-control test against a running site (checks that the public can't create or read
bookings or enquiries over REST or GraphQL, and can't export CSV):

```bash
LIVE_BASE_URL=http://localhost:3000 npx vitest run tests/live-access.test.ts
```

> **Can't connect to Neon locally (`ENOTFOUND …neon.tech`)?** Some home routers, including Jio
> Fiber, refuse to look up `*.neon.tech`. Set your computer's DNS to `1.1.1.1` and `8.8.8.8`.

## 2. Environment variables

All variables are documented in `.env.example`. **Never commit `.env`** (it is in `.gitignore`).
Only variables starting with `NEXT_PUBLIC_` reach the browser, so never put a secret in one.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URI` | yes | Postgres connection string. On Neon use the **pooled** string (`-pooler` in the host) with `sslmode=verify-full`. |
| `PAYLOAD_SECRET` | yes | Long random string that signs admin sessions: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Changing it logs everyone out. |
| `NEXT_PUBLIC_SITE_URL` | yes | `http://localhost:3000` locally, `https://your-domain` in production. Used for canonical URLs, the sitemap, Open Graph and JSON-LD. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | Used only by `npm run seed` to create the first admin. |
| `MEDIA_STORAGE` | production | `local` (development only), `vercel-blob` or `cloudinary`. |
| `BLOB_READ_WRITE_TOKEN` | with Vercel Blob | Added automatically when you connect a Blob store to the Vercel project. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | with Cloudinary | |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | recommended | Shared rate limiting for forms and admin login. Without it an in-memory limiter is used, which resets on every serverless cold start. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | optional | Cloudflare Turnstile on the forms, enabled only when **both** are set. The hidden honeypot field is always on. |

`neon init` may also add `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `NEON_*` keys. The app reads
only `DATABASE_URI`.

## 3. Seeding and the admin account

```bash
npm run seed              # safe to re-run
npm run seed -- --force   # overwrite seeded services, brands and business details with the defaults
```

The seed:
- creates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`, if that user doesn't exist yet;
- adds the 12 services and the car brands;
- fills **empty** business details in Site Settings.

It never changes an existing password. It never touches owner-only fields: hours, map, review
link, coordinates, social links or domain.

The admin password needs at least **12 characters**, with letters and numbers. It can't contain
common words (`password`, `admin`, the business name…) or the email name. If the database has no
users, `/admin` also offers a "create first user" screen.

Admin security:
- after 5 wrong passwords the account is locked for 15 minutes;
- each connection is limited to 10 login attempts per 15 minutes;
- sessions last 8 hours, in HttpOnly cookies that are HTTPS-only in production;
- there is no public sign-up: only an admin can add another admin (/admin → Users).

## 4. Using the admin (`/admin`)

**Dashboard.**
- Tiles show bookings by status plus new enquiries; click a tile to open that list.
- Panels list today's bookings, pickups today, the next 7 days and the latest enquiries.
- Every row has **Call** and **WhatsApp** buttons.

**Bookings.**
- Search covers name, mobile, registration, car and pickup area.
- Quick filters: All · Pending · Today · Next 7 days · Pickup requested · Confirmed. Use **Filters**
  for anything else (status, date, service, pickup).
- Open a booking to use the **Contact customer** card: Call, WhatsApp (with a polite starter
  message) and **Open in Google Maps** for pickups.
- Set the status: Pending → Contacted → Confirmed → Completed / Cancelled.
- **Internal notes** are visible only to admins.
- **Export these bookings (CSV)** downloads exactly the bookings the list is showing, with the
  current filter and search, including the pickup fields. It opens directly in Excel.

**Enquiries.** The same tools, with the statuses New → Contacted → Closed.

**Content.** Each change appears on the live site within seconds.
- **Services:** title, text, icon, photo, "What's included", and whether the service is visible.
- **Gallery:** upload photos with a category and alt text.
- **Testimonials:** real reviews only.
- **Brands:** the car brands you service.

**Site Settings.**
- **Business:** name, phones, WhatsApp, email, address, PIN code, and the **Pickup service
  available** switch with optional pickup details.
- **Opening hours.**
- **Location:** map embed, directions link, coordinates.
- **Google & social:** Business Profile link, review link, social links.
- **SEO & tracking:** production domain, share image, Search Console, Analytics.

A launch checklist at the top shows what's still empty.

## 5. Replacing photos

- **Gallery, service and brand photos:** upload them in `/admin` (Gallery, Services → Image,
  Brands → Logo). Every image needs alt text describing what it shows. Next.js serves resized
  WebP/AVIF automatically.
- **Homepage hero and workshop bay:** replace `public/images/hero-car.svg` and
  `public/images/workshop-bay.svg`, then update the file name where it's used if the extension
  changes (`src/components/home/Hero.tsx`, `src/lib/placeholders.ts`). Sizes and a grading guide
  that matches the site's look are in `public/images/README.md`.
- **Logo:** `public/brand/` and `src/app/(frontend)/icon.svg`.
- Use real photos of the workshop only, never stock photos presented as the workshop.
- In production, uploads must go to Vercel Blob or Cloudinary (`MEDIA_STORAGE`). Vercel's disk is
  temporary, so locally stored uploads would disappear.

## 6. Deploying to Vercel + Neon

1. **Neon:** create a project (region close to India, e.g. AWS Singapore `ap-southeast-1`). Copy
   the **pooled** connection string and change `sslmode=require` to `sslmode=verify-full`.
2. **Vercel:** import the Git repository (framework preset: Next.js, Node.js 24).
3. **Environment variables** (Project → Settings → Environment Variables, for Production and
   Preview):
   - `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL=https://your-domain`;
   - `MEDIA_STORAGE=vercel-blob`, then connect a Blob store under Storage, which adds
     `BLOB_READ_WRITE_TOKEN`;
   - Upstash Redis (Storage → Upstash), which adds the two `UPSTASH_*` keys;
   - optionally the Turnstile keys.
4. **Build:** Vercel runs `npm run vercel-build`, which applies database migrations
   (`payload migrate`) and then builds. Migrations live in `src/migrations` and must be committed.
5. **First admin:** run `npm run seed` once from your computer with `.env` pointing at the
   production database and `ADMIN_EMAIL` / `ADMIN_PASSWORD` set. Or open `https://your-domain/admin`
   and create the first user.
6. **Domain:** add it in Vercel → Domains (with and without `www`; redirect one to the other). Set the
   same URL in `NEXT_PUBLIC_SITE_URL` and in /admin → Site Settings → SEO & tracking → Production
   domain, then redeploy.
7. **Check:**
   - submit a test booking and confirm it appears in /admin as Pending, then delete it;
   - visit `/sitemap.xml` and `/robots.txt`.

Preview deployments should use a separate Neon branch, not the production database.

## 7. Post-launch SEO checklist

- [ ] `NEXT_PUBLIC_SITE_URL` and Site Settings → Production domain set to the real domain;
  `https://your-domain/sitemap.xml` lists real URLs, not localhost.
- [ ] **Google Search Console:** add the domain property, paste the verification code in Site
  Settings → SEO & tracking, submit `sitemap.xml`, and request indexing for the homepage and the
  main service pages.
- [ ] **Google Business Profile:**
  - website = your domain;
  - name, address and phone exactly as on the site (Shreenath Automobiles, Opposite Minakshi
    Cinema, Rani Sati Mandir Lane, Ratu Road, Ranchi, +91 90317 70186);
  - hours, categories ("Auto repair shop", "Car service station"), services and real photos.
- [ ] Add the **Google review link** and **map embed** in Site Settings. Ask happy customers for
  reviews, and reply to every review.
- [ ] Check the homepage and a service page in the **Schema Markup Validator** (validator.schema.org)
  and Google's **Rich Results Test**: AutoRepair, Service and BreadcrumbList should show no errors.
- [ ] Fill in **opening hours** and the **PIN code**; both feed Google's structured data.
- [ ] Same name, address and phone on **Justdial, Facebook and Instagram**. Add those links in Site
  Settings so they appear in `sameAs`.
- [ ] **Bing Webmaster Tools:** import from Search Console.
- [ ] Optional: **Google Analytics 4** ID in Site Settings.
- [ ] After 2–4 weeks: in Search Console, review the queries you show up for (e.g. "car service
  Ratu Road", "car denting painting Ranchi") and improve the matching service pages.
- [ ] Re-run Lighthouse on the live domain after adding real photos. Keep photos under ~400 KB.
