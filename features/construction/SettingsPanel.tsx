import { useRef, useState } from "react";
import { Button } from "@/design-system/components";
import { cursorColour, defaultPalette, type CursorColour } from "@/animation-engine";
import { defaults, easing, groups, modes, parseSettings, type Settings } from "./settings";
import styles from "./settings.module.css";

type SettingsPanelProps = {
  settings: Settings;
  toolCount: number;
  onChange: (next: Settings) => void;
  disabled: boolean;
  comparison?: boolean;
  grouped?: boolean;
  independent?: boolean;
};

function download(settings: Settings) {
  const json = JSON.stringify({ version: 1, settings }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "construction-settings.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SettingsPanel({
  settings, onChange, disabled, comparison, grouped, independent, toolCount,
}: SettingsPanelProps) {
  const file = useRef<HTMLInputElement>(null);
  const [message, report] = useState("");
  const multiple = grouped || independent;
  const palette = Array.from({ length: Math.max(defaultPalette.length, toolCount) },
    (_, i) => cursorColour(settings.palette, i));

  function changeColour(index: number, patch: Partial<CursorColour>) {
    const next = Array.from({ length: Math.max(index + 1, settings.palette.length) },
      (_, i) => cursorColour(settings.palette, i));
    next[index] = { ...next[index], ...patch };
    onChange({ ...settings, palette: next });
  }

  async function importFile(input: File) {
    if (input.size > 32768) return report("Choose a configuration up to 32 KiB.");
    try {
      const next = parseSettings(JSON.parse(await input.text()));
      if (!file.current || file.current.matches(":disabled")) return;
      onChange(next);
      report("Construction settings imported.");
    } catch (error) {
      const hint = error instanceof Error && !(error instanceof SyntaxError)
        ? error.message : "Invalid JSON.";
      report(hint + " Your settings are unchanged.");
    }
  }

  function selectMode(key: "elementMode" | "cardMode" | "groupMode", label: string) {
    return (
      <label>
        {label}
        <select value={settings[key]} onChange={e => onChange({ ...settings, [key]: e.target.value })}>
          {modes.map(mode => (
            <option key={mode} value={mode}>{mode[0].toUpperCase() + mode.slice(1)}</option>
          ))}
        </select>
      </label>
    );
  }

  function selectEase(key: "ease" | "cursorEase", label: string) {
    return (
      <label>
        {label}
        <select value={settings[key]} onChange={e => onChange({ ...settings, [key]: e.target.value })}>
          {Object.entries(easing).map(([value, name]) => (
            <option key={value} value={value}>{name}</option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <details className={styles.panel}>
      <summary>Construction settings</summary>
      <p>Changes apply to the next run. Durations use seconds at normal speed.</p>
      <fieldset className={styles.controls} disabled={disabled}>
        <legend className="sr-only">Construction configuration</legend>
        {Object.entries(groups).map(([group, scales]) => (
          <details key={group} open={group === "Orchestration" || group === "Playback and presets"}>
            <summary>{group}</summary>
            <div className={styles.grid}>
              {group === "Orchestration" && (
                <>
                  {!comparison && selectMode("elementMode", "Element mode")}
                  {multiple && selectMode("cardMode", "Card mode")}
                  {independent && selectMode("groupMode", "Group mode")}
                  {independent && (
                    <label>
                      Group order
                      <select value={settings.reverse ? "reverse" : "forward"} onChange={e =>
                        onChange({ ...settings, reverse: e.target.value === "reverse" })}>
                        <option value="forward">First to last</option>
                        <option value="reverse">Last to first</option>
                      </select>
                    </label>
                  )}
                </>
              )}
              {group === "Geometry" && selectEase("ease", "Geometry easing")}
              {group === "Cursor" && selectEase("cursorEase", "Cursor easing")}
              {scales.map(([key, name, min, max, step]) => {
                if (!multiple && (key === "count" || key === "cardStagger")) return null;
                if (!independent && key === "groupStagger") return null;
                return (
                  <label key={key}>
                    {name}<span>{settings[key]}</span>
                    <input type="range" aria-label={name} min={min} max={max} step={step}
                      value={settings[key]} onChange={event =>
                        onChange({ ...settings, [key]: event.target.valueAsNumber })} />
                  </label>
                );
              })}
            </div>
            {group === "Cursor" && (
              <fieldset className={styles.palette}>
                <legend>Construction cursor colours</legend>
                <p>Overlays follow their cursor colour until customised. Clear an override to match again.</p>
                <div className={styles.grid}>
                  {palette.map(({ colour, overlay }, i) => (
                    <div key={i}>
                      <label>Cursor {i + 1}
                        <input type="color" value={colour}
                          onChange={e => changeColour(i, { colour: e.currentTarget.value })} />
                      </label>
                      <label>Overlay {i + 1}
                        <input type="color" value={overlay ?? colour}
                          onChange={e => changeColour(i, { overlay: e.currentTarget.value })} />
                      </label>
                      {overlay && <button type="button" aria-label={"Clear overlay " + (i + 1)}
                        onClick={() => changeColour(i, { overlay: null })}>Clear override</button>}
                    </div>
                  ))}
                </div>
                <div className={styles.actions}>
                  <label><input type="checkbox" checked={settings.cursorLabels}
                    onChange={e => onChange({ ...settings, cursorLabels: e.currentTarget.checked })} />
                    Show cursor labels</label>
                  <Button size="sm" variant="secondary" onClick={() =>
                    onChange({ ...settings, palette: defaultPalette })}>Reset palette</Button>
                </div>
              </fieldset>
            )}
            {group === "Playback and presets" && (
              <>
                <div className={styles.actions}>
                  <Button variant="secondary" size="sm" onClick={() => {
                    onChange(defaults);
                    report("Construction settings reset.");
                  }}>Reset settings</Button>
                  <Button variant="secondary" size="sm" onClick={() => file.current?.click()}>
                    Import JSON
                  </Button>
                  <input ref={file} type="file" hidden accept=".json,application/json"
                    aria-label="Construction preset file" onChange={event => {
                      const input = event.target.files?.[0];
                      if (input) void importFile(input);
                      event.target.value = "";
                    }} />
                  <Button variant="secondary" size="sm" onClick={() => download(settings)}>
                    Export JSON
                  </Button>
                </div>
                <p role="status">{message}</p>
              </>
            )}
          </details>
        ))}
      </fieldset>
    </details>
  );
}
