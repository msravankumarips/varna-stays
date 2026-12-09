# Varna Stays website

A boutique-stay site for Hyderabad. Its scrolling, motion and page structure follow casamomo.at; the content, images and code are Varna's own.

## Run and deploy

```bash
npm install
npm run build        # outputs static site to dist/
npx serve dist       # preview locally
```

**Vercel:** import this folder as a project (or push to your GitHub repo). `vercel.json` already sets the build command, the `dist` output folder, clean URLs and image caching. `api/availability.js` deploys automatically as a serverless function.

## Where things live

| What | File |
|---|---|
| Stay names, descriptions, features, captions, contact details | `src/data.js` |
| Page HTML (home, stay template, book, about, contact, legal) | `scripts/pages.mjs` |
| All animation and interaction | `src/main.js` |
| Design tokens, layout, responsive rules | `src/styles.css` |
| Images (hero, parallax, galleries, flying objects) | `public/images/` |
| Availability backend | `api/availability.js` |

## Motion map (Casa Momo → Varna)

- Lenis smooth scroll (lerp 0.1) on every page
- Intro: wordmark fades in centred, hero image fades in, "VARNA" / "STAYS" split to opposite corners, then nav and tagline appear (plays fully once per session, faster after that)
- Hero image zooms slowly and the words drift at different speeds as you scroll; nav logo appears after the hero
- Big statement text: each word lights up from 15% to 100% opacity, tied to scroll (reverses on scroll up)
- Full-width image reveal: image grows from a centred window to full bleed, with inner parallax, then info chips appear
- Stays grid: staggered two columns, inner image parallax, cards fade 60% → 100%, custom "Stay Details ↗" cursor
- Pinned "tunnel": 8 objects fly toward the viewer one after another while the headline rotates in
- Whole-page colour morph: olive → cream → terracotta as sections cross the middle of the screen
- Philosophy boxes with line icons that draw themselves
- Reviews marquee + draggable card row
- Footer with giant wordmark rising into place
- Letter-roll hover on every link and button, curtain transition between pages, full-screen mobile menu
- Stay pages: sticky giant title with a 6-image gallery scrolling over it, sticky "Check Availability" button, features, illustrated Hyderabad map, other stays
- Respects `prefers-reduced-motion`

## Before launch

1. Replace the placeholder email/phone/socials in `src/data.js`.
2. Confirm each stay's features (marked as sample on the page).
3. Add real guest reviews (the review cards are placeholders; never publish invented ones).
4. Connect real availability in `api/availability.js` (iCal feeds from Airbnb/Booking, or Smoobu, Hostaway, Beds24).
5. Swap AI concept images for real photos of each flat, or label them as concept renders.
6. Regenerate images at higher resolution (hero/parallax ≥ 2400px wide, objects ≥ 1500px) for sharper full-screen effects.
7. Write the imprint, terms and privacy pages.
