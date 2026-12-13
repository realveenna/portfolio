"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./playground.module.css";

const palettes = [
  {
    title: "Core colours",
    tokens: ["accent", "mint", "foreground", "secondary", "background", "surface"],
  },
  { title: "Feedback", tokens: ["success", "warning", "danger", "info"] },
  {
    title: "Interaction",
    tokens: ["accent-hover", "accent-active", "on-accent", "on-mint", "focus"],
  },
  { title: "Structure", tokens: ["border", "muted"] },
];

function readHex(swatch: HTMLElement) {
  // Read the resolved sRGB fill, since the variable itself contains light-dark().
  const rgb = getComputedStyle(swatch).backgroundColor.match(/\d+/g);
  return rgb && rgb.length === 3
    ? "#" + rgb.map(channel => Number(channel).toString(16).padStart(2, "0")).join("").toUpperCase()
    : undefined;
}

export function Colours() {
  const root = useRef<HTMLDivElement>(null);
  const [hex, setHex] = useState<Record<string, string | undefined>>({});
  const [format, setFormat] = useState("hex");
  const [notice, setNotice] = useState<{ token: string; copied: boolean } | null>(null);

  useEffect(() => {
    const container = root.current!;
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    function readPalette() {
      const swatches = container.querySelectorAll<HTMLElement>("[data-swatch]");
      setHex(Object.fromEntries(Array.from(swatches, swatch => [
        swatch.dataset.swatch, readHex(swatch),
      ])));
    }

    function handleTheme(event: Event) {
      if (event.target instanceof HTMLInputElement && event.target.name === "theme") {
        readPalette();
      }
    }

    readPalette();
    preference.addEventListener("change", readPalette);
    document.addEventListener("change", handleTheme);
    return () => {
      preference.removeEventListener("change", readPalette);
      document.removeEventListener("change", handleTheme);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 1800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function copy(token: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice({ token, copied: true });
    } catch {
      setNotice({ token, copied: false });
    }
  }

  const ready = Object.keys(hex).length > 0;
  return (
    <div ref={root} className={styles.colours}>
      <label className={styles.format} hidden={!ready}>
        <span className="sr-only">Colour format</span>
        <select value={format} onChange={event => setFormat(event.target.value)}>
          <option value="hex">HEX</option>
          <option value="css">CSS</option>
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </label>
      {palettes.map(({ title, tokens }) => (
        <div key={title}>
          <h2>{title}</h2>
          <ul className={styles.swatches}>
            {tokens.map(token => {
              const name = token.replaceAll("-", " ");
              const value = (format === "hex" && hex[token]) || `var(--${token})`;
              const copied = notice?.token === token && notice.copied;
              return (
                <li key={token}>
                  <button type="button" disabled={!ready} onClick={() => copy(token, value)}
                    aria-label={ready ? `Copy ${name} ${value}` : undefined}>
                    <span className={styles.fill} data-swatch={token}
                      style={{ backgroundColor: `var(--${token})` }} />
                    <span className={styles.name}>
                      <span>{name}</span>
                      {ready && (copied
                        ? <Check size={16} aria-hidden="true" />
                        : <Copy size={15} aria-hidden="true" />)}
                    </span>
                    <code>{value}</code>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <span role="status" className={styles.notice}>
        {notice && (notice.copied
          ? `Copied ${notice.token.replaceAll("-", " ")}`
          : "Clipboard unavailable. Select the value to copy it manually.")}
      </span>
    </div>
  );
}
