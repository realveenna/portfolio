import type { PortraitSettings } from "./config";

// All geometry uses a square design space, independent of device pixel ratio.
export const extent = 600;

export type Location = { x: number; y: number; speed?: number };
export type Particle = Location & {
  homeX: number;
  homeY: number;
  size: number;
  alpha: number;
  tone: number;
  mintThreshold: number;
  feature: number;
  relief: number;
  face: number;
  wave: number;
  delay: number;
  growth: number;
  start: number;
  span: number;
  progress: number;
  response: number;
  opacity: number;
};

export type Link = { from: Particle; to: Particle; length: number };

export function smooth(value: number) {
  const t = Math.max(0, Math.min(value, 1));
  return t * t * (3 - 2 * t);
}

// Repeatable sampling keeps the same portrait through replays.
function sequence(state: number) {
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Broad regions in the approved crop guide sampling. Only real luminance
// differences within those regions determine the location of fine contours.
function detail(data: Uint8ClampedArray, width: number, height: number,
  x: number, y: number, u: number, v: number, tone: number) {
  const sample = (dx: number, dy: number) => {
    const px = x + dx, py = y + dy;
    const index = (py * width + px) * 4;
    return px < 0 || py < 0 || px >= width || py >= height || !data[index + 3] ? tone : data[index] / 255;
  };
  const step = Math.max(1, Math.round(width / 160));
  const left = sample(-step, 0), right = sample(step, 0), top = sample(0, -step), bottom = sample(0, step);
  const gradient = Math.hypot(right - left, bottom - top);
  const a = 3 * step, b = 2 * step;
  const mean = (sample(-a, -b) + sample(a, -b) + sample(-a, b) + sample(a, b)) * .25;
  const relief = tone - mean;
  const line = v - .19 * (u - .55);
  const eyes = 1 - smooth(Math.abs(line - .424) / .125);
  const nose = 1 - smooth(Math.hypot((u - .63) / .113, (line - .56) / .105));
  const lips = 1 - smooth(Math.hypot((u - .589) / .151, (line - .678) / .077));
  const contour = Math.min(1, gradient * 4 + Math.abs(relief) * 3);
  return { relief, importance: .18 + .46 * contour + .36 * Math.max(eyes, nose, lips) };
}

// Draw destinations from the existing mask samples, weighted by contour
// strength. Move points before thinning so spacing and count still apply.
function redistribute(points: Particle[], pitch: number, settings: PortraitSettings) {
  const emphasis = settings.emphasis / 100;
  const fraction = 1 - settings.peripheral / 100;
  if (!fraction && !emphasis) return;
  const random = sequence(settings.seed ^ 7919);
  const sites: Particle[] = [];
  const cumulative: number[] = [];
  let total = 0;
  for (const point of points) {
    if (point.face < .48 || point.alpha < .18) continue;
    const weight = .09 + point.tone * .14 + emphasis * point.feature ** 2 * 2.6;
    total += weight * point.face;
    cumulative.push(total);
    sites.push(point);
  }
  if (!sites.length) return;
  for (const p of points) {
    if (p.face >= .48 || random() >= (fraction + .06 * emphasis) * (1 - p.face)) continue;
    const pick = random() * total;
    let low = 0, high = sites.length - 1;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (cumulative[mid] < pick) low = mid + 1;
      else high = mid;
    }
    const site = sites[low];
    const jitter = pitch * (.55 + settings.randomness / 200);
    p.x = p.homeX = site.homeX + (random() - .5) * jitter;
    p.y = p.homeY = site.homeY + (random() - .5) * jitter;
    p.face = site.face;
    p.feature = site.feature;
    p.relief = site.relief;
    p.tone = site.tone;
    p.alpha = site.alpha * (.71 + .28 * random());
    p.size = site.size * (.62 + .33 * random());
    p.wave = site.wave;
    p.mintThreshold = site.mintThreshold;
  }
}

