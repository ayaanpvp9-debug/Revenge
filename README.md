# Maison Aurelle — Beauty Is An Art

A cinematic luxury salon concept site, built from scratch with React, Vite,
Tailwind CSS v4, GSAP + ScrollTrigger, Lenis and Lucide icons.

> **Concept identity:** "Maison Aurelle" is a fictional example brand. All
> business details — name, address, phone, hours, prices, team members and
> testimonials — are clearly labelled placeholders, ready to be replaced with
> real salon information.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/ (single-file HTML + images)
```

## Make it yours (all in `src/data/site.ts`)

- `WHATSAPP_NUMBER` — the salon's WhatsApp number in international format
  (e.g. `"919876543210"`). Until set, links open WhatsApp's contact picker
  with the booking request pre-written.
- `GOOGLE_MAPS_EMBED_URL` — paste a Google Maps embed URL to replace the map
  placeholder in the Contact section.
- `CONTACT`, `SERVICES` (prices), `EXPERTS`, `TESTIMONIALS` — replace the
  placeholder copy with real details and verified reviews.

## Booking behaviour

The booking flow (`src/sections/Booking.tsx`) is a four-step request composer:
ritual → specialist/date/time → your details → review. Submitting **prepares**
a request locally — there is no backend, so the site never claims an
appointment is confirmed. The guest sends the prepared request to the salon
over WhatsApp, where the salon confirms personally.

## Deploy

`render.yaml` configures a Render static site (`npm install && npm run build`,
publish `./dist`). Any static host works the same way.

## Motion system

Directional motion blur is implemented in `src/lib/motion.ts`
(`bindVelocityBlur`, `blurToFocus`, `revealMaskedImage`, `revealSplitText`)
plus shared SVG filters (`#mb-hero-h`, `#mb-text-v`, `#mb-soft-h`). Blur
appears only during fast scroll/entrances and resolves to perfectly sharp
when settled. Heavy motion is automatically disabled on touch devices,
small screens, low-core devices and for `prefers-reduced-motion` users.
