// Units are relative to the portrait's 600 × 600 design space unless noted.
type Control = [label: string, min: number, max: number, step: number, initial: number, unit?: string];

export const controls = {
  count: ["Particle limit", 500, 50000, 100, 30000],
  density: ["Sampling density", 60, 380, 1, 246, "columns"],
  spacing: ["Minimum spacing", 0, 10, .1, 0],
  minSize: ["Minimum size", .1, 6, .05, .85],
  maxSize: ["Maximum size", .1, 6, .05, 3],
  opacity: ["Opacity", 0, 100, 1, 100, "%"],
  brightness: ["Brightness", 0, 200, 1, 100, "%"],
  contrast: ["Contrast", 0, 200, 1, 100, "%"],
  emphasis: ["Feature emphasis", 0, 150, 1, 0, "%"],
  faceContrast: ["Facial contrast", 0, 200, 1, 100, "%"],
  featureBrightness: ["Feature brightness", 0, 180, 1, 100, "%"],
  peripheral: ["Peripheral density", 0, 100, 1, 100, "%"],
  randomness: ["Sampling randomness", 0, 100, 1, 46, "%"],
  glow: ["Glow intensity", 0, 100, 1, 0, "%"],
  mint: ["Violet to mint", 0, 100, 1, 15, "%"],
  atmosphere: ["Background light", 0, 200, 1, 100, "%"],
  smoke: ["Smoke density", 0, 100, 1, 0, "%"],
  drift: ["Flow speed", 0, 150, 1, 30, "%"],
  smokeGlow: ["Smoke glow", 0, 100, 1, 52, "%"],
  softness: ["Smoke softness", 0, 100, 1, 32, "%"],
  turbulence: ["Smoke turbulence", 0, 100, 1, 52, "%"],
  diffusion: ["Smoke diffusion", 0, 100, 1, 60, "%"],
  clusters: ["Clustering", 0, 100, 1, 68, "%"],
  swirl: ["Pointer influence", 0, 100, 1, 38, "%"],
  decayMs: ["Disturbance decay", 150, 2400, 50, 600, "ms"],
  smokeRipple: ["Ripple strength", 0, 100, 1, 35, "%"],

  connections: ["Connection density", 0, 100, 1, 15, "%"],
  distance: ["Connection distance", 5, 90, 1, 39],
  lineOpacity: ["Connection opacity", 0, 100, 1, 66, "%"],
  dispersion: ["Edge dispersion", 0, 200, 1, 100, "%"],
  spread: ["Particle spread", 0, 100, 1, 0, "%"],
  depth: ["Spatial depth", 0, 100, 1, 0, "%"],
  scale: ["Portrait scale", 40, 180, 1, 100, "%"],
  offsetX: ["Horizontal position", -50, 50, 1, 0, "%"],
  offsetY: ["Vertical position", -50, 50, 1, 0, "%"],

  constructionMs: ["Spawn duration", 500, 12000, 50, 3600, "ms"],
  stagger: ["Spawn stagger", 0, 100, 1, 59, "%"],
  growth: ["Growth speed", 40, 300, 5, 100, "%"],
  assemblyRandomness: ["Assembly randomness", 0, 100, 1, 28, "%"],
  lineMs: ["Line drawing", 0, 3000, 50, 400, "ms"],

  radius: ["Interaction radius", 5, 250, 1, 78],
  strength: ["Displacement", 0, 100, 1, 24],
  dissolution: ["Dissolution", 0, 100, 1, 79, "%"],
  recoveryMs: ["Recovery time", 40, 2000, 10, 230, "ms"],
  ripple: ["Click ripple strength", 0, 100, 1, 17],
} satisfies Record<string, Control>;

export type Parameter = keyof typeof controls;
export const directions = ["From eyes", "Top down", "Bottom up", "Left to right", "Right to left"] as const;
export const forces = ["Repel", "Attract"] as const;
export type PortraitSettings = Record<Parameter, number> & {
  version: 1;
  seed: number;
  direction: typeof directions[number];
  force: typeof forces[number];
};

