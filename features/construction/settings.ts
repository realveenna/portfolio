import { constructionDefaults, defaultPalette } from "@/animation-engine";

export const modes = ["sequential", "simultaneous", "staggered"] as const;
export type Mode = typeof modes[number];

export const defaults = {
  ...constructionDefaults,
  speed: 1,
  intensity: .1,
  depth: 12,
  spread: 0,
  offset: 4,
  offsetX: 0,
  textIntensity: 0,
  elementMode: "staggered" as Mode,
  leftMode: "sequential" as Mode,
  rightMode: "simultaneous" as Mode,
  cardMode: "staggered" as Mode,
  groupMode: "sequential" as Mode,
  count: 3,
  cardStagger: .8,
  groupStagger: 1.5,
  reverse: false,
};

export type Settings = typeof defaults;
type NumericKey = { [K in keyof Settings]: Settings[K] extends number ? K : never }[keyof Settings];
type Scale = [key: NumericKey, label: string, min: number, max: number, step: number];

export const easing = {
  "power2.inOut": "Smooth",
  "power2.out": "Ease out",
  "power1.inOut": "Gentle",
  "sine.inOut": "Sine",
  none: "Linear",
};

// The import validator and the panel share the same bounds and precision.
export const groups = {
  Orchestration: [
    ["count", "Cards per group", 1, 4, 1],
    ["cursors", "Simulated cursors", 1, 8, 1],
    ["maxActions", "Max concurrent actions", 1, 12, 1],
    ["stagger", "Element stagger (s)", 0, 3, .01],
    ["cardStagger", "Card stagger (s)", 0, 6, .1],
    ["groupStagger", "Group stagger (s)", 0, 10, .1],
  ],
  Geometry: [
    ["positionDuration", "Position (s)", .05, 2, .01],
    ["widthDuration", "Width (s)", .05, 2, .01],
    ["heightDuration", "Height (s)", .05, 2, .01],
    ["borderDuration", "Border drawing (s)", .05, 2, .01],
    ["radiusDuration", "Radius transition (s)", .05, 2, .01],
    ["colourDuration", "Colour transition (s)", .05, 2, .01],
    ["duration", "Element build (s)", .05, 2, .01],
    ["drawing", "Icon drawing (s)", .05, 2, .01],
  ],
  Cursor: [
    ["cursorSpeed", "Movement speed ×", .25, 3, .05],
    ["travel", "Transition (s)", .05, 1.5, .01],
    ["toolDuration", "Tool switch (s)", 0, 1, .01],
  ],
  Typography: [
    ["interval", "Character interval (s)", .01, .15, .001],
    ["variation", "Interval variation", 0, 1, .01],
    ["wordPause", "Word pause (s)", 0, .8, .001],
    ["pause", "Punctuation pause (s)", 0, 1, .01],
    ["blink", "Caret blink cycle (s)", .4, 2, .01],
  ],
  Media: [
    ["loading", "Skeleton duration (s)", 0, 10, .1],
    ["shimmer", "Shimmer cycle (s)", .25, 3, .01],
    ["reveal", "Image reveal (s)", .05, 2, .01],
    ["blur", "Initial blur (px)", 0, 16, 1],
    ["scale", "Initial scale", 1, 1.1, .005],
    ["opacity", "Initial opacity", 0, 1, .01],
    ["opacityDuration", "Opacity transition (s)", .05, 2, .01],
  ],
  "Final rendering": [
    ["intensity", "Shadow opacity", 0, .18, .01],
    ["depth", "Shadow blur (px)", 0, 40, 1],
    ["spread", "Shadow spread (px)", -10, 6, 1],
    ["offsetX", "Horizontal offset (px)", -16, 16, 1],
    ["offset", "Vertical offset (px)", -16, 20, 1],
    ["textIntensity", "Text shadow opacity", 0, .1, .01],
    ["finish", "Finishing pass (s)", .1, 2, .01],
  ],
  "Playback and presets": [
    ["speed", "Playback ×", .5, 3, .25],
  ],
} satisfies Record<string, Scale[]>;

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

export function parseSettings(input: unknown): Settings {
  if (!isRecord(input) || input.version !== 1 || !isRecord(input.settings) || Object.keys(input).length !== 2) {
    throw Error("Expected a version 1 construction preset.");
  }
  // Version 1 presets issued before cursor identities lack these two fields.
  const values: Record<string, unknown> = {
    palette: defaultPalette, cursorLabels: false, ...input.settings,
  };
  if (Object.keys(values).length !== Object.keys(defaults).length ||
    Object.keys(defaults).some(key => !Object.hasOwn(values, key))) {
    throw Error("Missing or unexpected settings.");
  }
  for (const key of ["elementMode", "leftMode", "rightMode", "cardMode", "groupMode"]) {
    if (!modes.some(mode => mode === values[key])) throw Error("Invalid construction mode.");
  }
  for (const key of ["ease", "cursorEase"]) {
    const name = values[key];
    if (typeof name !== "string" || !Object.hasOwn(easing, name)) throw Error("Unsupported easing.");
  }
  if (typeof values.reverse !== "boolean") throw Error("Invalid group order.");
  const hex = (value: unknown) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  if (typeof values.cursorLabels !== "boolean" || !Array.isArray(values.palette) ||
    values.palette.length < defaultPalette.length || values.palette.length > 64 || values.palette.some(item =>
      !isRecord(item) || Object.keys(item).length !== 2 || !hex(item.colour) ||
      (item.overlay !== null && !hex(item.overlay)))) {
    throw Error("Invalid cursor palette or labels.");
  }
  for (const [key, label, min, max, step] of Object.values(groups).flat()) {
    const n = values[key];
    if (typeof n !== "number" || !Number.isFinite(n) || n < min || n > max ||
      Math.abs((n - min) / step - Math.round((n - min) / step)) > 1e-7) {
      throw Error("Invalid value for " + label.toLowerCase() + ".");
    }
  }
  return values as Settings;
}
