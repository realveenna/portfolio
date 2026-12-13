# Portfolio architecture

## Goal
An editorial portfolio with a cinematic, cursor-built opening. The final document, images and navigation work on their own. The design system provides the typography and themes, and independent motion systems progressively enhance the page.

## Long-term toolkit objective

Evolve the playground, design system, reusable UI components, animation engine and visual effects into an independent development toolkit for future projects. Keep the current single application and directory structure while the interfaces mature.

- Expose typed public interfaces for each module. Accept content, assets, targets and behaviour through configuration or composition. The host project owns routing, copy, personal imagery and page-specific choreography.
- Treat the playground as a consumer of the same interfaces available to other projects. Keep reusable preview controls separate from portfolio specimens. Provide small implementation examples with replaceable sample content.
- Where settings are worth sharing, offer named presets and validated, versioned configuration import and export. Keep project assets and private data out of exported settings. Check that a round trip preserves behaviour.

Before extracting a package, demonstrate that another project can use its public interface with its own content and defaults without importing portfolio routes, data or internal modules.

## Construction across the toolkit

The [permanent construction requirement](requirements.md#intentional-construction-and-formation) applies to every visual module. Keep the finished semantic layout usable on its own. Expose measurable targets and resolved styles for each part. The reusable engine supplies actions such as sizing, typing and path drawing. Effect modules own organic formation and their transition to live input. The host selects actions, coordinates simulated cursors and specifies dependencies and overlap.

Provide typed configuration for cursor travel, typing cadence and pauses, construction durations and stagger, drawing speed, shimmer, media timing and reveal properties, shadow parameters and finishing duration. Expose useful controls and examples in the playground. Keep actual media readiness independent of simulated timing.

Measure at layout changes, preserve wrapping and aspect ratios, batch frame updates and stop work when hidden or settled. Give each animated property one owner at a time. Replay resets every part. Completion, skip, reduced motion and cancellation must release temporary resources and converge on the same interactive result. Never require playback for access to content or controls.

## Boundaries
- `design-system/tokens/`: CSS-first semantic tokens for colour, typography, spacing, dimensions, borders, radii, shadows, motion, breakpoints, interaction states and layering.
- `design-system/themes/`: theme overrides.
- `design-system/styles/`: semantic CSS for native controls, independent of React and timelines.
- `design-system/components/`: reusable typed React primitives, native controls and the signature border.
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

Keep both libraries independent of routes, portfolio data and features. The design system has no GSAP or animation-engine dependency. Generic animation actions receive targets and use measured geometry and computed styles. Keep page order, copy, selectors and choreography in features. The final layout uses semantic HTML and remains usable without JavaScript or motion. Keep `app/globals.css` as the single global CSS entry point.

Use typed, responsive primitives. Compose conditional classes with clsx and tailwind-merge, and use Class Variance Authority for variants where useful.

## Current implementation

The [design foundations guide](design-system.md) covers CSS imports, font roles, scoped themes, token extensions and class merging. Next fonts expose raw variables on the root. Semantic roles separate body, heading, signature and technical uses. The playground owns its cover, article and cursor studies.

### Component boundaries

The [component guide](design-system.md#component-library) covers public exports, variants and extension points. Components accept native attributes, refs, class overrides and typed custom properties. They render the final layout immediately. Layout primitives compose with semantic children. A card is a neutral shell, so a future coordinator can size it independently of its content. Inputs associate visible labels, hints and errors with a native field. Navigation receives destinations and current state from its caller.

The public barrel has no client directive. Only the signature perimeter measures DOM geometry. The playground owns plate selection, study controls and all sample content. Attach construction code in a consuming client boundary using refs and scoped part selectors. Read the resolved size, fill, border, radius, shadow and type from the real elements. Preserve the original accessible text during any future typing effect. No timeline or route state belongs in the library.

### Button geometry and construction

`Button` and `IconButton` render native controls. `app/playground/ButtonStudies.tsx` owns selection, state comparisons and a manual border progress control. `design-system/components/SignatureBorder.tsx` measures the SVG and a CSS probe for resolved cut and stroke lengths. A scoped ResizeObserver updates both paths on size or token changes and disconnects on unmount. `design-system/utilities/chamfer.ts` calculates the six edges in local CSS pixels, accounting for the inset diagonal. A CSS polygon ring covers first paint and the no-script case.

Both decorative paths use `pathLength="100"`. Construction controls only `[data-border]` via `--button-draw-offset`. The independent `[data-signal]` stroke runs on eligible hover, pauses on exit and fades at the current offset. Touch, forced colours and reduced motion use a static highlight. The cover suppresses hover effects during local portrait assembly while retaining navigation.

The future coordinator owns placement, width, height, guides and handles. Animate the radius or cut on the shell, draw its outline, apply colour, type into `[data-label]` and draw the separate `[data-icon]` SVG. Use `data-constructing` to suppress feedback and native disabled or inert semantics to prevent input until the handoff. Restore navigation and clear the gate on completion or skip. Target the native control for visitor cursor feedback. Keep the SVG and measurement probe out of hit testing.

### Hero and Portrait Studio

`app/page.tsx` and `app/playground/page.tsx` share the editorial cover. Both covers, the initial Studio state and Reset consume `presets.Cinematic`. Its interaction overrides apply only to this preset, leaving the shared preset base and mist response intact. Only the playground mounts the tuning panel and preset library.

The narrow client boundary in `app/playground/Portrait.tsx` decodes only `portrait/portrait-luminance.png` for both views, offers Skip, Replay and Ripple, and disposes its scene on unmount. The photo supplies both samples and an accessible still fallback. No dotted bitmap is used.

- `portrait/PortraitStudio.tsx` supplies settings to its own preview. `portrait/config.ts` defines the controls, defaults, presets and import validation. `PresetLibrary.tsx` stores only named settings locally. Background light is a CSS gradient scoped to the preview.
- The scene waits 140ms after sampling or mesh edits before rebuilding the cloud. Timing edits reuse particle positions. Appearance and placement can update on a paused frame. React receives phase changes and aggregate counts while the scene owns all per-particle state.
- `portrait/particles.ts` measures gradients and local contrast within the close-up. A seeded weighted sampler relocates peripheral points before count and spacing limits apply. The mesh uses a neighbour grid and excludes the face. Keep the feature regions aligned with the crop when changing the source.
- `portrait/render.ts` draws antialiased points into a reusable RGBA buffer and submits one image update per frame, then draws live links. Separate light and dark ramps preserve facial shading. No WebGL or external renderer is required.
- `portrait/scene.ts` owns the portrait timing and visibility lifecycle. It caps resolution, reduces cover sampling below 430 CSS pixels while scaling dot diameter to preserve coverage, suspends off-screen or hidden work and stops scheduling frames once settled. The grid cursor specimen stays independent.
- `portrait/atmosphere.ts` owns a second decorative canvas. `mist.ts` layers evolving noise on a small reusable surface. Dust uses the same density envelope with depth-dependent movement. The portrait phase gates live motion. Reduced motion and coarse pointers retain a still. Hidden scenes stop scheduling frames.
- `portrait/interaction.ts` shares a single passive pointer stream per composition. Both renderers receive position and smoothed velocity. A decaying displacement grid carries the mist and dust together. The portrait keeps independent local coordinates and recovery.

### Card construction prototype

Open **Cursor** at `/playground`. The [Card study](../features/construction/CardStudy.tsx) owns the finished design, playback controls and React lifecycle. The server renders a complete, accessible Card. Playback is opt-in. Only the playground imports this feature.

Import `buildCard`, `ConstructionOverlay` and `moveCursor` from `@/animation-engine`. The engine receives elements directly. It has no knowledge of Card props, specimen content or routes.

1. Centre the finished shell in a positioned stage. Mount one `ConstructionOverlay` as its sibling. Supply the overlay, cursor, selection and readout elements alongside `stage`, `card`, a plain left-to-right `heading` and ordered `steps`. [Specimen.tsx](../features/construction/Specimen.tsx) maps semantic markup to the typed `ConstructionStep` union in reading order. Each text step needs a plain text node. The engine measures grapheme ranges without changing the layout.
2. Use `buildCard` for standalone playback. For groups, create a `prepareCard` task per card, combine cards with `orchestrate`, then combine the groups and call `playTask`. The studio supplies separate modes at each level. Convert stagger seconds to playback time by dividing by `speed`. Each card gates its elements on its shell and its finish on all elements. The media task waits for the existing image to settle and for its skeleton interval. Independent tasks can keep advancing.
3. Use `onUpdate` for elapsed time, stage and active counts. Keep one playback handle per independently replayable comparison side. Pause and resume the clock and CSS effects together. Cancel before replacing a run or unmounting. Skip restores interaction immediately. Resize rebuilds measurements at retained progress. Reduced motion, hidden stages and teardown release overlays, observers and temporary styles.
4. Assign `cursorId(lane)` by card and lane, independently of start order. Each tool layer inherits its own colour and optional indicator override. The six [base colours](../animation-engine/cursors/palette.ts) extend with deeper shades for larger scenes. Labels and colours belong to the overlay alone. For independent tools, call `moveCursor(timeline, cursor, { x, y, tool, duration }, position)` in a scoped GSAP context. Coordinates locate the hotspot in local CSS pixels. Tools include `pointer`, `resize`, `type` and `draw`.

Shared action defaults live in `constructionDefaults`. [Studio settings](../features/construction/settings.ts) add orchestration, speed and finishing values. Reset uses those modules. JSON files contain `version: 1` and `settings`. Validate keys, bounds, steps, modes, easing and hex colour pairs before replacing state. Older exports without `palette` and `cursorLabels` receive the default palette and hidden labels. Studio changes last for the current visit.

Open a Playwright CLI session at `/playground`. Use `playwright-cli -s=prototype run-code --filename=tests/construction.browser.js` for keyboard and lifecycle checks. Run `tests/comparison.browser.js` and `tests/visitor.browser.js` the same way for orchestration and pointer handoff.

## Motion systems

These contracts cover existing studies and future integration. Each system can be mounted and removed independently. The page coordinator in `features/` owns the order and passes elements, preferences and bounded parameters to reusable logic. Keep GSAP-specific work inside the engine. No module should discover portfolio content or reach into another system's timeline.

| System | Inputs and ownership | Handoff and fallback |
| --- | --- | --- |
| Construction | Generic actions, timelines, simulated cursors and overlays consume measured rectangles, text and resolved tokens. The feature supplies coordinated steps. | Complete, skip and reduced motion converge on the same usable layout. Dispose guides before enabling real-pointer effects. |
| Scroll storytelling | Chapter roots, media anchors and optional progress ranges drive a small number of local changes. Share easing with transitions. | Native scrolling and reading order always work. Pause off-screen scenes. Recalculate on resize and font readiness. |
| Page transitions | Route composition supplies outgoing and incoming anchors, navigation state and a cancellation signal. Match one image, edge or headline across the cut. | Never block routing on media. Restore focus and scroll according to navigation intent. Cancel stale effects on interrupted navigation. Direct visits and reduced motion render immediately. |
| Visitor cursor | Mount one `VisitorCursor` from `features/visitor-cursor` inside the themed root. Pass `CursorSettings` based on `defaultCursor`. The SVG head follows the real mouse while the filtered velocity vector shapes its tail. The frame loop sleeps at rest. | Keep simulated cursors independent. Set `data-visitor-pointer` on the document root only during custom tracking. Suppress native pointers across descendants, pseudo-elements and slider thumbs during capture. Text editing and selection, platform controls, `data-native-cursor`, forced colours, touch and reduced motion hand control back to the browser. |
| Portrait | Receive an approved image, static alternative, crop, density, palette, drift radius and return timing. Map the real pointer into the portrait's local coordinates. | Use stable rest positions. Limit displacement to neighbouring points, settle on leave and stop drawing. Keep a static image for loading, touch, reduced motion or failure. |
| `RhythmField` | The field owns its bar geometry and resting heights. The composition supplies the caption, orientation, styling and response settings. Map passive pointer samples into local coordinates independently of the portrait and smoke renderers. | Keep the static waveform available. Update only responding or recovering bars, stop at rest and restore the still immediately on reduced motion. |
| Background | The independent Canvas 2D study consumes real pointer samples and local click impulses. Keep the surface decorative, isolated and input-transparent. | Fall back to a static colour field. Review performance before extending to full-page fluid, ink or metal. |

### Lifecycle and performance

1. Render semantic content on the server. Only an enabled, ready construction path presents a blank canvas. Keep skip and replay accessible. Settle to the finished page on failure, cancellation or preference change.
2. After construction, activate eligible portrait, `RhythmField`, background and visitor interactions. A replay first suspends these systems and resets transient state. During navigation, only the transition owns the changing frame. Never write two transforms to the same target.
3. Share a passive stream of real pointer samples with opt-in effects. Coalesce to at most one update per frame. Use local bounds, cap pixel density and point count, and lower resolution or switch to stills when frame cost is high. Animate only while input or settling requires it. Measure on representative phones before enabling any mobile effect.
4. Observe viewport and document visibility. Pause off-screen or hidden work, clear stale input and remeasure when visible. On unmount, cancel frames, revert timelines and release subscriptions, observers and any renderer resources. Static artwork and keyboard operation must survive removal of every enhancement.

See the [experience requirements](requirements.md) for construction order and the [roadmap](roadmap.md) for milestones and acceptance criteria. Keep both libraries in the application until their APIs have stabilised.
