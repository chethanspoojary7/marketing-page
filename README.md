# The Flash Marketing — Vante Scroll Hero (React)

Vite + React 19 + TypeScript rebuild of the Vante Flash site (HTML v2).
three@0.170.0 from npm — no CDN import map.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + vite build -> dist/
npm run preview  # serve the production build
```
Needs internet for Google Fonts (three.js is bundled from npm).

## Routes (HashRouter, so it works from any static host)
- `#/` — home: the Vante scroll hero (THE FLASH / MARKETING, 9-image ribbon, 3×3 grid), then Services, About, Case Studies, CTA
- `#/services/<slug>` — the 8 service detail pages
- `#/event-management` — Event Management (at the root, like the real site)
- any other hash — 404 page

## Structure
- `src/components/Hero.tsx` — the Three.js scroll hero, ported 1:1 from the spec-exact single file (same rail, timings, shader, grid; 9 local service images instead of 8 R2 videos)
- `src/pages/Home.tsx` — home sections (stats 500+/10x/98%, services, About 5+/200M+/50+/15+, case studies, CTA)
- `src/pages/ServicePage.tsx` — all 9 detail pages in the landing design language (giant split headline, hairline feature rows, landing CTA/footer)
- `src/data/services.ts` — the 9 services, event types, case studies
- `src/ui.tsx` — Get Started modal (6 fields, success state, no backend) + menu overlay
- `src/hero.css` — the Vante hero CSS, verbatim from the single file
- `src/site.css` — sections, detail pages, modal/menu CSS
- `public/img/` — the 9 service photos

## Content honesty
All copy is from theflash.in as audited. Key Features are shown only where the
original site captured them (omitted for Video Production, Performance Marketing
and SEO). No address, phone, email, social links or pricing — the original site
has none, so none were invented. The form has no backend: submitting shows a
success message.
