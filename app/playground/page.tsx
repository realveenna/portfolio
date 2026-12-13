import type { Metadata } from "next";
import {
  Activity, Box, Component, LayoutGrid, Monitor, Moon, MousePointer2, Palette, Ruler, ScanFace, Sun, Type,
} from "lucide-react";
import { Fragment } from "react";
import { Colours } from "./Colours";
import { ComponentStudies } from "./ComponentStudies";
import { Cover, CursorStudy } from "./Editorial";
import { CursorProvider } from "./CursorStudio";
import { PortraitStudio } from "./portrait/PortraitStudio";
import { Layout, Motion, Shape, Spacing, Typography } from "./Samples";
import styles from "./playground.module.css";

export const metadata: Metadata = {
  title: "Editorial playground | Design system",
  description: "Review the portrait, typography, colour and interaction studies for the portfolio.",
};

const themes = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

const categories = [
  { name: "Typography", Icon: Type, Sample: Typography },
  { name: "Components", Icon: Component, Sample: ComponentStudies },
  { name: "Portrait Studio", Icon: ScanFace, Sample: PortraitStudio },
  { name: "Colours", Icon: Palette, Sample: Colours },
  { name: "Cursor", Icon: MousePointer2, Sample: CursorStudy },
  { name: "Spacing", Icon: Ruler, Sample: Spacing },
  { name: "Shape & depth", Icon: Box, Sample: Shape },
  { name: "Layout", Icon: LayoutGrid, Sample: Layout },
  { name: "Motion", Icon: Activity, Sample: Motion },
];

export default function Playground() {
  return (
    <div className={styles.playground} data-theme="system">
      <CursorProvider>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.brand}>
            <svg width="34" height="34" viewBox="-18 -18 36 36" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} transform={`rotate(${i * 30})`}
                  d="M-1 -17H2L1 -4H-1Z" fill="var(--mint)" />
              ))}
            </svg>
            Playground
          </div>
          <fieldset className={styles.themes}>
            <legend className="sr-only">Preview theme</legend>
            {themes.map(({ value, label, Icon }) => (
              <label key={value} title={label}>
                <input className="sr-only" name="theme" type="radio"
                  value={value} defaultChecked={value === "dark"} />
                <Icon aria-hidden="true" size={16} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </header>
      <main>
        <Cover />
        <fieldset id="specimens" className={`${styles.container} ${styles.categories}`}>
          <legend className="sr-only">Token category</legend>
          {categories.map(({ name, Icon, Sample }, index) => (
            <Fragment key={name}>
              <label>
                <input className="sr-only" type="radio" name="category"
                  value={name} defaultChecked={index === 0} />
                <Icon size={18} aria-hidden="true" />
                {name}
              </label>
              <section aria-label={name}>
                <Sample />
              </section>
            </Fragment>
          ))}
        </fieldset>
      </main>
      </CursorProvider>
    </div>
  );
}
