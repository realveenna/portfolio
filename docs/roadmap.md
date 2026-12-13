# Portfolio roadmap

## Current state

Milestones 1, 2 and 3.1 are approved. The [reusable component library](design-system.md#component-library) is available at `/playground`. Compare **Components**, **Shape & depth** and **Motion** in each theme. The landing preview at `/` and the playground share the Cinematic hero and signature action. Site construction and heavier simulations remain future work.

The component checks cover typed prop constraints, native semantics, responsive grids, labels and descriptions, keyboard focus and activation, all six button styles and signature drawing. Edge checks include 320, 768 and 1280 CSS pixels, theme changes, reduced motion, forced colours and no-script cover links. Other browser engines and physical devices remain unverified.

The approved [Card construction studio](architecture.md#card-construction-prototype) runs under **Cursor**. The landing page and playground share the visitor cursor. Card timelines remain confined to the playground. Milestone 3.2 awaits separate authorisation.

## Long-term objective

Build an [independent development toolkit](architecture.md#long-term-toolkit-objective) from the playground, design system, reusable components, animation engine and visual effects. Apply this goal throughout the existing milestones. When extending a module, check whether another project could configure it through its typed public interface and follow a working example. Add reusable presets and configuration import and export where useful.

Keep the milestone order and current repository structure. Revisit package extraction once the interfaces are stable and a second project can demonstrate reuse. A monorepo remains a separate future decision.

## Acceptance criteria for every milestone

Apply the [permanent construction requirement](requirements.md#intentional-construction-and-formation) to all portfolio and toolkit work. For each new or revised visual element, identify how it forms, what initiates it and when it becomes interactive. Review a complete run from an empty canvas. Check that no part relies on a generic entrance alone or appears unfinished at handoff.

Verify reusable configuration, responsive alignment, theme consistency, stable layout and bounded rendering work. Test replay, cancellation, skip, reduced motion and the usable static fallback. These criteria also apply when extracting modules for another project.

## Development milestones

The close-up hero review includes matched desktop and mobile previews, fixed particle budgets, feature sampling, preset compatibility and pointer recovery. The cover, Studio and Reset share the approved Cinematic defaults of 5 displacement, 2% dissolution and 5 click ripple strength. The later background milestone covers production performance and further experiments.

| Milestone | Status | Acceptance criteria |
| --- | --- | --- |
| 1. Design foundations | Approved | Compare the cover, article (including the static “Fig. 02 / Rhythm study”), type scale and colour pairs in dark, light and system modes. Check recognisability, progressive dot growth, responsive density, mesh, skip, replay, ripple, recovery, static fallback, Portrait Studio presets, local lighting, settings import and export, cursor states and utility merging. Review all six button styles, sizes, states and the signature stroke in Shape & depth and Motion. |
| 2. Reusable UI component library | Approved | Button, IconButton, Typography, Container, Grid, Stack, Card, Navigation, EditorialLabel, Divider, MediaFrame, Badge and Input use shared tokens. Verify responsive composition, semantics, keyboard access, disabled states and independent styling targets. Keep the signature variant exclusive to the landing page and its specimens. |
| 3.1 Simulated cursor foundation and Card construction | Approved | Check standalone, side-by-side, grouped and independent scenes. Verify sequential, simultaneous and staggered scheduling, media readiness, geometry, typing, palette identity, preset exchange, replay, cleanup and accessible handoff. Verify a single visitor pointer during button presses and slider dragging. |
| 4. Portfolio composition | Planned | Integrate verified content and remaining pages. Verify the [construction sequence](requirements.md) across multiple cards, including the first heading character and each button label. |
| 5. Editorial interaction | Planned | Integrate the approved dot portrait and visitor cursor after construction. Verify rest, hover, leave, skip and replay. Check text selection, keyboard, coarse pointers, static alternatives and cleanup. |
| 6. Storytelling and navigation | Planned | Connect selected chapter changes and route transitions with a shared visual anchor. Check native scroll, deep links, focus, interrupted navigation, history and reduced motion. |
| 7. Interactive backgrounds and decorative motion | Deferred | Compare [RhythmField](requirements.md#rhythmfield) with the playground study in both orientations with the portrait and smoke disabled. Vary each setting. Sweep across bars and leave to verify progressive falloff, exact recovery and idle stop. Check reduced motion and frame cost. Separately evaluate one restrained pointer-responsive background. Check local click response, hidden-tab and off-screen pausing, device performance, touch and static fallbacks. Retain stills if the effect hurts readability or responsiveness. |
| 8. Release review | Planned | Check narrow and wide layouts, keyboard flow, motion preferences, input during playback, layout stability and runtime performance. Record results and outstanding risks. |

Follow the [module contracts](architecture.md) and the validation and approval rules in [AGENTS.md](../AGENTS.md).
