import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ConstructionOverlay, type ConstructionStep, type Metrics, type CardTargets } from "@/animation-engine";
import { Badge, Button, Card, Divider, EditorialLabel, Typography } from "@/design-system/components";
import type { Settings } from "./settings";
import styles from "./card-study.module.css";

const studies = [
  ["Afterglow", "The last light settles in bands of violet."],
  ["Waterline", "Thin lines divide the reflection from the sky."],
  ["Half-light", "Mint meets violet at the edge of the sun."],
  ["Still water", "The horizon becomes a single thread of light."],
];

export function Specimen({ index, reflection, settings }: { index: number; reflection: boolean; settings: Settings }) {
  const variant = (index + (reflection ? 1 : 0)) % studies.length;
  const [title, copy] = studies[variant];
  const { intensity, depth, offset, offsetX, spread, textIntensity } = settings;
  const media = (
    <div className={styles.art} data-part="media">
      <Image src="/afterglow.svg" width={780} height={300} loading="eager" unoptimized
        alt="A mint sun reflected in rippling violet water" />
    </div>
  );
  const caption = <Typography data-part="text" variant="caption" className="text-secondary">{copy}</Typography>;
  const badge = <Badge data-part="badge"><span data-badge-text="">SVG</span></Badge>;
  return (
    <div data-stage="" className={styles.stage}>
      <Card className={styles.card} padding="none" variant="outlined"
        style={{
          "--study-shadow": `${offsetX}px ${offset}px ${depth}px ${spread}px light-dark(rgb(0 0 0 / ${intensity}), rgb(0 0 0 / ${intensity * 1.25}))`,
          "--text-depth": `0 1px 2px rgb(0 0 0 / ${textIntensity})`,
        }}>
        <Typography as="h3" variant="heading">{title}</Typography>
        <div className={styles.details}>
          <EditorialLabel tone="mint" data-part="text">{`${reflection ? "Reflection" : "Colour"} study / 0${index + 1}`}</EditorialLabel>
          <Divider decorative data-part="divider" />
          {variant % 2 === 1 && caption}
          {media}
          {variant % 2 === 0 && caption}
          <div className={styles.actions}>
            {variant < 2 && badge}
            <Button data-part="button" size="sm" href="/afterglow.svg" trailingIcon={<ArrowUpRight />}>
              View artwork
            </Button>
            {variant >= 2 && badge}
          </div>
        </div>
      </Card>
      <ConstructionOverlay />
    </div>
  );
}

export function targets(stage: HTMLElement): CardTargets {
  const part = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
  const steps = Array.from(stage.querySelectorAll<HTMLElement>("[data-part]"), (target): ConstructionStep => {
    const kind = target.dataset.part;
    switch (kind) {
      case "divider": case "text": return { kind, target };
      case "media": return { kind, target, image: target.querySelector("img")! };
      case "badge": return { kind, target, label: target.querySelector("[data-badge-text]")! };
      case "button": return { kind, target, label: target.querySelector("[data-label]")!,
        icon: target.querySelector("svg")! };
      default: throw Error("Unknown construction part");
    }
  });
  return { stage, card: part('[data-component="Card"]'), heading: part("h3"), steps,
    overlay: part("[data-overlay]"), cursor: part("[data-cursor]"),
    selection: part("[data-selection]"), readout: part("[data-readout]") };
}

export function Measurements({ metrics }: { metrics: Metrics }) {
  const { stage, actions, cursors, elapsed } = metrics;
  return (
    <dl className={styles.metrics}>
      <div><dt>Stage</dt><dd>{stage}</dd></div>
      <div><dt>Elapsed</dt><dd>{elapsed.toFixed(1)} s</dd></div>
      <div><dt>Total</dt><dd>{stage === "Complete" ? elapsed.toFixed(1) + " s" : "—"}</dd></div>
      <div><dt>Actions</dt><dd>{actions}</dd></div>
      <div><dt>Cursors</dt><dd>{cursors}</dd></div>
    </dl>
  );
}
