# Dincharyaa — Design, UX, SEO & Performance Audit

_Audited 9 Dec 2026 against the running dev build (Next 16.5.1 / React 19.3), desktop 1440×900, tablet 820×1180 and mobile 390×844, Edge (Chromium) via Playwright._

## 1. Inventory

**Stack:** Next.js 16 App Router (`cacheComponents`), React 19, TypeScript, Tailwind v4, Three.js + R3F + Drei + Postprocessing, GSAP + ScrollTrigger, Motion, Lenis, Razorpay, Nodemailer (Zoho SMTP), MongoDB (optional, in-memory fallback). All dependencies are used; nothing to remove.

| Route | Sections |
|---|---|
| `/` | Hero (R3F ocean + turtle) · Marquee · Mood check-in · Name story · Fitness comparison (pinned) · Sessions & fees · How it works (horizontal pin) · Meet the psychologist · Breathe with the turtle (R3F) · Thought for today · Journals (R3F shelf + waitlist) · Notes + newsletter · Final CTA |
| `/about` | Page hero · Story + portrait · Credentials, training timeline, certificate lightbox · Mission/vision/pillars · Why the turtle · Marquee · CTA |
| `/services` | Page hero · Session cards · Audiences + "help with" · How it works · FAQ tabs (FAQPage JSON-LD) · CTA |
| `/journals` | Page hero · Journals shelf · Features grid · Corporate band · FAQ · CTA |
| `/awareness` | Page hero · Notes list · Indian-wisdom series · Free pages lead magnet · FAQ · Thought for today · CTA |
| `/corporate` | Page hero · Offer cards · Marquee · Process + bulk enquiry form |
| `/contact` | Page hero · Contact cards + crisis note · Enquiry form |
| `/book` | 4-step booking flow (session → slot → details → Razorpay → confirmed) |
| `/privacy-policy`, `/terms`, `/refund-policy` | Legal template |
| 404 | "This page swam away" |
| API | `/api/slots`, `/api/booking/create`, `/api/booking/verify`, `/api/enquiry`, `/api/newsletter` |

## 2. Findings

### A. Already good (keep)
- A real, ownable brand idea: _Wild Turtle × Bagru block print_ — booti motifs, stamped borders, Devanagari typography, turtle mark. This is the opposite of a generic therapy template.
- Copy is warm, specific and factually careful (paraphrased wisdom lines are labelled "Inspired by…", fees are transparent incl. GST, crisis line shown).
- Booking flow is complete and robust (slot holds, signature verification, emails).
- Heavy scenes are dynamically imported; Breath and Journals canvases already pause off-screen.
- Fraunces (variable, with optical italic) + Manrope are a strong editorial pairing and are self-hosted.

### B–E. Design issues

| Sev. | Where | Issue | Action |
|---|---|---|---|
| **Critical** | Home hero, mobile | 3D turtle sits on top of the eyebrow and headline; turtle cropped by the viewport. | Re-composed mobile scene: turtle shrinks and floats in the top band above the copy; copy anchored low with a scrim. |
| **High** | Home hero, desktop | Turtle cropped at right edge; seagrass reads as flat strokes and runs behind the trust line, hurting legibility; no seabed, no depth layering; scene appears ~2 s late with nothing in its place. | New environment: depth-layered tapered seagrass, caustic-lit seabed, volumetric rays, foreground bokeh, pointer + scroll camera rig, rim-lit turtle; CSS "poster" that renders instantly and stays as the fallback. |
| **High** | Header | Hindi sub-line collides with the wordmark; light glass on dark heroes reads as a grey slab. | Fixed logo leading; header switches to a dark-glass theme over dark sections. |
| **High** | Global | No visible keyboard focus style anywhere; no skip link. | Global `:focus-visible` ring + skip link. |
| **Medium** | Inner page heroes | All seven inner heroes are the same composition with an empty right half. | Breadcrumb + right-hand "at a glance" panel per page; breadcrumbs also emitted as JSON-LD. |
| **Medium** | Typography | Same heading clamp strings copy-pasted 40+ times with drift (`3.8rem`, `4.2rem`, `4.4rem`, `4.6rem`…); muted text at 45–55 % opacity fails AA at small sizes. | Tokenised type scale (`.type-*` utilities) and semantic text colours that pass AA. |
| **Medium** | Buttons | Three different button implementations with different heights/paddings. | One button style set (`.btn`, sizes, variants) used by Magnetic buttons and plain links. |
| **Medium** | Mobile menu | No Escape key, no scroll lock, focus not moved into the menu. | Fixed. |
| **Low** | Certificate lightbox | No Escape key / focus management. | Fixed. |
| **Low** | Toggle groups (moods, journals, FAQ tabs) | State not exposed to assistive tech. | `aria-pressed` / `aria-expanded` + `aria-controls`. |

### F. Technically incorrect
| Sev. | Issue | Action |
|---|---|---|
| **Critical** | `site.url` is `https://example.com` → canonical URLs, OG URLs, robots and sitemap all point at example.com. | URL now read from `NEXT_PUBLIC_SITE_URL` (documented in `.env.example`); **must be set to the client domain before launch**. |
| **High** | Social links and every article link are `#` — dead links in footer and article list. | Links with no real target are not rendered as links (articles show "On Medium soon"). |
| **High** | Page-transition curtain covers the first paint for ~1 s and fades all content from `opacity:0`, delaying LCP on every landing. | Curtain only runs on in-app navigations, never on first load or with reduced motion. |
| **Medium** | Hero WebGL renders every frame for the life of the page, even when scrolled far away. | Render loop pauses off-screen and when the tab is hidden; static frame for reduced motion. |
| **Medium** | Postprocessing + DPR 1.75 on phones. | Mobile gets a lighter scene (no composer, DPR ≤ 1.5, fewer instances). |
| **Low** | Devanagari font (99 KB) preloaded on every route though not needed for first paint. | `preload: false`. |
| **Low** | 404 page inherits the home title and is indexable. | Own title + `noindex`. |

