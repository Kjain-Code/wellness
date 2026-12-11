# Dincharyaa Mind Wellness — website

Immersive 3D website for **Dincharyaa Mind Wellness Pvt. Ltd.** (Lucknow) — online counselling, therapy bookings with payment, guided journals and Indian-wisdom content. Theme: *Wild Turtle* × Bagru block print.

## Tech stack
| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4, self-hosted fonts (Fraunces, Manrope, Tiro Devanagari Hindi) |
| 3D | Three.js + React Three Fiber + Drei + Postprocessing (procedural turtle, ocean, journals — no model files) |
| Animation | GSAP + ScrollTrigger (pinned/horizontal/scrubbed scroll), Motion (UI, page transitions), Lenis (smooth scroll) |
| Payments | Razorpay Checkout (order create + signature verify) |
| Email | Nodemailer → Zoho Mail SMTP |
| Bookings DB | MongoDB Atlas (optional; in-memory fallback for local testing) |

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in keys (site works without them; payments/emails need them)
                             # NEXT_PUBLIC_SITE_URL must be the real domain in production (canonicals, sitemap, OG)
npm run dev                  # http://localhost:3000
```

## Design system
- Tokens, type scale (`type-*`) and buttons (`btn btn-primary` …) live in `src/app/globals.css`.
- Decorative Devanagari words use `<Watermark>` (SVG) — keeps them out of LCP, search snippets and screen readers.
- Dark sections set `data-nav-theme="dark"` so the header switches to its dark glass style.
- Full audit, decisions and test results: `docs/AUDIT.md`.

## Edit content
Almost everything lives in **`src/lib/site.ts`**: brand name, psychologist details, photo, certificates, contact, WhatsApp number, social links, session fees, weekly schedule, journals, articles, wisdom lines.

- Psychologist photo → put file in `public/images/` and set `psychologist.photo`.
- Certificates → put files in `public/certificates/` and add to `psychologist.certificates` (gallery with zoom appears automatically on About).
- Medium links → set `social.medium` (articles link there).

## Pages
Home · About · Counselling (services) · Book · Journals · Awareness · Corporate · Contact · Privacy · Terms · Refund & Cancellation · 404

## Booking logic
- Mon–Wed 11:00–19:00, Fri–Sun 09:00–17:00 IST, Thursday closed (`schedule` in `site.ts`).
- Paid sessions start on the hour; free 15-min calls every 30 min; 10-min buffer between bookings; 1 hour minimum notice.
- Free call → confirmed instantly. Paid → Razorpay order → payment → `/api/booking/verify` checks signature → confirmed + emails to client and owner.
- Pending payments hold the slot for 15 minutes.

## Deploy
Needs a Node.js host (API routes). Recommended: **Vercel** (connect repo, add env vars, point the client's domain) or a Hostinger/any VPS with `npm run build && npm start`.
