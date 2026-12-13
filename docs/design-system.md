# Design foundations

## Preview the approved design

Run `pnpm dev` and open [the playground](http://localhost:3000/playground). The cover starts in Dark for the violet and mint treatment. Choose Light or System to compare. Use Tab between controls, arrow keys within radio groups and Space on checkboxes.

- Watch the portrait grow from individual dots. Choose **Skip** for the finished portrait or **Replay** to restart. Move over the face to displace points, then move away to let them settle. Click or tap for a local ripple, or use the keyboard-accessible **Ripple** control for a centred pulse. Reduced motion shows the finished portrait immediately and disables the animated controls.
- Follow **Explore specimens** to the Typography spread. Compare the cover and the quieter field note before inspecting the type roles and size scale. Sample text is for visual review only.
- In **Shape & depth**, choose Small, Medium or Large. Activate one of the six examples to compare its rest, hover, keyboard focus, active and disabled appearances. Tab through the working buttons to check real focus. The comparison row uses still previews and a disabled native button.
- In **Motion**, hover **View cover** and **Transition speed**. Move off the outline mid-cycle and watch it fade in place. Drag **Border drawn** below 100% to inspect the construction stroke, then return to 100% to activate the link. Try **Preview reduced motion** or the system preference. The local checkbox affects only these two links.
- Choose **Cursor** and press **Build card** to inspect the simulated tools and measurements. Try **Replay**, **Skip** and resizing mid-build. Reduced motion and disabled scripting show the finished Card directly. The [construction example](architecture.md#card-construction-prototype) keeps the design system independent of GSAP.
- Select **Compare** and **Compare Both** to start sequential and simultaneous builds together. Change either mode or replay one side. **Grouped cards** starts with three related cards. **Independent groups** adds a second category with configurable scheduling and order.
- Under **Construction settings**, the approved defaults stagger elements by 0.55 s and cards by 0.8 s, run groups sequentially and use five cursors per parallel card. Cursor easing is `power2.out`. Skeletons run for 1.9 s at normal speed before reveal, subject to image readiness. **Reset settings** restores the approved configuration. Use **Export JSON** to save changes and **Import JSON** to reuse them.
- Under **Cursor** in settings, change individual colours, override overlays, toggle identification labels or select **Reset palette**. The first six tools use celestial mint `#B8EBD8`, soft lavender `#BBA6ED`, ice blue `#8BC9F4`, dusty rose `#EBAACB`, soft amber `#E7CD96` and periwinkle `#A8B5F5`. Labels start hidden.
- Below the Card, move across the Visitor cursor grid and press the preview button. Compare Rest, Moving, Link and Construction even without a mouse. The sliders and colour picker affect the playground for this visit. **Reset cursor** restores theme mint, an 11 px resting dot, 23 px hover dot, 32 px maximum tail, 1× sensitivity, 0.68 taper, 0.55 direction smoothing, 19/s contraction, 25/s hover response and 0.18 click compression. The landing preview shares these defaults.
- Resize in Layout to inspect active breakpoints. The Motion checkbox compares three durations with shared easing. Reduced motion moves the markers instantly.

In Colours, select HEX or CSS and activate a swatch to copy its current value. Clipboard access requires a secure context such as localhost and browser permission. Without JavaScript, the swatches show variable references and copying is disabled. Theme selection, category selection and transition speed comparison use native inputs and CSS. The button comparison controls need JavaScript. The page saves no preference.

## Use the foundation

`app/globals.css` imports Tailwind and then `design-system/index.css` once. The root layout uses `next/font` with Latin subsets, variable Space Grotesk and Geist Mono, and only regular Michroma with preloading disabled. A cold build can require network access. Fonts are served locally in the browser.

| CSS role | Utility | Use |
| --- | --- | --- |
| `--font-body` | `font-body` | Space Grotesk for general reading |
| `--font-heading` | `font-heading` | Space Grotesk for titles and section headings |
| `--font-signature` | `font-signature` | Michroma 400 for a short wordmark or expressive headline fragment |
| `--font-technical` | `font-technical` | Geist Mono for navigation, actions, labels, captions, dates and measurements |

To change a face, expose its loader variable in `app/layout.tsx` and update the corresponding role in `design-system/tokens/foundations.css`. Keep the raw variables on the root and update the specimen names. The existing sans and mono utilities alias body and technical. Font family and type scale remain independent. Combine `font-signature text-display` for a display specimen or `font-technical text-caption` for a 13px edition label. Use `text-mint` for small points of emphasis and pair a mint fill with `text-on-mint`.

```tsx
import { cn } from "@/design-system/utilities/cn";

const classes = cn("text-body text-foreground", compact && "text-label", className);
```

Pass consumer overrides last. The helper flattens conditional inputs and resolves conflicts within the same modifier, so a size override keeps the colour and a responsive override keeps the base rule.

The default theme follows the system. Set `data-theme` on the root or any subtree. Apply foreground and background at the boundary so inherited text also changes. For example, this snippet scopes a dark preview inside a light page.

```tsx
<section data-theme="dark" className="bg-background p-lg text-foreground">
  <h2 className="text-heading">Type scale</h2>
  <p className="text-body text-secondary">Body copy</p>
</section>
```

Use `data-theme="light"` or `data-theme="system"` to switch back. Use semantic colour utilities for theme-aware styling. Tailwind's default `dark:` modifier follows the OS independently. Pair the accent fill with `text-on-accent`. Use foreground or secondary for text on a neutral surface.

## Change or extend the tokens

- **Colours** live in `design-system/themes/schemes.css`. Edit the light and dark arguments together. Keep the variables on both `:root` and `[data-theme]` so compiled values resolve inside scoped themes. Map a new role in the `@theme inline` block in `design-system/index.css` and add its name to `app/playground/Colours.tsx`. The HEX preview reads opaque sRGB fills. Other formats fall back to CSS references.
- **Scales** live in `design-system/tokens/foundations.css`. The static theme keeps variables available to CSS and runtime inspection. Pair type sizes with their line heights. Use rem values for breakpoints, which Tailwind consumes at build time. Add corresponding specimens in `app/playground/Samples.tsx`. Use `TokenValue` for computed labels.
- **Motion and interaction** use custom properties directly, such as `transition-duration: var(--duration-fast)`. Include new transition durations in the reduced-motion rule. The global focus outline uses the shared colour, width and offset.
- **Class conflicts** for custom utility names may require an entry in `design-system/utilities/cn.ts`. Check both override orders and independent properties in `tests/cn.test.mjs`. Run `node --test tests/cn.test.mjs` on Node 24.

The preview targets modern browsers supporting `:has()` and CSS colour schemes. Check colour contrast, keyboard focus, narrow widths, system preference changes and reduced motion after editing the scales. Keep playground-specific controls and illustrations outside the reusable library.

## Component library

Open **Components** at `/playground`. Follow the section links, switch plates with Enter or Space and compare card depths, badge tones and input states. The artwork and field examples are local specimens. The first plate, section links and native fields render without scripting. Changing plates requires JavaScript.

Import the public components and their matching `NameProps` types from `@/design-system/components`. The consumer owns the heading hierarchy, real destinations, validation state and interactive handlers.

```tsx
import { ArrowRight } from "lucide-react";
import { Button, Card, EditorialLabel, Grid, Input, Stack, Typography } from "@/design-system/components";

<Grid columns={2} gap="xl">
  <Card variant="outlined">
    <Stack align="start">
      <EditorialLabel tone="mint">Plate 01</EditorialLabel>
      <Typography as="h2" variant="heading">Line studies</Typography>
      <Button href="#caption" variant="editorial" trailingIcon={<ArrowRight />} direction="right">
        Edit caption
      </Button>
    </Stack>
  </Card>
  <Input id="caption" label="Caption" hint="Describe the shape in one sentence." />
</Grid>
```

| Primitive | Options and behaviour |
| --- | --- |
| Container | Centred, full available width. Set `width` to `page` (default), `reading` or `full`. Outer gutters belong to the caller. |
| Grid, Stack | Grid accepts 1–4 columns, starting at one, up to two at `sm`, then the requested count at `lg`. Stack accepts `direction` (column or row), `align` and `wrap`. Both take `gap` from none through 2xl. Override individual breakpoints with classes. |
| Typography | Choose `as` (p, span or h1–h6) independently of `variant` (body, heading, display, signature, label or caption). |
| EditorialLabel, Badge | Short mono labels take muted, accent or mint `tone`. Badges take neutral, info, success, warning or danger. Communicate status with visible words. |
| Card | Non-interactive div. Combine `variant` (plain, outlined or raised) with `padding` (none, sm, md or lg). Place real links or buttons inside. |
| Divider | Horizontal or vertical `orientation`. Use `decorative` for spacing rules. A vertical rule stretches within its row. |
| MediaFrame | Supply a single accessible media element and optional `caption`. Choose natural, landscape (16∶9), square or portrait (4∶5) `ratio` and cover or contain `fit`. Supply alt text on the media itself. |
| Navigation | Pass `aria-label` and an `items` array of unique href and label pairs. Optional `currentHref` underlines the matching location or page. Links wrap in a row or stack with `direction="column"`. |
| Input | Required visible `label`, optional `hint`, `error`, native ID and sm/md/lg `size`. Error text sets invalid state. Both descriptions join existing `aria-describedby` references. Pass standard text-field attributes and events directly. |

### Styling and construction targets

Use `className` for utility overrides and `style` for native CSS or typed custom properties (`ComponentStyle`). Keep new variant maps in the owning module and combine complete class names with `cn`, consumer classes last. Extend shared scales in the tokens first. Maintain visible focus and the 44px minimum for actions.

Each root has `data-component`. Native refs point at the rendered element, including the actual input inside its labelled wrapper. Scope queries to the instance. Control the shell's position, dimensions, border, radius, background and shadow separately through CSS. Use text elements for type changes. MediaFrame exposes `[data-media]` and `[data-caption]`. Input exposes `[data-label]` and `[data-control]`. Buttons separate label, SVG icons and secondary outline (`[data-outline]`) from the shell. Set `constructing` to suspend button feedback and activation, then clear it at handoff. See [architecture](architecture.md#button-geometry-and-construction) for the two signature paths.

Run `pnpm exec tsc --noEmit` for the prop contract checks. With the dev server running, open `playwright-cli -s=library open http://localhost:3000/playground`, run `playwright-cli -s=library run-code --filename=tests/components.browser.js` and close with `playwright-cli -s=library close`.

## Button studies

`Button` defaults to a primary native button with `type="button"`. Supply `href` to render a link. Disabled links lose the destination and activation handlers. `IconButton` requires `aria-label` and `icon`. Pass SVG elements or icons forwarding SVG props to `icon`, `leadingIcon` or `trailingIcon`. The library hides decorative icons from assistive technology and marks each SVG with `data-icon`. For signature and editorial arrows, `direction` accepts `right`, `up-right` or `down`.

| `data-variant` | Use | Feedback |
| --- | --- | --- |
| `signature` | Prominent cover action only | Mint cut outline, travelling stroke and tinted surface |
| `primary` | Main internal action | Solid accent, paired text colour and pressed fill |
| `secondary` | Supporting action | Thin inset outline and tinted hover |
| `ghost` | Low-priority control | Clear at rest, light tint on hover |
| `editorial` | Story or project navigation | Underline on the label and directional arrow |
| `icon` | Named utility action | Square target and quiet surface feedback |

```tsx
<Button variant="secondary" size="md">Show details</Button>
<Button variant="signature" landing href="#specimens" size="lg"
  trailingIcon={<ArrowDown />} direction="down">Explore specimens</Button>
<IconButton aria-label="Bookmark" icon={<Bookmark />} />
```

Edit `design-system/tokens/buttons.css` for defaults. Override individual properties on a specimen to audition changes.

- `data-size` selects `sm`, `md` (default) or `lg`. Default minimum heights are 44, 48 and 56 CSS pixels. Adjust `--button-height`, `--button-padding`, `--button-gap`, `--button-icon-size` and `--button-icon-stroke` for the target and content.
- `--button-radius` uses the small radius. `--button-chamfer` sets both signature cuts to 12px. `--button-border-width` sets the stroke. `--button-border`, `--button-signature-border` and `--button-highlight` resolve at each theme boundary.
- Only `variant="signature" landing` mounts `SignatureBorder`. Reserve it for the cover and its design specimens. `--button-highlight-length` is a unitless distance on the 100-unit path, initially 23. `--button-cycle` and `--button-easing` set one lap to 1900ms linear. Keep `--button-draw-offset` independent, from 100 (empty) to 0 (complete).
- Adjust `--button-hover-opacity`, `--button-transition`, `--button-press`, `--button-focus-width`, `--button-focus-offset` and `--button-disabled-opacity` for feedback. Keep native disabled behaviour. Remove the destination and prevent activation for unavailable links. The playground uses `data-preview` only for inert state examples.

Run `node --test tests/chamfer.test.mjs` on Node 24 after changing the path geometry. Review both cuts at several label widths and compare hover, keyboard and reduced motion in each theme.

## Portrait study configuration

Open [the landing preview](http://localhost:3000/) for the dark Cinematic treatment, or choose **Portrait Studio** in the playground to edit an independent copy. Compare Subtle, Atmospheric, Cinematic, Dissolve and Experimental with the four original studies (Sparse, Balanced, Detailed and Wireframe). Use sliders or numeric inputs. **Randomise** changes the sampling seed. **Reset** restores the same Cinematic preset used by the editorial cover. Under **Interaction**, displacement is 5, dissolution is 2% and click ripple strength is 5. The separate **Background** ripple remains at 32%. Earlier version 1 files load with the smoke and additional spread switched off.

| Group | How to review |
| --- | --- |
| Appearance | Lower peripheral density to move dots towards the face. Feature emphasis favours high-contrast edges. Adjust facial contrast and feature brightness separately. The mask and spacing can reduce the actual count. |
| Background | Adjust turbulence, softness and diffusion for the mist. Set flow speed to zero to isolate the pointer wake. Pointer influence controls displacement and disturbance decay sets recovery time in milliseconds. Coarse pointers and reduced motion keep the mist still. |
| Geometry | Set particle spread to loosen the hair and shoulders. Edge dispersion controls the mask boundary. Adjust connections, depth, scale and position in a 600-unit square. |
| Construction | Change direction, duration, stagger, growth or line timing. Use Pause, Resume, Skip and Replay to inspect the build. Reduced motion shows a still. |
| Interaction | Compare Attract and Repel. Set the radius, displacement, dissolution, recovery time and click ripple strength. |

Save named presets in this browser or export a JSON file for reuse. Import accepts validated version 1 settings up to 32 KiB, including the distribution seed. Images are excluded. A rejected file leaves the preview unchanged. Save an imported preset locally to keep it after a reload.

Edit `app/playground/portrait/config.ts` for defaults, bounds and presets. Keep the group list in `PortraitStudio.tsx` and the import schema in sync when extending controls. The light and dark ramps live in `render.ts`. The cover uses 178 columns below 430 CSS pixels and scales dots with the sampling pitch. The studio keeps the selected density at all widths.

### Approved portrait source

`private/portrait-master.png` preserves the supplied 1122 × 1402 PNG unchanged. Keep it, the colour cutout and the previous source in `private/portrait-archive/` outside Git and the public directory.

- `scripts/portrait-mask.svg` defines alpha in original image coordinates. `private/portrait-masked.png` keeps the subject's colour and removes the background.
- `app/playground/portrait/portrait-luminance.png` is the only portrait shipped to the browser. Both the particle sampler and the still fallback use the masked 636px square starting at (238, 49). Treat this likeness as public on both routes. Cinematic retains the previous limits of 49,800 dots and 16,031 on narrow covers.
- Run `node scripts/prepare-portrait.mjs --check` locally to verify the approved master fingerprint and both pixel buffers. The offline script uses the Sharp codec installed with Next. Without `--check` it creates missing derivatives and refuses to overwrite files. Normal builds and preset edits require no preparation. Do not substitute other photographs or edit the master.

Run `node --test tests/portrait.test.mjs tests/studio.test.mjs` on Node 24 for deterministic sampling, assembly, displacement, recovery and ripple checks using synthetic pixel data. Also inspect the portrait with JavaScript disabled and with reduced motion enabled.
