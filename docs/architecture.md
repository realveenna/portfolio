# Portfolio architecture

## Goal
A portfolio that appears to be constructed by simulated design cursors, with a reusable styling library and reusable animation engine.

## Boundaries
- `design-system/tokens/`: CSS-first theme and semantic design tokens (colour, typography, spacing, radius, shadows, motion).
- `design-system/themes/`: theme overrides.
- `design-system/components/`: accessible reusable React primitives.
- `design-system/utilities/`: shared styling helpers such as class merging.
- `animation-engine/actions/`: composable GSAP design actions.
- `animation-engine/cursors/`: cursor shape and positioning.
- `animation-engine/overlays/`: selection, dimension and alignment UI.
- `animation-engine/hooks/`: React lifecycle, cleanup, motion preferences.
- `animation-engine/timelines/`: generic timeline composition.
- `features/`: portfolio-specific UI and sequence composition.
- `app/`: routing and the global CSS entry point.
- `data/`: verified portfolio content.
- `tests/`: tests as the project grows.

The design system must not import the animation engine or portfolio features. The animation engine must not import portfolio features or hard-code their styles. Features compose both libraries. Use real semantic HTML for the final layout; derive temporary overlays from measured geometry. Preserve the existing Next.js CSS entry point and integrate token imports there in a later implementation task.

## Construction sequence
1. Blank canvas; establish the card layout shells together.
2. Show meaningful alignment, selection handles, X/Y and dimensions. Width grows before height.
3. Type the main heading first, then secondary text. Button shells precede button labels.
4. Animate radius, fill, borders and shadows toward their final token values; draw SVG decorations where appropriate.
5. Remove overlays; keep the finished website accessible and interactive. Provide skip, replay and reduced-motion behaviour.

## Milestones
1. Confirm the existing app builds, then set up the tokens and a reusable class helper.
2. Add a small set of primitives: Button, Card, Text, Container. Create a playground route only when it has content.
3. Implement one card construction action and test resizing, cleanup and reduced motion.
4. Compose the landing animation and remaining portfolio pages.
5. Verify quality; extract packages only once APIs have stabilised.
