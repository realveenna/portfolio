# Portfolio experience

The portfolio is a living digital magazine about a software engineer. A blank canvas becomes an editorial cover, then an interactive sequence of stories. The reader should meet the person behind the work before encountering a list of technologies. Use verified names, facts, images and project evidence. Keep each visible construction action tied to a change in the finished design.

## Editorial direction

- **Cover.** Pair the owner's name and a short first-person introduction with a prominent, recognisable self-portrait. Preserve the expression, hairstyle and eye line from the supplied photograph. On small screens reflow the title and portrait without covering either. The review copy remains provisional.
- **Reading sequence.** Move from the person to selected work. Open each story with a specific question or constraint, then show a decision, a detail of the implementation and the verified result. Give the reader a quiet space to read and a clear way to continue, go back or make contact.
- **Layout and light.** Use asymmetrical spreads, generous margins, thin rules, figure captions and deliberate shifts between full images and narrow copy. Use atmospheric violet for depth and signature type, mint for small accents and active states, and neutral surfaces for sustained reading. Maintain contrast in both themes. Avoid turning all content into identical boxed panels.
- **Type.** Use Space Grotesk for headings and reading text. Use Michroma sparingly for the personal wordmark or a short phrase. Preserve Geist Mono for navigation, buttons, captions, section numbers, dates, cursor labels, coordinates and measurements. Reserve uppercase for short labels such as “CURRENT EDITION / 2026”. Use restrained weights, responsive sizes and close display spacing with ample body leading. No decorative serif role.

### Reference observations

These are observations from the live sites and their Awwwards entries. Borrow principles only. Use original content, geometry and motion.

