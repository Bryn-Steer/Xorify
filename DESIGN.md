# Xorify design system

The rules behind www.xorify.com. Read this before changing a page. The implementation lives in `assets/css/site.css`, and pages are built by `scripts/build.py` (see README).

## Idea

Two overlapping circles: **found** and **trusted**. Customers choose the business in the overlap. Every page should help a visitor see that Xorify works on both, and on what happens after they get in touch. The four-stage growth system (Found, Trusted, Chosen, Answered) is how we present services, never as a disconnected list.

## Voice

- Founder-led, British English, plain and precise. Confident because of the work, not because of adjectives.
- Name the customer’s problem before the service. Headlines make a claim a reader could disagree with.
- Banned: unverifiable numbers, “award-winning”, “cutting-edge”, “passionate team”, “take your business to the next level”, invented urgency, guaranteed rankings.
- Every figure must be measured by us and traceable to a source (see `scripts/site/cases.py`). Client results belong to the client and are not published without written permission.
- Testimonials appear only with the client’s written approval of the exact wording.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | #0A1113 | Primary dark surface, body text on light |
| `--ink-2`, `--ink-3` | #111B1E, #1A272B | Secondary dark surfaces, image wells |
| `--paper` | #F8F6F0 | Default light surface |
| `--ivory` | #F2EEE4 | Alternate light surface, text on dark |
| `--mist`, `--dim` | #B7C3BF, #8A9B97 | Secondary text on dark (both pass AA) |
| `--muted` | #4D5957 | Secondary text on light |
| `--red` | #FF3B27 | The logo red. Accent fills only: buttons (with ink text), markers, rules |
| `--red-deep` | #B8230D | Red on light backgrounds (passes AA as text) |

Sections alternate dark and light to set the rhythm. Red is for one thing per view: the main action or the current item. No gradients, glows or drop shadows.

## Type

- **Instrument Serif** for display and headings. Italic carries the second half of a headline (`<em>`), in a muted tone.
- **Inter Tight** 400/500 for text and interface.
- **JetBrains Mono** for labels, eyebrows, numbers and captions: uppercase, tracked +0.12 to 0.16em.
- Scale: `.display`, `.h-xl`, `.h-lg`, `.h-md`, `.statement` (fluid with `clamp`). Body 17px with a 1.6 line height; measure about 40em.
- Fonts are self-hosted, two are preloaded, and metric-matched fallbacks prevent layout shift.

## Layout and spacing

- 1280px container, fluid gutters (20–48px). Spacing steps: 8, 16, 24, 40, 64 and a fluid section step (72–144px).
- Editorial structure: a label and headline column (5/12) beside content (7/12) on desktop; single column below 900px.
- Structure comes from hairline rules and numbering, not boxes. Cards are rare; rounded corners are only for pills and buttons (radius 2px elsewhere).
- Breakpoints: 640 (two columns), 900 (editorial split), 1000 (hero and feature splits), 1024 (full navigation).

## Components

- **Buttons**: pill, 48px minimum height. `btn--accent` (red with ink text) for the primary action, `btn--ghost` for the secondary one. One primary button per view.
- **Arrow link**: underlined text with a moving arrow for in-flow next steps.
- **Rows**: numbered rows for services, principles and process.
- **System**: the four-stage growth path; pass the current service to highlight it (`<!-- @system: websites -->`).
- **Problems**: three numbered failure modes, open columns.
- **Headline panels**: a project’s real headline set large in its own colour field. Use these instead of mock-ups. Only use a device render when it matches the delivered site, and caption it as a render.
- **Metric list and scorecard**: only for measured figures, always with a caption giving the source and date.
- **Journey and flow**: numbered steps derived from the delivered product.
- **FAQ**: native `<details>`; answers handle real objections.

## Imagery

Real photography of real businesses only, no stock. Show the actual product: live screenshots or headlines from the delivered code. Concept renders are never presented as delivered work. WebP, with explicit width and height, `srcset`, lazy loading below the fold, and `fetchpriority="high"` for the main image.

## Iconography

Typographic rather than pictorial: numbers, mono labels, arrows (→), hairline dashes and the red dot. No icon fonts.

## Motion

Purposeful and quiet. The hero circles slide together once, sections rise into place as they scroll in (CSS scroll-driven animation, only where supported), and hover states use underlines and small shifts. Everything is switched off with `prefers-reduced-motion`. Never animate the main headline (it is the largest contentful paint) or hide content until JavaScript runs.

## Quality bar

Before committing: `python3 scripts/build.py`, `python3 scripts/check_site.py`, then `npm run html`, `npm run browser` and `npm run lighthouse` in `tests/`. Targets: WCAG 2.2 AA with no axe violations, Lighthouse 95+ mobile and 98+ desktop, CLS under 0.05, no third-party requests before consent. Look at the pages at 390, 768 and 1440px wide, not just at the scores.
