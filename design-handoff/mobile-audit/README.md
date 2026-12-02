# Mobile audit — review package

Local-only mobile UX pass for the Sarthi site. Nothing in this folder has been
deployed. The "before" frames were captured from the live GitHub Pages site;
the "after" frames come from the local production build at the same viewports.

Open `index.html` for the visual review board.

## What changed

| Area | Before | After |
| --- | --- | --- |
| Viewport / notch | `width=device-width, initial-scale=1` | adds `viewport-fit=cover`; header, menu, footer and skip link respect `env(safe-area-inset-*)` |
| Sticky header | scrolled away because `overflow-x: hidden` created a scroll container | `overflow-x: clip` keeps sticky working; header stays pinned while scrolling; pinned with `position: fixed` while the menu locks the page |
| Menu button, 320px | 22 × 44px icon-only target | 44 × 44px minimum |
| Menu contact links | 25px line boxes | 44px minimum height |
| Footer links | ~24px line boxes | 44px minimum height with more row spacing |
| Form controls | 15.2px text | at least 16px, so iOS Safari does not zoom on focus |
| Textarea | 120px | 150px desktop, 170px phone, 288px at 200% text |
| Stage radios | already stacked below 620px | explicit one-column rule below 720px, 56px minimum card height |
| Hero heading | 64px at 430px wide | `clamp()` down to 58px at 430 and 53.6px at 375 |
| Touch motion | scroll fade still updated on touch | coarse pointers keep a static hero; pointer parallax remains fine-pointer only |
| Hero chakra | could extend beyond viewport | contained with no horizontal scroll; 550px wide at 430px viewport |
| Anchor to `#brief` | offset ignored notch height | `scroll-margin-top` includes the full header + safe area |

The sticky-header fix also repairs a real interaction bug: opening the menu
after scrolling, then closing it, could jump the page back toward the top. The
review board records the repaired behaviour.

## Verified locally

- Chromium/Playwright at 430 × 932, 412 × 915, 375 × 667, 320 × 568.
- 200% root text at 375 × 667 on Home, Services, Studio, Contact and Privacy.
- Zero horizontal overflow in every above case.
- Axe: 0 violations on mobile Home and Contact.
- All page-level controls and footer links measure at least 44 × 44px.
  Inline prose links (for example inside the privacy policy) stay in the text
  flow and use the WCAG 2.5.8 inline-link exception.
- Form fields 16px; 32px at 200% text. Radio cards one column. Textarea 170px;
  288px at 200% text.
- No-JS: content renders and the native `<details>` menu opens.
- Reduced motion: hero animation and custom cursor are disabled.
- Headless scroll sample: 56–59 fps across runs, no long tasks. This is indicative only.

## Safe-area and keyboard limitations

- Headless Chromium resolves `env(safe-area-inset-*)` to `0px`. The notch
  frames in this folder are produced by overriding the safe-area variables
  with 59px top / 34px bottom (portrait) and 59px left/right / 21px bottom
  (landscape). Layout maths is verified, but the final check must happen on a
  real notched iPhone.
- A real iOS soft keyboard cannot be driven headlessly. The keyboard frame
  shrinks the viewport to 375 × 380 and verifies the focused field stays below
  the header. Check the real keyboard once on device.
- 200% text is simulated with `font-size: 200%` on the root element, not the
  iOS text-size accessibility setting.

## Reproduce

```powershell
npm run build
npm run preview -- --port 4321
node scripts/mobile-audit.mjs http://localhost:4321/sarthi-technology after
node scripts/mobile-verify.mjs
node scripts/mobile-matrix.mjs
node scripts/mobile-deliverables.mjs
```

The capture scripts write raw frames to
`C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa/` and copy the review
assets here.