export function samplePortrait(
  image: Pick<ImageData, "data" | "width" | "height">,
  columns: number,
  settings: PortraitSettings,
  lightTheme = false,
) {
  const { width, height, data } = image;
  const particles: Particle[] = [];
  const random = sequence(settings.seed);
  const scatter = sequence(settings.seed ^ 147);
  const alpha = (x: number, y: number) =>
    x < 0 || x >= width || y < 0 || y >= height ? 0 : data[4 * (y * width + x) + 3] / 255;

  for (let row = 0; row < columns; row++) {
    for (let col = 0; col < columns; col++) {
      const u = (col + (row % 2 ? .75 : .25) + (random() - .5) * settings.randomness / 100) / columns;
      const v = (row + .5 + (random() - .5) * settings.randomness / 100) / columns;
      const x = Math.floor(u * width);
      const y = Math.floor(v * height);
      const mask = alpha(x, y);
      if (mask < .1) continue;

      const fade = smooth((1 - v) / .27) * smooth(Math.min(u, 1 - u) / .21);
      if (fade < .01) continue;
      const edge = 1 - Math.min(alpha(x - 7, y), alpha(x + 7, y), alpha(x, y - 7), alpha(x, y + 7));
      const tone = data[4 * (y * width + x)] / 255;
      // Lift hair detail but keep the shirt and lower edge quieter than the eyes.
      const light = smooth((tone - .05) * 1.18);
      const pigment = (lightTheme ? 1 - light : light) * (1 - .82 * smooth((v - .79) / .08));
      const rim = edge * (.4 + .6 * (1 - u));
      const mist = edge > .2 && random() < .35;
      const spread = (mist ? 12 + random() ** 2 * 110 : (1 - fade) * 18 + edge * 5) * settings.dispersion / 100;
      const face = 1 - smooth((Math.hypot((u - .559) / .249, (v - .544) / .309) - .67) / .51);
      // Let wisps peel away from the hair and shoulders while keeping the face registered.
      const loose = settings.spread / 100 * (1 - face) * (.35 + .65 * Math.max(edge, v));
      const drift = loose * scatter() ** 4 * 160;
      const homeX = u * extent + (random() - .5) * spread + drift * (u < .52 ? -1 : 1);
      const homeY = v * extent + (random() - .5) * spread + drift * (.55 * Math.sin(u * 12 + v * 9) + scatter() - .5);
      const glow = Math.min(1, .16 + pigment * .94 + rim * .4);
      const bias = Math.min(.96, rim * .11 + .8 * smooth((homeX / extent - .63) * 4));
      const tint = random();
      // Preserve the mint rim at the balanced setting while allowing either extreme.
      const mintThreshold = tint < bias ? 15 * tint / bias : 15 + 85 * (tint - bias) / (1 - bias);
      const local = face > 0 ? detail(data, width, height, x, y, u, v, tone) : null;
      const feature = face * (local?.importance ?? 0);
      particles.push({
        x: homeX, y: homeY, homeX, homeY, tone: light, mintThreshold, feature,
        face, relief: local?.relief ?? 0,
        wave: .07 * Math.sin(15 * u + 8 * v) - (mist ? .18 : 0),
        delay: random(), growth: .19 + random() * .22,
        size: Math.min(1, Math.max(0, ((.42 + glow * .58) * (.78 + random() * .35) - .32) / .82)),
        alpha: mask * fade * (.45 + glow * .55) * (mist ? .63 : 1) * (1 - loose * .42),
        start: 0, span: 0, progress: 0, opacity: 0, response: .6 + random() * .8,
      });
    }
  }
  redistribute(particles, extent / columns, settings);
  const selected = distribute(particles, settings, random);
  timeAssembly(selected, settings);
  // Keep the cover's tonal coverage when narrow layouts sample fewer columns.
  const sizeScale = settings.density / columns;
  return { particles: selected, links: makeLinks(selected, random, settings), sizeScale };
}

export function timeAssembly(particles: Particle[], settings: PortraitSettings) {
  for (const p of particles) {
    const u = p.homeX / extent, v = p.homeY / extent;
    let wave = Math.hypot((u - .55) * .85, v - .45);
    switch (settings.direction) {
      case "Top down": wave = v; break;
      case "Bottom up": wave = 1 - v; break;
      case "Left to right": wave = u; break;
      case "Right to left": wave = 1 - u; break;
    }
    p.span = Math.min(.96, p.growth * 100 / settings.growth);
    const start = wave * settings.stagger / 100 + (p.delay + p.wave / .28) * settings.assemblyRandomness / 100;
    p.start = Math.max(0, Math.min(1 - p.span, start));
  }
}