export const portraitSettings: PortraitSettings = {
  ...Object.fromEntries(Object.entries(controls).map(([key, spec]) => [key, spec[4]])) as Record<Parameter, number>,
  version: 1, seed: 119, direction: "From eyes", force: "Repel",
};

const cinematicBase = {
  ...portraitSettings, count: 49800, density: 348, emphasis: 85, minSize: .4, maxSize: 2,
  peripheral: 71, faceContrast: 112, featureBrightness: 103,
  randomness: 58, depth: 33, glow: 14, spread: 58, dispersion: 174, mint: 15,
  connections: 15, lineOpacity: 40, distance: 52, strength: 11, dissolution: 32, recoveryMs: 340,
  smoke: 68, drift: 32, smokeGlow: 63, softness: 42, clusters: 70, swirl: 36, smokeRipple: 32,
};

export const presets = {
  Subtle: { ...cinematicBase, smoke: 27, drift: 15, spread: 10, smokeGlow: 30, connections: 12, glow: 6 },
  Atmospheric: { ...cinematicBase, smoke: 77, smokeGlow: 86, softness: 62, clusters: 45, atmosphere: 144, spread: 40 },
  Cinematic: { ...cinematicBase, strength: 5, dissolution: 2, ripple: 5 },
  Dissolve: { ...cinematicBase, smoke: 63, count: 26700, spread: 91, dispersion: 200, dissolution: 80, strength: 26, depth: 68 },
  Experimental: { ...cinematicBase, mint: 46, depth: 90, connections: 51, spread: 55, drift: 78, smoke: 92, clusters: 92, swirl: 68, smokeRipple: 66 },
  Sparse: { ...portraitSettings, count: 6500, density: 142, spacing: 2, minSize: 1.4, maxSize: 4.7, connections: 6 },
  Balanced: portraitSettings,
  Detailed: { ...portraitSettings, density: 340, count: 48000, minSize: .55, maxSize: 2.15, emphasis: 45, randomness: 32 },
  Wireframe: { ...portraitSettings, count: 12000, density: 200, connections: 100, distance: 24, lineOpacity: 90,
    minSize: .45, maxSize: 2.1, mint: 38, dispersion: 45 },
} satisfies Record<string, PortraitSettings>;

export function parseSettings(value: unknown): PortraitSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Expected a portrait configuration.");
  const input = { ...value } as Record<string, unknown>;
  // Original v1 files predate the smoke layer. Keep their plain backdrop.
  const additions = ["spread", "smoke", "drift", "smokeGlow", "softness", "clusters", "swirl", "smokeRipple"] as const;
  if (additions.every(key => !(key in input))) {
    for (const key of additions) input[key] = portraitSettings[key];
  }
  const refinement = ["faceContrast", "featureBrightness", "peripheral", "turbulence", "diffusion", "decayMs"] as const;
  if (refinement.every(key => !(key in input))) {
    for (const key of refinement) input[key] = portraitSettings[key];
  }
  if (input.version !== 1 || Object.keys(input).some(key => !Object.hasOwn(portraitSettings, key))) {
    throw Error("Unsupported portrait configuration.");
  }
  const { seed, direction, force } = input;
  if (typeof seed !== "number" || !Number.isInteger(seed) || seed < 0 || seed > 4294967295 ||
    !directions.some(item => item === direction) || !forces.some(item => item === force)) {
    throw Error("Invalid distribution, direction or pointer mode.");
  }
  for (const [key, [label, min, max, step]] of Object.entries(controls)) {
    const n = input[key];
    if (typeof n !== "number" || !Number.isFinite(n) || n < min || n > max ||
      Math.abs((n - min) / step - Math.round((n - min) / step)) > 1e-7) {
      throw Error("Invalid value for " + label.toLowerCase() + ".");
    }
  }
  const settings = input as PortraitSettings;
  if (settings.minSize > settings.maxSize) throw Error("Minimum size exceeds maximum size.");
  return settings;
}
