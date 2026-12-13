"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, Bookmark, Check, Download, Plus } from "lucide-react";
import { useState, type ComponentPropsWithoutRef } from "react";
import { Button, IconButton, type ButtonSize } from "@/design-system/components/Button";
import styles from "./buttons.module.css";

const variants = [
  { id: "signature", label: "Signature", role: "Landing" },
  { id: "primary", label: "Primary", role: "Main action" },
  { id: "secondary", label: "Secondary", role: "Supporting" },
  { id: "ghost", label: "Ghost", role: "Low priority" },
  { id: "editorial", label: "Editorial", role: "Navigation" },
  { id: "icon", label: "Icon", role: "Utility" },
] as const;

type Variant = (typeof variants)[number];
const sizes = [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]] as const;
const states = { rest: "Rest", hover: "Hover", focus: "Focus visible", active: "Active", disabled: "Disabled" };

type SampleProps = Pick<ComponentPropsWithoutRef<"button">,
  "inert" | "disabled" | "onClick" | "aria-pressed" | "aria-controls"
> & {
  item: Variant;
  size: ButtonSize;
};

function SampleButton({ item: { id, label }, ...props }: SampleProps) {
  switch (id) {
    case "icon":
      return <IconButton {...props} icon={<Bookmark />} aria-label="Inspect icon button" />;
    case "signature":
      return <Button {...props} variant={id} landing trailingIcon={<ArrowUpRight />} direction="up-right">{label}</Button>;
    case "editorial":
      return <Button {...props} variant={id} trailingIcon={<ArrowUpRight />} direction="up-right">{label}</Button>;
    case "primary":
      return <Button {...props} variant={id} trailingIcon={<ArrowRight />}>{label}</Button>;
    case "secondary":
    case "ghost":
      return <Button {...props} variant={id} leadingIcon={id === "secondary" ? <Download /> : <Plus />}>{label}</Button>;
  }
}

export function ButtonStyles() {
  const [variant, select] = useState<Variant>(variants[0]);
  const [size, setSize] = useState<ButtonSize>("md");

  return (
    <>
      <div className={styles.toolbar}>
        <h2>Button styles</h2>
        <fieldset className={styles.sizes}>
          <legend className="sr-only">Button size</legend>
          {sizes.map(([key, label]) => (
            <label key={key}>
              <input type="radio" className="sr-only" name="button-size" value={key}
                checked={size === key} onChange={() => setSize(key)} />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
      <p className={styles.hint}>Select a button to compare its states.</p>
      <ul className={styles.board}>
        {variants.map(item => (
          <li key={item.id}>
            <span className={styles.caption}>
              {item.role}
              {variant === item && <Check size={16} aria-hidden="true" />}
            </span>
            <SampleButton item={item} size={size} aria-pressed={variant === item}
              aria-controls="button-states" onClick={() => select(item)} />
          </li>
        ))}
      </ul>
      <h3 className={styles.heading} aria-live="polite">{variant.label} states</h3>
      <ul className={styles.states} id="button-states">
        {Object.entries(states).map(([state, label]) => (
          <li key={state}>
            <span className={styles.caption}>{label}</span>
            {state === "disabled" ? (
              <SampleButton item={variant} size={size} disabled />
            ) : (
              <SampleButton item={variant} size={size} data-preview={state} inert />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function ButtonMotion() {
  const [progress, setProgress] = useState(100);
  const [reduced, setReduced] = useState(false);
  const drawing = progress < 100;
  const motion = reduced ? "reduced" : undefined;

  return (
    <>
      <div className={styles.toolbar}>
        <h2>Button motion</h2>
        <label className={styles.toggle}>
          <input type="checkbox" checked={reduced} onChange={event => setReduced(event.target.checked)} />
          Preview reduced motion
        </label>
      </div>
      <p className={styles.hint}>
        <span className="motion-reduce:hidden">
          {reduced ? "Hover for static highlights." : "Hover to trace the outline or draw the underline."}
        </span>
        <span className="hidden motion-reduce:inline">Your system setting keeps the highlights static.</span>
        {" "}Drag the slider to draw the signature border. The link activates at 100%.
      </p>
      <div className={styles.motion}>
        <div>
          <span className={styles.caption}>Signature</span>
          <Button variant="signature" landing size="lg" data-motion={motion}
            href="#cover" constructing={drawing} style={{ "--button-draw-offset": 100 - progress }}
            trailingIcon={<ArrowUpRight />} direction="up-right">
            View cover
          </Button>
        </div>
        <div>
          <span className={styles.caption}>Editorial</span>
          <Button variant="editorial" data-motion={motion} href="#transition-speed"
            trailingIcon={<ArrowDown />} direction="down">
            Transition speed
          </Button>
        </div>
      </div>
      <label className={styles.draw}>
        Border drawn
        <input type="range" min="0" max="100" value={progress} aria-valuetext={progress + "%"}
          onChange={event => setProgress(event.target.valueAsNumber)} />
        <span>{progress}%</span>
      </label>
    </>
  );
}