- [PDA Architecture on Awwwards](https://www.awwwards.com/sites/pda-architecture) · [Live site](https://pda.archi/en). Full-frame photography carries a sparse, widely spaced identity line. Scrolling changes the scale and framing of the imagery, making room for an off-centre introduction and a quieter project gallery. The menu isolates the selected destination before the new scene takes over. Keep that sense of a held frame, then a single change of emphasis. Preserve native scrolling.
- [Monument on Awwwards](https://www.awwwards.com/sites/monument) · [Live site](https://monument.tv/). Oversized, tightly set headlines cross an angular video crop. Small margin labels stay legible as the crop opens and the type leaves the frame. A split menu and an illustrated interlude give navigation a different tempo from reading. Translate the contrast in scale into a violet portrait, a short signature phrase and quiet mono annotations. Keep transitions brief and avoid repeated interstitials.

## Design review

At `/playground`, review the cover and an article spread alongside the type roles, palette and scales. Compare light, dark and system themes. Review the portrait construction, local displacement and return, and compare the cursor states. Support keyboard and touch alternatives to hover. Theme choices stay local to the preview.

### Component library

In **Components**, navigate between a responsive editorial composition, card and badge variants, and small, medium and large text fields. Change the artwork with named keyboard-operable controls and announce the new caption. Keep labels visible, associate hints and errors with their fields and retain visible focus. Check the stacked phone layout, wrapping links and badges, and multiple columns at wider sizes. The library must expose the rendered elements and their visual parts for independent styling without a construction timeline.

### Button studies

- Reserve the signature action for the landing page. Use a transparent surface, a thin mint or lavender outline and equal top-left and bottom-right diagonal cuts. On hover, keep the outline visible while a brighter segment follows all six edges, tint the surface and shift the arrow in its direction. Fade the segment in place on exit. Use a static highlight for reduced motion.
- Internal actions use a solid primary or outlined secondary with a 4px radius. Keep ghost actions quiet, use a drawing underline for editorial navigation, and give icon utilities an accessible name. No other variant uses the travelling stroke.
- Compare all six styles, three sizes, leading and trailing icons and five states in Shape & depth. Review drawing and hover independently in Motion. Use Geist Mono, legible theme pairs, stable layout, at least 44px targets, visible keyboard focus and native controls appropriate to the action or destination. Disabled controls cannot activate.

### Particle portrait study

Use the approved 1122 × 1402 PNG in `private/portrait-master.png`. Keep the full master unchanged. Apply the close-up crop, silhouette mask and luminance conversion only to derivatives. Preserve the expression, proportions and hairstyle. Presets affect rendering only. Use Cinematic for the editorial cover, initial Studio preview and Reset. Set portrait displacement to 5, dissolution to 2% and click ripple strength to 5 independently of the mist.

Redistribute the existing particle budget from the hair and shoulders towards the eyes, brows, nose, lips, cheekbones and jaw. Use local contrast and luminance edges to retain dark detail. Keep the facial area free of mesh lines.

Start with an empty portrait area. Sample the masked photograph into individual points. Stagger their growth from zero size and opacity in overlapping waves. Introduce violet, lavender and mint lighting as features emerge. Draw sparse connections as neighbouring points settle, keeping the eyes clear. Dissolve the edges into the page without a visible image rectangle.

After assembly, ease nearby points away from the visitor's pointer, dim them and stretch or dissolve attached lines. Restore the exact resting composition on leave. Clicking or tapping can send a short local ripple. Provide keyboard-accessible skip, replay and ripple controls. Reduced motion goes straight to a still particle portrait. Keep a masked static alternative without JavaScript or Canvas. This standalone review does not start the full website construction sequence.

The Milestone 1 hero at `/` shares the Cinematic treatment with the playground cover. Give the face a violet key light and a cooler mint edge. Let the hair and shoulders scatter into a separate field while retaining definition around the eyes, nose and lips. Keep the text readable on the left and stack the portrait below it on phones.

In **Portrait Studio**, compare nine presets and tune the portrait, spread, mesh and background independently of the cover. Support keyboard adjustments, pause, resume, replay, reset, named local presets and validated JSON exchange. A failed import must leave the current settings intact. Keep a still preview under reduced motion.

## Intentional construction and formation

Every designed visual element must support an intentional way to form from an empty canvas. This permanent requirement applies to every milestone and to the independent toolkit. A viewer should be able to see how each element acquired its final shape, content and styling. Fades and slides can support that process but cannot be the entire construction.

Choose the action to suit the element. Several simulated cursors may coordinate independent tasks. Background light, smoke, particles and other atmospheric effects may form organically without a cursor. Grow connections between settling points and form Rhythm Field bars along their waveform. Keep the finished composition stable as control passes to the visitor.

## Construction sequence

At `/playground` under **Cursor**, show the finished Card by default. Offer standalone, comparison, grouped and independent group scenes. Compare identical cards with shared parameters, selectable modes, independent replay and a shared start. Report stage, elapsed and completed seconds, active actions and visible tool counts per card.

Apply sequential, simultaneous or staggered scheduling independently to elements, cards and groups. Start in reading order and preserve dependencies within each part. Sequential actions wait for the entire preceding action, including media. Concurrent actions may proceed while an earlier image loads. Respect cursor and action limits. Pause, resume, replay, cancel and skip must affect all participating tasks. Validate JSON before applying it and keep current settings on error.

Give each simulated tool a stable configurable colour through tool changes. Match guides, selection handles, measurements and carets to its identity unless overridden. Keep labels off by default. Remove temporary colours and overlays at handoff.

1. Start the animated path on a blank canvas. Simulated cursors move and change tools to construct shells according to the selected schedule.
2. Select and position each shell. Show alignment guides, selection handles, coordinates and dimensions. Set width before height. Finish each card’s shell before revealing its content.
3. Construct each shell with its token colours, borders and radii. Reserve the final internal layout before revealing content.
4. Move the text tool to each text block. Type the main heading first, then supporting descriptions, captions and labels. Vary the character intervals and pause at word, punctuation and sentence boundaries. Follow the text with a blinking caret across line wraps without moving surrounding content.
5. Extend dividers to length, trace SVG paths with a drawing tool where appropriate and form decorative shapes from their geometry.
6. Position and size media frames, apply corner radii and reserve the intended aspect ratio. Show a theme-aware skeleton with subtle shimmer and minimal progress feedback while preparing an image.
7. Build and style badge containers before typing their labels. Position each button, expand width then height and show alignment guides and handles. Adjust its radius or chamfer, draw its border where applicable, apply surface and text colours, type the label and draw its SVG icon.
8. Reveal an image when both the sequence and the actual image are ready. Ease opacity, reduce blur and settle a small scale change. Remove the placeholder and progress indicator. Reuse the existing image request and avoid simulated upload controls.
9. Finish with restrained, theme-aware lighting and shadows. Progressively adjust shadow opacity, blur, spread and offset. Use subtle text depth only where it improves the typography.
10. Clear guides, handles, measurements and temporary effects. Let cursors exit naturally and activate normal interaction, including the independent signature hover stroke. No unfinished content should appear suddenly at handoff.

Keep cursor actions believable and coordinated. Decorative overlays stay out of the accessibility tree, never intercept input and leave the real cursor available. Support keyboard-accessible skip and replay, cancellation, resize and cleanup. Reduced motion and skip must lead directly to the usable final layout.

The same content and controls must remain available without the animation. Test the finished page with keyboard navigation and at narrow and wide viewport sizes. See [architecture](architecture.md) for implementation boundaries.

## After construction

- **Portrait.** Hand off the approved study to real pointer input after the full page is built or skipped. Remain still when idle. Touch must preserve scrolling and avoid persistent hover.
- **Visitor cursor.** A small circular dot tracks the real pointer. A tapered tail extends opposite movement with speed and contracts at rest. Links and buttons take priority with a larger circle that compresses briefly on press. Simulated designers never drive this cursor. Use only one visitor pointer during hover, press and slider capture, including nested controls and SVGs. Preserve the real hit point, native text selection, keyboard focus and platform cursors when custom rendering is unavailable or inappropriate.
- **Scroll and navigation.** Establish one visual connection per chapter change, such as a thumbnail becoming the next story's opening image. Let an image settle before asking the reader to absorb text. Avoid repeated entrance effects. Do not trap scrolling, delay navigation for a transition or take over back/forward, anchors or focus.

### Interactive backgrounds and decorative motion

#### RhythmField

Keep “Fig. 02 / Rhythm study” in **Typography** at `/playground` as the static reference for this planned reusable visual primitive. It must work independently of the portrait and smoky particle background. Preserve the thin vertical lavender bars, their varying heights along a smooth, tapering waveform and the technical Geist Mono caption.

- **Composition.** Support a horizontal row of vertical bars as shown in the study, or a vertical column of horizontal bars. Make bar spacing, width, resting height scale, colour, interaction radius, intensity and recovery speed configurable per instance.
- **Pointer response.** As the real pointer moves, smoothly lengthen or shorten nearby bars relative to their resting heights. The closest bars respond most. Taper the response progressively to zero at the radius so the wave travels continuously between bars. Leave distant bars still. As the pointer moves away or exits, ease each affected bar back to its exact resting height.
- **Accessibility and performance.** Keep the bars decorative and transparent to input. Preserve caption readability and layout throughout. Show the resting waveform without animation for reduced motion, touch or unavailable scripting. Update at most once per frame, pause hidden or off-screen work and stop when settled.

#### Smoky particle background

Layer soft violet mist on the left and mint mist on the right. Keep the type area dark. After assembly, a moving pointer leaves a gentle wake in the mist and dust. Faster movement carries them farther in the direction of travel. A click creates a local disturbance. Let both effects settle when input stops. Preserve the independent portrait response, motion pause, off-screen suspension and still background for coarse pointers and reduced motion. Heavier fluid, ink and metallic simulations remain deferred.
