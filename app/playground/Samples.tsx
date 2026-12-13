import { ButtonMotion, ButtonStyles } from "./ButtonStudies";
import { TokenValue } from "./TokenValue";
import styles from "./editorial.module.css";

function Measurement({ name }: { name: `--${string}` }) {
  return (
    <code className="flex flex-wrap items-baseline justify-between gap-x-sm text-caption">
      {name}
      <span className="text-secondary">
        <TokenValue name={name} />
      </span>
    </code>
  );
}

const typeScale = [
  ["Display", "text-display font-signature"],
  ["Heading", "text-heading font-heading font-medium"],
  ["Body", "text-body font-body"],
  ["Label", "text-label font-technical"],
  ["Caption", "text-caption font-technical"],
];

const typefaces = [
  ["Space Grotesk", "Heading / body", "font-heading", "--font-heading · --font-body"],
  ["Michroma", "Signature", "font-signature", "--font-signature"],
  ["Geist Mono", "Technical", "font-technical", "--font-technical"],
];

export function Typography() {
  return (
    <>
      <article className={styles.feature}>
        <div>
          <p className="text-caption font-technical text-mint">02 / Field notes</p>
          <h2>The shape of <em>time</em></h2>
        </div>
        <div>
          <p>
            A click takes an instant. The pause that follows can feel much longer.
            I like to start with what happens in that gap.
          </p>
          <figure>
            <svg viewBox="0 0 400 60" aria-hidden="true">
              {Array.from({ length: 65 }, (_, i) => (
                <path key={i} d={`M${i * 6.2 + 1} 58v-${(3 + 53 * (1 - Math.cos(i / 5)) / (2 + i / 8)).toFixed(2)}`} />
              ))}
            </svg>
            <figcaption>Fig. 02 / Rhythm study</figcaption>
          </figure>
        </div>
      </article>
      <h2>Typefaces</h2>
      <ul className="grid gap-lg md:grid-cols-3">
        {typefaces.map(([name, role, family, tokens]) => (
          <li key={name} className="min-w-0 border-t border-border pt-md">
            <p className="font-technical text-caption text-mint">{role}</p>
            <p className={`my-sm text-heading ${family}`}>{name}</p>
            <code className="text-caption text-secondary">{tokens}</code>
          </li>
        ))}
      </ul>
      <h2>Type scale</h2>
      <ul className="divide-y divide-border border-y border-border">
        {typeScale.map(([role, className]) => (
          <li key={role} className="grid items-center gap-sm py-md sm:grid-cols-2">
            <span className={className}>{role}</span>
            <Measurement name={`--text-${role.toLowerCase()}`} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function Spacing() {
  return (
    <>
      <h2>Spacing scale</h2>
      <ul className="grid grid-cols-2 gap-md sm:grid-cols-3 lg:grid-cols-6">
        {["xs", "sm", "md", "lg", "xl", "2xl"].map((size) => (
          <li key={size} className="space-y-sm">
            <div className="flex h-32 items-center justify-center rounded-lg border border-border bg-surface">
              <div className="flex items-center border-x-2 border-foreground py-md">
                <div className="h-lg bg-accent" style={{ width: `var(--spacing-${size})` }} />
              </div>
            </div>
            <Measurement name={`--spacing-${size}`} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function Shape() {
  return (
    <>
      <ButtonStyles />
      <h2>Corner radii</h2>
      <ul className="grid grid-cols-2 gap-md lg:grid-cols-4">
        {["sm", "md", "lg", "full"].map((size) => (
          <li key={size} className="space-y-sm">
            <div className="grid h-36 place-items-center rounded-lg border border-border bg-surface">
              <div className="size-20 bg-accent" style={{ borderRadius: `var(--radius-${size})` }} />
            </div>
            <Measurement name={`--radius-${size}`} />
          </li>
        ))}
      </ul>
      <h2>Borders and interaction states</h2>
      <div className="grid gap-md sm:grid-cols-3">
        <div className="space-y-sm">
          <div className="grid h-24 place-items-center rounded-lg bg-muted">
            <div className="h-control w-24 rounded-md border-(length:--border-width) border-foreground" />
          </div>
          <Measurement name="--border-width" />
        </div>
        <div className="space-y-sm">
          <div className="grid h-24 place-items-center rounded-lg bg-muted">
            <div className="h-control w-24 rounded-md bg-surface outline-(length:--focus-width) outline-offset-(--focus-offset) outline-focus" />
          </div>
          <Measurement name="--focus-width" />
          <Measurement name="--focus-offset" />
        </div>
        <div className="space-y-sm">
          <div className="flex h-24 items-center justify-center gap-md rounded-lg bg-muted">
            <div className="size-control rounded-md bg-foreground" />
            <div className="size-control rounded-md bg-foreground opacity-(--opacity-disabled)" />
          </div>
          <Measurement name="--opacity-disabled" />
        </div>
      </div>
      <h2>Shadows</h2>
      <ul className="grid gap-md sm:grid-cols-3">
        {["sm", "md", "lg"].map((size) => (
          <li key={size} className="grid h-36 place-items-center rounded-lg bg-muted">
            <code
              className="rounded-md bg-surface px-lg py-md text-caption"
              style={{ boxShadow: `var(--shadow-${size})` }}
            >
              --shadow-{size}
            </code>
          </li>
        ))}
      </ul>
    </>
  );
}

const breakpoints = [
  ["sm", "sm:bg-accent sm:text-on-accent", "sm:block"],
  ["md", "md:bg-accent md:text-on-accent", "md:block"],
  ["lg", "lg:bg-accent lg:text-on-accent", "lg:block"],
  ["xl", "xl:bg-accent xl:text-on-accent", "xl:block"],
];

export function Layout() {
  return (
    <>
      <h2>Breakpoints</h2>
      <ul className="grid grid-cols-2 gap-md lg:grid-cols-4">
        {breakpoints.map(([size, colours, indicator]) => (
          <li key={size} className="space-y-sm">
            <div className={`flex h-24 items-center justify-center gap-sm rounded-lg bg-muted ${colours}`}>
              <span className="font-technical text-heading uppercase">{size}</span>
              <span className={`hidden font-technical text-label ${indicator}`}>Active</span>
            </div>
            <Measurement name={`--breakpoint-${size}`} />
          </li>
        ))}
      </ul>
      <h2>Dimensions</h2>
      <div className="space-y-md rounded-lg border border-border bg-surface p-lg">
        <div className="h-control max-w-page rounded-sm border-x-2 border-foreground bg-muted" />
        <Measurement name="--container-page" />
        <Measurement name="--spacing-control" />
      </div>
      <h2>Layers</h2>
      <div className="isolate flex justify-center -space-x-sm rounded-lg border border-border bg-surface py-xl sm:-space-x-lg">
        {["base", "raised", "overlay"].map((layer) => (
          <code
            key={layer}
            className="grid h-20 w-1/3 max-w-48 content-center justify-items-center rounded-md border border-border bg-surface font-medium shadow-md last:bg-accent last:text-on-accent"
            style={{ zIndex: `var(--z-${layer})` }}
          >
            <TokenValue name={`--z-${layer}`} />
            <span className="text-caption">--z-{layer}</span>
          </code>
        ))}
      </div>
    </>
  );
}

export function Motion() {
  return (
    <>
      <ButtonMotion />
      <h2 id="transition-speed">Transition speed</h2>
      <div className="group/preview rounded-lg border border-border bg-surface p-lg">
        <label className="inline-flex min-h-control cursor-pointer items-center gap-sm font-technical text-label">
          <input type="checkbox" className="size-5 accent-foreground" />
          Move markers
        </label>
        <p className="hidden text-label text-secondary motion-reduce:block">
          Reduced motion is on. Markers move instantly.
        </p>
        <ul className="my-lg space-y-xl">
          {["fast", "normal", "slow"].map((speed) => (
            <li key={speed} className="space-y-sm">
              <Measurement name={`--duration-${speed}`} />
              <div className="rounded-full bg-muted pr-lg">
                <div
                  className="transition-transform ease-standard group-has-checked/preview:translate-x-full"
                  style={{ transitionDuration: `var(--duration-${speed})` }}
                >
                  <div className="size-lg rounded-full bg-accent" />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Measurement name="--ease-standard" />
      </div>
    </>
  );
}
