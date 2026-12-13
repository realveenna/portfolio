import { useEffect, useRef, useState } from "react";
import { parseSettings, type PortraitSettings } from "./config";
import styles from "./studio.module.css";

const storageKey = "portfolio.portrait.presets.v1";
type Entry = { name: string; settings: PortraitSettings };

function readPresets(): Entry[] {
  const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  if (!Array.isArray(data)) throw Error();
  return data.map(({ name, settings }) => {
    if (typeof name !== "string" || !name.trim() || name.length > 60) throw Error();
    return { name, settings: parseSettings(settings) };
  });
}

export function PresetLibrary({ settings, onLoad }: {
  settings: PortraitSettings;
  onLoad: (settings: PortraitSettings) => void;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [name, setName] = useState("");
  const [message, report] = useState("");
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function refresh() {
      try { setEntries(readPresets()); }
      catch { report("Local presets unavailable. You can still import and export JSON."); }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function store(key: string, remove = false) {
    try {
      const previous = readPresets();
      const next = previous.filter(entry => entry.name !== key);
      if (remove || previous.length !== next.length) {
        if (!window.confirm((remove ? "Delete" : "Replace") + " preset “" + key + "”?")) return;
      }
      if (!remove) next.push({ name: key, settings });
      localStorage.setItem(storageKey, JSON.stringify(next));
      setEntries(next);
      setName("");
      report((remove ? "Deleted " : "Saved locally as ") + key + ".");
    } catch {
      report("Cannot write to local storage. Export JSON to keep your settings.");
    }
  }

  async function importFile(input: File) {
    if (input.size > 32768) return report("Choose a configuration smaller than 32 KB.");
    try {
      const next = parseSettings(JSON.parse(await input.text()));
      onLoad(next);
      report("Imported settings. Save a named preset to keep them in this browser.");
    } catch {
      report("Invalid or unsupported portrait JSON. Your settings are unchanged.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "portrait-settings.json";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className={styles.library} aria-label="Preset library">
      <h3>Preset library</h3>
      <div className={styles.tools}>
        <form onSubmit={event => { event.preventDefault(); if (name.trim()) store(name.trim()); }}>
          <input type="text" placeholder="Preset name" maxLength={60} aria-label="Preset name"
            value={name} onChange={event => setName(event.target.value)} />
          <button className="ds-button" data-size="sm" data-variant="primary" disabled={!name.trim()}>Save locally</button>
        </form>
        <button type="button" className="ds-button" data-size="sm" data-variant="secondary" onClick={download}>Export JSON</button>
        <input hidden type="file" ref={file} accept=".json,application/json" aria-label="Configuration file"
          onChange={event => {
            const input = event.target.files?.[0];
            if (input) void importFile(input);
            event.target.value = "";
          }} />
        <button type="button" className="ds-button" data-size="sm" data-variant="secondary"
          onClick={() => file.current?.click()}>Import JSON</button>
      </div>
      <p role="status" className={styles.hint}>{message}</p>
      <ul>
        {entries.map(entry => (
          <li key={entry.name}>
            <span>{entry.name}</span>
            <button type="button" className="ds-button" data-size="sm" data-variant="secondary"
              aria-label={"Load " + entry.name} onClick={() => { onLoad(entry.settings); report("Loaded " + entry.name + "."); }}>Load</button>
            <button type="button" className="ds-button" data-size="sm" data-variant="ghost"
              aria-label={"Delete " + entry.name} onClick={() => store(entry.name, true)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
