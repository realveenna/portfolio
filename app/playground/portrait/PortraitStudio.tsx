"use client";

import { useState, type CSSProperties } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { Portrait } from "../Portrait";
import { controls, directions, forces, presets, type Parameter, type PortraitSettings } from "./config";
import { PresetLibrary } from "./PresetLibrary";
import styles from "./studio.module.css";

const groups = {
  Appearance: ["count", "density", "spacing", "minSize", "maxSize", "opacity", "brightness", "contrast",
    "emphasis", "faceContrast", "featureBrightness", "peripheral", "randomness", "glow", "mint"],
  Background: ["smoke", "drift", "turbulence", "smokeGlow", "softness", "diffusion", "clusters",
    "swirl", "decayMs", "smokeRipple", "atmosphere"],
  Geometry: ["connections", "distance", "lineOpacity", "spread", "dispersion", "depth", "scale", "offsetX", "offsetY"],
  Construction: ["constructionMs", "stagger", "growth", "assemblyRandomness", "lineMs"],
  Interaction: ["radius", "strength", "dissolution", "recoveryMs", "ripple"],
} satisfies Record<string, Parameter[]>;

type Group = keyof typeof groups;
const hints: Record<Group, string> = {
  Appearance: "Lower peripheral density to move dots towards the face. Feature emphasis favours local contours. The mask and spacing limit the total.",
  Background: "Move across the mist to leave a soft wake. Adjust decay to change how long it lingers. Touch and reduced motion keep the mist still.",
  Geometry: "Distances use a 600-unit canvas. Placement is relative to the centre.",
  Construction: "Changes restart a finished build. Use Replay to watch the full sequence.",
  Interaction: "Move over the finished portrait or tap to send a ripple. Shorter recovery times return dots faster.",
};

function ParameterRow({ name, value, change }: { name: Parameter; value: number; change: (n: number) => void }) {
  const [label, min, max, step, , unit] = controls[name];
  const [draft, setDraft] = useState<string | null>(null);
  const range = { min, max, step };
  function commit() {
    if (draft) {
      const n = Math.max(min, Math.min(max, Number(draft)));
      change(Number((min + Math.round((n - min) / step) * step).toFixed(2)));
    }
    setDraft(null);
  }
  return (
    <div className={styles.row}>
      <label htmlFor={"slider-" + name}>{label} {unit && <small>{unit}</small>}</label>
      <input id={"slider-" + name} type="range" {...range} value={value}
        aria-valuetext={value + (unit ?? "")} onChange={event => change(event.target.valueAsNumber)} />
      <input type="number" {...range} aria-label={label + " value" + (unit ? " in " + unit : "")}
        value={draft ?? value} onChange={event => {
          const input = event.target;
          setDraft(input.value);
          if (input.value && input.validity.valid) change(input.valueAsNumber);
        }} onBlur={commit} onKeyDown={event => {
          if (event.key === "Enter") event.currentTarget.blur();
        }} />
    </div>
  );
}

export function PortraitStudio() {
  const [settings, apply] = useState<PortraitSettings>(presets.Cinematic);
  const [group, setGroup] = useState<Group>("Appearance");
  function adjust(key: Parameter, value: number) {
    apply(current => {
      const next = { ...current, [key]: value };
      if (key === "minSize") next.maxSize = Math.max(value, current.maxSize);
      if (key === "maxSize") next.minSize = Math.min(value, current.minSize);
      return next;
    });
  }
  return (
    <div className={styles.studio}>
      <div className={styles.top}>
        <h2>Portrait Studio</h2>
        <div className={styles.presets} role="group" aria-label="Portrait presets">
          {Object.entries(presets).map(([label, preset]) => (
            <button key={label} type="button" aria-pressed={Object.entries(preset).every(([key, value]) =>
              settings[key as keyof PortraitSettings] === value)} onClick={() => apply(preset)}>{label}</button>
          ))}
        </div>
      </div>
      <div className={styles.workspace}>
        <div className={styles.stage} data-atmosphere="" style={{ "--light": settings.atmosphere / 100 } as CSSProperties}>
          <Portrait settings={settings} />
        </div>
        <div className={styles.panel}>
          <fieldset className={styles.groups}>
            <legend className="sr-only">Portrait controls</legend>
            {(Object.keys(groups) as Group[]).map(key => (
              <label key={key}>
                <input type="radio" name="portrait-group" className="sr-only" checked={key === group}
                  onChange={() => setGroup(key)} />
                {key}
              </label>
            ))}
          </fieldset>
          <div className={styles.actions}>
            <button className="ds-button" type="button" data-size="sm" data-variant="ghost"
              onClick={() => apply({ ...settings, seed: crypto.getRandomValues(new Uint32Array(1))[0] })}>
              <Dices data-icon="leading" aria-hidden="true" /> Randomise
            </button>
            <button className="ds-button" type="button" data-size="sm" data-variant="ghost"
              onClick={() => apply(presets.Cinematic)}>
              <RotateCcw data-icon="leading" aria-hidden="true" /> Reset
            </button>
          </div>
          <p className={styles.hint}>{hints[group]}</p>
          {group === "Construction" && (
            <label className={styles.choice}>Assembly direction
              <select value={settings.direction} onChange={event =>
                apply({ ...settings, direction: event.target.value as PortraitSettings["direction"] })}>
                {directions.map(dir => <option key={dir}>{dir}</option>)}
              </select>
            </label>
          )}
          {group === "Interaction" && (
            <label className={styles.choice}>Cursor force
              <select value={settings.force} onChange={event =>
                apply({ ...settings, force: event.target.value as PortraitSettings["force"] })}>
                {forces.map(force => <option key={force}>{force}</option>)}
              </select>
            </label>
          )}
          {groups[group].map(name => (
            <ParameterRow key={name} name={name} value={settings[name]} change={n => adjust(name, n)} />
          ))}
        </div>
      </div>
      <PresetLibrary settings={settings} onLoad={apply} />
    </div>
  );
}
