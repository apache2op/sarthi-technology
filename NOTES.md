# Sarthi Technology — build note

## Direction

**The Charioteer / The Long Road.** A manuscript-inspired software studio built around the uploaded gold chariot mark. Sarthi is the guide, not the warrior: the studio that stays for the whole road of a product — build, harden, run, care.

The visual world is cloth-cream paper, ink, turmeric gold, saffron, red ochre, forest and night. Cormorant Garamond carries the story, Barlow the explanation, Space Grotesk the labels and Noto Serif Devanagari the name. The uploaded logo is used as a bronze chariot lockup in the header, the gold symbol in the hero wheel hub, the gold favicon, and the complete gold logo in the studio and the footer. The background of the hero is the separate line-art Ratha Chakra.

The hero is a layered courtyard: a slowly turning mandala centred on the stage wheel, the separate Ratha Chakra behind the invitation, lotus-and-wheel service geometry, fourteen sparse gold motes, and the foreground message. “Begin the Journey” became **Set your sankalp**; the wheel and stage legend remain usable navigation.

I used the wheel, lotus, conch and bow as the line-art vocabulary. I did not use the Swastika: it is auspicious in its intended context, but too often misread globally for a client-facing studio. The same idea is carried by the wheel, lotus and conch without that risk.

## What changed after using it

The first pass was a service-manual direction. The Vedic/Mahabharat brief replaced that world, so the art direction, typography, palette and copy were rebuilt around the supplied chariot logo. The service narrative, 1,000-day record, ledger and inquiry builder survived.

The extended brief then added the cinematic layer:

- A scroll-reactive, pauseable hero with mandala rotation, pointer parallax, scroll fade and sparse motes.
- A custom gold dot/ring cursor, gated to fine pointers and no-reduced-motion; text fields keep the native I-beam.
- A Ratha Chakra line-art wheel behind the hero copy: a separate 40s background layer, not a replacement for the header/footer logo, with scroll fade, pointer parallax and a static reduced-motion state.
- A gentle transform-only entrance (no hidden copy, no LCP delay).
- A modular content boundary: `src/modules/content` domain → application → file adapter → interface, used by the page and exposed at `/api/hero.json`.
- A design-system page with motion and cursor states plus the enabled module registry.
- A fixed gold scroll rail with section names: the native scrollbar is hidden with JS, the label follows the reading position and fades after scrolling stops, and reduced motion removes the fades.
- `MOTION.md`, `ARCHITECTURE.md`, `ACCESSIBILITY.md` and Figma handoff frames.

Then I tested the production build like a visitor and fixed what broke:

- Removed the opacity step from the hero entrance. It was delaying LCP to ~3.4s on Fast 3G; the text is now visible from first paint and only translates.
- Fixed the reduced-motion state so the mandala remains as a static drawing rather than disappearing.
- Paused ambient loops when the hero leaves the viewport.
- Added no-JS handling: loops stop and the pause control is hidden when there is no JavaScript to operate it.
- Moved the pause control to the hero’s top-right on narrow screens so it stays above the fold at 320×780 while remaining aligned with the figure on desktop.
- Rebuilt the footer as two tiers: a two-column top with the tagline left and full gold logo right, then a strict three-column navigation grid. Removed the footer contact block and the old bottom-left logo; the top-right logo is now the only footer mark.
- Tightened the footer into a compact block: smaller vertical padding, a 200px logo, a smaller tagline, 40px column padding and an 18px footer-bottom gap. The footer now ends near the content rather than trailing into dead space.
- Centered the footer navigation contents in their grid tracks and added 14px between the kicker and the tagline.
- Removed the banyan/gopuram/riverbank hero landscape and moved the rotating mandala inside the stage wheel, so the animated wheel and figure wheel share one centre.
- Fixed the record plate caption overflow by widening the dashed note and right-aligning both lines inside it.
- Centered the studio name column so the logo, Devanagari word and transliteration share one visual axis.
- Centered the wheel caption against the wheel axis and changed the direct contact links on `/contact` to readable Barlow 500 with lining tabular numerals.
- Added the custom scroll rail and a no-JS fallback: with JavaScript the native scrollbar is hidden, progress and section names track the page; without JavaScript the native scrollbar returns. The label hides below 900px to keep mobile content clear.
- Increased footer column headers to 14px gold Barlow, links to 16–18px cream Barlow, standardised list gaps at 16px and set a 4px arrow offset.
- Removed the small hero seal, then kept the company symbol in the foreground wheel hub and moved “Sarthi · The guide” directly beneath it.
- Fixed the closed mobile menu contributing horizontal overflow, and the work-order watermark clipping outside the card.
- Removed a literal `\n` that rendered as “Vn” above the Sankalp Patra card.
- Replaced “Prepare brief” with “Prepare sankalp” and carried the sankalp language into the generated email/WhatsApp brief.
- Fixed heading hyphenation that was breaking “warrior” in the studio section.
- Fixed WCAG contrast on gold labels over paper and forest.
- Added `font-size-adjust`, subset fonts and compressed lazy-loaded logo assets. CLS is now under 0.01 on Fast 3G.
- Fixed 200% text reflow at 320px for the hero, studio and privacy pages.
- Rebuilt the hero, menu, record plate and full-logo studio section after reviewing them at mobile and desktop sizes.