### G. SEO opportunities
- No canonical tags, no Twitter card, no OG image → added per page (static branded OG image).
- No Organization / ProfessionalService / Person structured data → added using only facts present in `site.ts` (name, legal name, founder, qualification, phone, email, city, languages, published fees).
- Legal pages have no meta description → added.
- `keywords` meta is ignored by search engines → removed.
- Titles rewritten to lead with the searcher's intent while staying factual (see §3).

### H. 3D & motion opportunities (implemented)
- Hero: cinematic underwater environment with scroll-driven camera descent into the page.
- Header theme transitions, consistent motion tokens (one ease, three durations), reduced-motion respected by every GSAP/Motion/R3F system.

## 3. SEO page map

No external keyword tool was available in this environment, so terms are chosen from the services the site actually offers and phrased the way they are commonly searched — treat them as hypotheses to validate in Search Console after launch. No locations, credentials or outcomes were added that the site does not already state.

| Page | Primary intent | Title |
|---|---|---|
| `/` | online counselling India, mental fitness | Online Counselling & Mental Fitness in English and Hindi · Dincharyaa |
| `/services` | online counselling / therapy session fees | Online Counselling & Therapy Sessions — Fees & Booking · Dincharyaa |
| `/about` | counselling psychologist Lucknow | About Vidhanika Sishir Srivastava, Counselling Psychologist · Dincharyaa |
| `/journals` | guided journal India, Hindi journal | Guided Journals in Hindi & English, Written by a Psychologist · Dincharyaa |
| `/awareness` | Indian wisdom for mental health, mindfulness | Mental Fitness Notes & Indian Wisdom for a Steady Mind · Dincharyaa |
| `/corporate` | corporate wellness workshops India | Corporate Mental Wellness Workshops & Gifting · Dincharyaa |
| `/contact` | contact | Contact Dincharyaa Mind Wellness, Lucknow |
| `/book` | book counselling session online | Book an Online Counselling Session or Free Call · Dincharyaa |

## 4. Known limitations / client actions
1. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
2. Fill `site.social` (Instagram, LinkedIn, Medium) and article URLs — links appear automatically once real.
3. Testimonials: none exist in the content, so none were added (mental-health testimonials also need written client consent).
4. Core Web Vitals targets (LCP ≤ 2.5 s, INP < 200 ms, CLS < 0.1) must be confirmed on the production build with field data; dev-server numbers are not representative.

## 5. What was implemented (9 Dec 2026)

**Design system** — `src/app/globals.css`
- Semantic tokens (`text`, `text-muted`, `text-subtle`, `text-inverse-*`, `surface-*`, `line*`, `terracotta-cta`) with documented contrast ratios; gradients, scrims and shadows as CSS variables; motion easings as tokens.
- Type scale utilities: `type-hero`, `type-h1`–`type-h4`, `type-quote`, `type-lead`, `type-body`, `type-small`, `type-eyebrow`, `type-label` (Fraunces kept — variable optical sizes + true italic outperform DM Serif Display's single weight for this light, editorial style; no extra font loaded).
- One button system: `btn` + `btn-primary|dark|light|ghost` + `btn-sm`, used by magnetic buttons, links, forms and the booking flow.

**Hero** — new night-sea environment (`components/three/HeroScene.tsx`): caustic seabed shader, two depth layers of tapered seagrass with fog, volumetric shafts, fish school, distant turtles, rim-lit hero turtle with swept flippers, foreground bokeh, pointer + scroll camera rig. Instant CSS poster underneath (also the no-WebGL fallback), async shader compile, render loop paused off-screen, phones get a lighter scene (no post-processing, fewer instances, DPR ≤ 1.5, 30 fps cap, mounts on first interaction), reduced-motion renders a single still frame.

**Components** — adaptive light/dark header, accessible mobile menu (dialog, focus trap, Esc, scroll lock), inner-page heroes with breadcrumb + "at a glance" panel, new footer (closing CTA, crisis signpost, live-links only), FAQ rebuilt (all answers in DOM, tabs with arrow-key support), accessible certificate lightbox, mood check-in placeholder, unified forms with unique IDs, `aria-live` errors and focus rings.

**SEO** — env-driven canonical origin, per-page titles/descriptions/canonicals/OG/Twitter, static branded OG image, Organization + Person + WebSite + Offer JSON-LD, BreadcrumbList on inner pages, FAQPage matching visible content, improved sitemap priorities, 404 `noindex`.

## 6. Verification (production build, `next start`)

| Check | Result |
|---|---|
| `tsc --noEmit`, `eslint` | clean |
| All 12 routes × desktop 1440 / tablet 820 / mobile 390 | rendered & reviewed; no horizontal overflow |
| Console / page errors | none (only the intentional 404 test route) |
| E2E: free-call booking → confirmed; contact enquiry; newsletter IDs; mobile menu keyboard; skip link; FAQ in DOM; all internal links 200 | pass |
| Lighthouse mobile (home) | LCP 1.0–1.1 s · CLS 0 · TBT 1.2–2.2 s (was 5.9 s) · SEO 100 · Best practices 100 · A11y 97* |
| Lighthouse desktop (home) | LCP 0.4 s · CLS 0 |

\* the only remaining flag is the intentionally faint, `aria-hidden` decorative step numerals.
Lab TBT is measured with software WebGL in headless Chrome and over-states the cost on real GPUs; confirm with field data (Search Console CWV) after launch.
