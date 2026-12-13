"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Crosshair } from "lucide-react";
import { Button } from "@/design-system/components/Button";
import { VisitorCursor } from "@/features/visitor-cursor/VisitorCursor";
import { cursorPath, defaultCursor, type CursorSettings } from "@/features/visitor-cursor/motion";
import styles from "./cursor.module.css";

const CursorContext = createContext<{
  settings: CursorSettings;
  update: (settings: CursorSettings) => void;
} | null>(null);

export function CursorProvider({ children }: { children: ReactNode }) {
  const [settings, update] = useState(defaultCursor);
  return (
    <CursorContext.Provider value={{ settings, update }}>
      <VisitorCursor settings={settings} />
      {children}
    </CursorContext.Provider>
  );
}

const controls = [
  ["size", "Resting dot size", 4, 14, 1, "px"],
  ["hoverSize", "Hover dot size", 10, 28, 1, "px"],
  ["maxTail", "Maximum tail length", 0, 60, 1, "px"],
  ["sensitivity", "Velocity sensitivity", .1, 3, .05, "×"],
  ["taper", "Tail taper", 0, 1, .01, ""],
  ["directionSmoothing", "Direction smoothing", 0, 1, .01, ""],
  ["contraction", "Tail contraction speed", 8, 45, 1, "/s"],
  ["hoverSpeed", "Hover transition speed", 8, 45, 1, "/s"],
  ["compression", "Click compression", 0, .35, .01, ""],
] as const;

export function CursorStudio() {
  const { settings, update } = useContext(CursorContext)!;
  const [sample, setSample] = useState("Rest");
  const radius = (sample === "Link" ? settings.hoverSize : settings.size) / 2;
  const length = sample === "Moving" ? settings.maxTail * (1 - Math.exp(-settings.sensitivity)) : 0;
  return (
    <div className={styles.studio}>
      <h2>Visitor cursor</h2>
      <p className="text-secondary">
        Move across the grid, then hover and press the button. Touch and reduced motion keep the native pointer.
      </p>
      <div className={styles.layout}>
        <div>
          <div className={styles.stage}>
            <Button variant="secondary" onClick={() => setSample("Link")}>Preview link state</Button>
          </div>
          <fieldset className={styles.samples}>
            <legend className="sr-only">Cursor preview</legend>
            {["Rest", "Moving", "Link", "Construction"].map(name => (
              <label key={name}>
                <input type="radio" name="cursor" value={name} checked={sample === name}
                  onChange={() => setSample(name)} />
                {name}
              </label>
            ))}
            <div className={styles.sample} aria-hidden="true">
              {sample === "Construction" ? <Crosshair size={18} /> : (
                <svg width="160" height="36" viewBox="-80 -18 160 36" fill={settings.color}>
                  <path d={cursorPath(radius, length, settings.taper)} />
                </svg>
              )}
            </div>
          </fieldset>
        </div>
        <div className={styles.controls}>
          {controls.map(([key, title, min, max, step, unit]) => (
            <label key={key}>
              {title}
              <input type="range" min={key === "hoverSize" ? Math.max(min, settings.size + 1) : min}
                max={max} step={step} value={settings[key]} aria-label={title}
                onChange={event => {
                  const next = { ...settings, [key]: event.target.valueAsNumber };
                  update({ ...next, hoverSize: Math.max(next.hoverSize, next.size + 1) });
                }} />
              <span>{settings[key]}{unit}</span>
            </label>
          ))}
          <div className={styles.actions}>
            <label>Cursor colour
              <input type="color" style={{ backgroundColor: settings.color }}
                value={settings.color === defaultCursor.color ? "#a4f5d8" : settings.color}
                onChange={event => update({ ...settings, color: event.target.value })} />
            </label>
            <Button size="sm" variant="secondary" onClick={() => update(defaultCursor)}>Reset cursor</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