## Verified

- `npm run build` passes; the static preview serves all pages, `/api/hero.json` and the redirects.
- Direct links, browser Back/Forward, `/aboutUs` → `/studio`, `/contactUs` → `/contact`, and a real 404 work.
- Inquiry flow tested with test data only. Validation, error summary, preview card, email/WhatsApp handoff, copy and `.txt` download work. Nothing was sent; the form opens the visitor’s email or WhatsApp app.
- Custom cursor: CSS image has a mandatory fallback, 32×32 image, gold dot + dark ring; only fine pointers and no-reduced-motion; text fields use the native I-beam and hide the follower.
- Pause motion control works with mouse and keyboard, exposes `aria-pressed`, and pauses the Ratha Chakra, mandala and motes. Reduced motion removes the loops, parallax, entrance, wave draw and cursor follower.
- The Ratha Chakra is 22% opacity on desktop and 15% on small screens, stays behind the copy, and is static with reduced motion or no JavaScript.
- Footer top keeps the tagline left and the logo right on one row at every breakpoint; the logo scales down on mobile instead of stacking. The three nav columns share equal grid tracks, 16px list gaps and 4px arrow spacing, then become a two-column grid at 720px with Small Print spanning the row.
- No-JS keeps the hero readable, the mobile menu usable, all five service-record entries visible, the native scrollbar available, and direct email/phone available.
- Scroll rail tested on home, services, studio, contact and privacy; labels resolve to the current section and fade out after 1.1s idle.
- 320px, 390px, 1440px; 200% text; Fast 3G with 4× CPU throttling.
- Lighthouse: **100 accessibility, 100 best practices, 100 SEO**.
- axe: **0 violations** on home, services, studio, contact, privacy, 404 and `/design-system`.
- Local: LCP **~230ms**, CLS **<0.01**, interaction-to-paint **under 150ms**.
- Fast 3G + 4× CPU: LCP **~2.2s mobile / ~2.3s desktop**; CLS **<0.01**.
- Initial transfer **148KB**; 0 cookies, no third-party requests before the Sankalp form is submitted.
- External links tested: YouTube, Google Play and WhatsApp all returned 200 at build time.

## Facts and limits

- Preserved: the Sarthi name, the six services, `info@sarthi.technology`, `+91 79859 84080`, and the WhatsApp number. No client logos, testimonials, certifications or fake case studies were invented.
- Public artifacts: the [@SarthiTechnology](https://www.youtube.com/@SarthiTechnology) teaching archive (362 lessons, 10.5K subscribers, 2.7M views, checked December 2026) and Pro Compass on Google Play (100+ downloads). If those are not the same Sarthi Technology entity, remove those two rows; the rest of the site stands on its own.
- The current site’s About page contained copy for “Grafixwale Arts” and several typos. That copy was not carried over.
- A native `.fig` cannot be exported from this local environment. The coded site is the high-fidelity prototype. `/design-system` is the component/type/motion/cursor manual; `/design-tokens.json` is the readable token set; `/design-tokens.figma.json` is a Tokens Studio import; `design-handoff/` contains the hero, footer, content and cursor frames. The hero SVG is `public/brand/ratha-chakra.svg`.
- The Sankalp form now posts through EmailJS (`service_jxv3a1a`) to two templates: an auto-reply to the visitor and a studio notification. The EmailJS SDK is loaded only when the form is submitted; direct `mailto:` / `wa.me` links remain as a fallback on failure. No credentials are committed; local values live in `.env`, and CI reads them from GitHub Actions secrets.
- Live preview: `https://apache2op.github.io/sarthi-technology/`. No real inquiries were sent during testing; EmailJS success and failure paths were exercised with mocked network responses.

## Run

```bash
npm install
npm run dev       # local
npm run build     # production output
npm run preview   # serve dist
```

Architecture: `ARCHITECTURE.md`. Motion: `MOTION.md`. Accessibility: `ACCESSIBILITY.md`. QA helpers: `scripts/qa.mjs`, `scripts/perf.mjs`, `scripts/axe.mjs`. Original logo: `assets/brand-source/sarthi-logo-original.png`.
