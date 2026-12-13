import {
  extent, samplePortrait, smooth, updateParticle,
  type Location, type Ripple,
} from "./particles";
import type { PortraitSettings } from "./config";

type Cloud = ReturnType<typeof samplePortrait>;

function rgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

export function createBuffer(size: number, light: boolean) {
  const colours = light
    ? { seed: "#716786", violet: "#30214d", lavender: "#603eb5", highlight: "#9679dc", mint: "#086957" }
    : { seed: "#86829e", violet: "#9872fe", lavender: "#c7afff", highlight: "#f5f2ff", mint: "#a4f5d8" };
  // Cache a continuous lighting ramp to avoid bands across facial features.
  const violet = rgb(colours.violet);
  const lavender = rgb(colours.lavender);
  const highlight = rgb(colours.highlight);
  const ramp = Array.from({ length: 256 }, (_, i) => {
    const low = i < 140;
    const start = low ? violet : lavender;
    const end = low ? lavender : highlight;
    const weight = low ? i / 140 : (i - 140) / 115;
    return start.map((channel, j) => Math.round(channel + (end[j] - channel) * weight));
  });
  // The key light shifts continuously across the face. Keep the shadows
  // in the source photograph even on the mint side of the portrait.
  const cool = ramp.map(([r, g, b]) => light ? [r * .65, g, b * .9] : [r * .72, g * 1.05, b]);
  const lighting = Array.from({ length: 32 }, (_, step) =>
    ramp.map((colour, i) => colour.map((channel, j) =>
      Math.round(channel + (cool[i][j] - channel) * step / 31))));
  return {
    frame: new ImageData(size, size),
    lighting,
    seed: rgb(colours.seed),
    mint: rgb(colours.mint),
  };
}

// Stamp a small antialiased disc directly into a reused RGBA buffer. This
// avoids tens of thousands of separate path submissions on every frame.
function disc(
  frame: ImageData, x: number, y: number, radius: number,
  colour: number[], opacity: number,
) {
  const { data, width } = frame;
  const edge = radius + .5;
  const left = Math.max(0, Math.ceil(x - edge));
  const right = Math.min(width - 1, x + edge);
  const bottom = Math.min(width - 1, y + edge);
  for (let py = Math.max(0, Math.ceil(y - edge)); py <= bottom; py++) {
    const dy = py - y;
    for (let px = left; px <= right; px++) {
      const dx = px - x;
      const coverage = Math.min(1, edge - Math.sqrt(dx * dx + dy * dy));
      const alpha = opacity * coverage * 255;
      const offset = (py * width + px) * 4;
      if (alpha <= data[offset + 3]) continue;
      data[offset] = colour[0];
      data[offset + 1] = colour[1];
      data[offset + 2] = colour[2];
      data[offset + 3] = alpha;
    }
  }
}

export function readSource(image: HTMLImageElement) {
  const source = document.createElement("canvas");
  source.width = image.naturalWidth;
  source.height = image.naturalHeight;
  const context = source.getContext("2d");
  if (!context) return null;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, source.width, source.height);
}

export function drawFrame(
  context: CanvasRenderingContext2D,
  buffer: ReturnType<typeof createBuffer>,
  cloud: Cloud,
  time: number,
  delta: number,
  pointer: Location | null,
  ripple: Ripple | null,
  settings: PortraitSettings,
) {
  const { frame, lighting, seed, mint } = buffer;
  frame.data.fill(0);
  const scale = frame.width / extent * settings.scale / 100;
  const left = frame.width * (.5 + settings.offsetX / 100) - extent * scale / 2;
  const top = frame.width * (.5 + settings.offsetY / 100) - extent * scale / 2;
  context.setTransform(scale, 0, 0, scale, left, top);
  let moving = false;
  const illumination = smooth((time - .16) / .84);
  for (const point of cloud.particles) {
    if (updateParticle(point, time, delta, pointer, ripple, settings)) moving = true;
    if (point.opacity < .01) continue;
    const feature = settings.emphasis * point.feature / 100;
    const depth = (point.response - 1) * settings.depth / 100 * (1 - .58 * point.face);
    const contrast = (settings.faceContrast / 100 - 1) * point.face;
    const relief = point.relief * (feature * .85 + contrast);
    const shade = relief + (point.tone - .42) * contrast;
    const weight = Math.min(1, Math.max(0, point.size + depth + shade * .52));
    const diameter = settings.minSize + (settings.maxSize - settings.minSize) * weight;
    const radius = diameter * cloud.sizeScale * point.progress * .5;
    const tone = Math.min(1, Math.max(0, point.tone + shade));
    const exposure = 1 + (settings.featureBrightness / 100 - 1) * point.face;
    const light = Math.max(0, (1 + depth + shade * .88) * exposure);
    const side = Math.round(31 * smooth((point.homeX / extent - .37) * 2.5) * Math.min(1, settings.mint / 15));
    disc(frame, left + point.x * scale, top + point.y * scale, radius * scale,
      point.progress < .48 ? seed : point.mintThreshold < settings.mint ? mint : lighting[side][Math.round(tone * 255)],
      point.opacity * (.48 + illumination * .52) * light);
  }

  context.putImageData(frame, 0, 0);
  context.lineWidth = .65;
  context.strokeStyle = `rgb(${mint.join(" ")})`;
  for (const { from, to, length } of cloud.links) {
    const start = Math.max(from.start + from.span * .7, to.start + to.span * .7);
    const progress = settings.lineMs
      ? smooth((time - start) * settings.constructionMs / settings.lineMs)
      : Number(time >= start);
    if (!progress) continue;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const tension = smooth((Math.hypot(dx, dy) / length - 1) * 1.8);
    context.globalAlpha = settings.lineOpacity / 100 * Math.min(from.opacity, to.opacity) * (1 - tension) * progress;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(from.x + dx * progress, from.y + dy * progress);
    context.stroke();
    if (from.response > 1.14) {
      context.beginPath();
      context.fillStyle = context.strokeStyle;
      context.globalAlpha = Math.min(.92, context.globalAlpha * 2.4);
      context.arc(from.x, from.y, 1.25 * progress, 0, Math.PI * 2);
      context.fill();
    }
  }

  context.globalAlpha = 1;
  return moving;
}