// Shuffle before thinning so a tight count budget still samples the full silhouette.
function distribute(points: Particle[], { count, spacing }: PortraitSettings, random: () => number) {
  if (!spacing && points.length <= count) return points;
  const selected: Particle[] = [];
  const grid = new Map<number, Particle[]>();
  const stride = 10000;
  for (let i = points.length - 1; i >= 0 && selected.length < count; i--) {
    const at = Math.floor(random() * (i + 1));
    const p = points[at];
    points[at] = points[i];
    if (spacing > 0) {
      const cell = Math.floor(p.x / spacing) + stride * Math.floor(p.y / spacing);
      let crowded = false;
      for (let y = -1; y <= 1 && !crowded; y++) {
        for (let x = -1; x <= 1; x++) {
          const near = grid.get(cell + y * stride + x);
          if (near?.some(q => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < spacing ** 2)) {
            crowded = true;
            break;
          }
        }
      }
      if (crowded) continue;
      const bucket = grid.get(cell);
      if (bucket) bucket.push(p);
      else grid.set(cell, [p]);
    }
    selected.push(p);
  }
  return selected;
}

// One anchor per cell, looking only at neighbours. Keep the face clear.
function makeLinks(particles: Particle[], random: () => number, { connections, distance }: PortraitSettings) {
  const anchors = new Map<number, Particle>();
  const links: Link[] = [];
  if (!connections) return links;
  const stride = 512;
  const cellSize = Math.min(distance * .7, 40 - connections * .34);
  for (const point of particles) {
    if (point.alpha < .15 || random() > connections / 200) continue;
    if (point.face > .18 || Math.hypot((point.x - 335) / 145, (point.y - 326) / 170) < 1) continue;
    const cell = Math.floor(point.x / cellSize) + stride * Math.floor(point.y / cellSize);
    if (!anchors.has(cell)) anchors.set(cell, point);
  }
  for (const [cell, from] of anchors) {
    for (const offset of [1, stride, stride + 1]) {
      const to = anchors.get(cell + offset);
      if (!to || random() > .475 + connections / 200) continue;
      const length = Math.hypot(from.x - to.x, from.y - to.y);
      if (length > 0 && length <= distance) links.push({ from, to, length });
    }
  }
  return links;
}

export type Ripple = Location & { age: number };

// A single pass evaluates both the build and the local response. The result
// indicates whether the point still needs another settling frame.
export function updateParticle(
  point: Particle,
  elapsed: number,
  deltaMs: number,
  pointer: Location | null,
  ripple: Ripple | null,
  settings: PortraitSettings,
) {
  point.progress = elapsed >= 1 ? 1 : smooth((elapsed - point.start) / point.span);
  if (elapsed < 1) {
    point.x = point.homeX;
    point.y = point.homeY;
    point.opacity = point.alpha * point.progress;
    return false;
  }

  let targetX = point.homeX;
  let targetY = point.homeY;
  let dim = 0;
  if (pointer) {
    const dx = point.homeX - pointer.x;
    const dy = point.homeY - pointer.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < settings.radius) {
      const weight = smooth(1 - distance / settings.radius);
      const direction = settings.force === "Attract" ? -1 : 1;
      // Taper the force near the pointer, avoiding a hard empty core over the eyes.
      const push = direction * weight * settings.strength * point.response / Math.max(1, distance, settings.radius * .2);
      const curl = (point.response - 1) * settings.depth / 100;
      targetX += (dx - dy * curl) * push;
      targetY += (dy + dx * curl) * push;
      dim = weight * settings.dissolution / 100;
    }
  }
  if (ripple) {
    const dx = point.homeX - ripple.x;
    const dy = point.homeY - ripple.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const band = Math.abs(distance / settings.radius - ripple.age * 2.4);
    const wave = smooth(1 - band / .55) * (1 - ripple.age);
    const push = wave * settings.ripple / Math.max(1, distance);
    targetX += dx * push;
    targetY += dy * push;
    dim = Math.max(dim, wave * Math.min(1, settings.ripple / 45));
  }
  const opacity = point.alpha * (1 - dim);
  const dx = targetX - point.x;
  const dy = targetY - point.y;
  if (dx * dx + dy * dy < .0025 && Math.abs(point.opacity - opacity) < .004) {
    point.x = targetX;
    point.y = targetY;
    point.opacity = opacity;
    return false;
  }
  const ease = 1 - Math.exp(-deltaMs / (dim ? 92 - 28 * (pointer?.speed ?? 0) : settings.recoveryMs));
  point.x += dx * ease;
  point.y += dy * ease;
  point.opacity += (opacity - point.opacity) * ease;
  return true;
}
