# Accessibility checklist

Target: **WCAG 2.2 AA**, with the extra requirements in the extended brief.

## Verified

- [x] Lighthouse in-app: **100 accessibility, 100 best practices, 100 SEO**.
- [x] axe-core: **0 violations** on home, services, studio, contact, privacy, 404 and `/design-system`.
- [x] Body copy is 18px Barlow, 1.65 line-height, dark ink on cream (contrast well above 7:1).
- [x] Hero entrance uses transform only; text is visible from first paint, so the animation cannot delay reading or LCP.
- [x] Gold is used for rules, marks and large display accents; small gold-adjacent text uses ochre or dark gold.
- [x] Footer navigation uses 16–18px Barlow links, 14px gold column headers, 16px list gaps and 4px arrow spacing; headers and links are centered in a strict three-column grid.
- [x] Skip link to `#main`; visible focus rings on all interactive elements.
- [x] Mobile menu is a native `<details>`; Escape closes it, focus returns to the summary, main/footer are inert while open.
- [x] Service-record tabs support ArrowLeft/ArrowRight/Home/End; selected state is exposed with `aria-selected`.
- [x] Form: real labels, required/optional states, inline errors, error summary with focus, `aria-invalid`, live sending/sent status, and a keyboard-reachable direct-email/WhatsApp fallback if EmailJS fails.
- [x] No-JS: hero, navigation via details, all five service-record entries and direct email/phone fallback remain usable.
- [x] 320px, 390px and 1440px layouts; 200% text size produces no horizontal page scroll.
- [x] Reduced motion: hero entrance, mandala rotation, motes, parallax, scroll fade, wave draw, cursor follower and service-record playback are disabled or static; the design remains complete.
- [x] Long hero loops have a visible, keyboard-operable **Pause motion / Resume motion** button with `aria-pressed`.
- [x] The pause control sits above the fold at 1440×960, 390×844 and 320×780, below the sticky header.
- [x] The decorative Ratha Chakra is `aria-hidden`, sits behind the copy at 22% opacity (15% on small screens), and is static under reduced motion and without JavaScript.
- [x] The hero wheel is inlined at build time, so it adds no late image request and the H1 remains the LCP element.
- [x] Footer top keeps the tagline left and full logo right in one row at all breakpoints; at 720px the navigation becomes a two-column grid with centered contents and Small Print spanning the full row.
- [x] Direct contact links use Barlow 500 at 18–20.8px with lining tabular numerals and high-contrast ink on paper.
- [x] The native scrollbar is hidden only when JavaScript is active; wheel, touch, keyboard and `Home`/`End` scrolling remain available. Without JavaScript the native scrollbar returns.
- [x] The fixed scroll rail is `aria-hidden` and pointer-transparent; it is an indicator, not a draggable control. Section headings still provide the document structure.
- [x] The scroll rail label fades after scrolling stops; reduced motion removes the fades. Labels are hidden below 900px so they do not cover mobile content.
- [x] No flashing; no scroll hijacking; no mandatory intro.
- [x] Page transitions disabled under `prefers-reduced-motion`.
- [x] All text/UI controls remain usable with the custom cursor disabled.
- [x] No content is hidden by an animation that never completes.

## Custom cursor

- [x] CSS custom cursor uses a mandatory fallback keyword: `cursor: url(...) 8 8, auto`.
- [x] The image is 32×32; gold dot has a dark outline for contrast on cream and night.
- [x] Enabled only with `(pointer: fine)` and `(prefers-reduced-motion: no-preference)`.
- [x] `input`, `textarea`, `select` and `option` use the native text cursor; the follower hides.
- [x] Touch/coarse pointers never initialise the custom layer.
- [x] Keyboard users never depend on the cursor; focus states are independent.
- [x] Follower is `aria-hidden` and `pointer-events: none`.

## Motion

| Effect | Reduced-motion state |
|---|---|
| Hero entrance | No animation; copy visible immediately |
| Ratha Chakra rotation | Static |
| Mandala rotation | Static |
| Ambient motes | Hidden |
| Pointer/scroll parallax | Disabled |
| Wave draw | Static divider |
| Cursor follower | Native cursor |
| Scroll rail | Progress remains; fades become instant |
| Service record play | Play button hidden; manual tabs remain |

## Measured on the final local production build

- Lighthouse: **100 accessibility, 100 best practices, 100 SEO**.
- axe: **0 violations** across all public pages and `/design-system`.
- Local: LCP **~230ms**, CLS **<0.01**, interaction-to-paint **under 150ms**.
- Fast 3G + 4× CPU: LCP **~2.2s mobile / ~2.3s desktop**; CLS **<0.01**.
- Initial transfer: **148KB**; 0 cookies; no third-party requests before the Sankalp form is submitted.
- Text zoom: 200% at 320px produces no horizontal page scroll.

## Known limitations

- The Sankalp form uses EmailJS to deliver the visitor auto-reply and studio notification. It has no server-side inquiry store; direct `mailto:` / `wa.me` actions remain as the failure fallback.
- External YouTube, Google Play and WhatsApp destinations have their own accessibility and privacy policies.
- A native `.fig` file cannot be produced here; the design system and tokens are the design handoff.
- The custom scroll rail is an indicator, not a draggable scrollbar. Hiding the native scrollbar is a deliberate visual choice; wheel, trackpad, touch and keyboard scrolling remain available.
