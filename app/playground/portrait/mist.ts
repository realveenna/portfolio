import type { PortraitSettings } from "./config";
import type { Wake } from "./interaction";

type MistSettings = Pick<PortraitSettings, "turbulence" | "diffusion" | "softness" | "clusters">;

// Seeded lattice shared by the slow volumes, fine detail and airborne dust.
let seed = 1589;
const lattice = Float32Array.from({ length: 256 * 256 }, () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
});

export function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = x - i, v = y - j;
  const tx = u * u * (3 - 2 * u), ty = v * v * (3 - 2 * v);
  const a = (j & 255) * 256, b = ((j + 1) & 255) * 256;
  const l = i & 255, r = (i + 1) & 255;
  return (lattice[a+l] * (1 - tx) + lattice[a+r] * tx) * (1 - ty)
    + (lattice[b+l] * (1 - tx) + lattice[b+r] * tx) * ty;
}

function falloff(x: number, y: number) {
  const d = Math.max(0, 1 - x*x - y*y);
  return d*d;
}

// Keep the headline and the central facial features outside the strongest light.
export function envelope(x: number, y: number, compact: boolean, diffusion: number) {
  const spread = .78 + diffusion * .004;
  const left = 1.5 * falloff((x - .08) / (.52 * spread), (y - .95) / (.53 * spread))
    + .55 * falloff((x - (compact ? .12 : .56)) / .27, (y - .44) / .64);
  const right = falloff((x - .986) / (.32 * spread), (y - .28) / .68)
    + falloff((x - .94) / (.33 * spread), (y - .89) / .53);
  return left + right;
}

export function createMist(width: number, height: number, compact: boolean, light: boolean) {
  // The soft volume needs far fewer pixels than the independent, sharp dust.
  const layer = document.createElement("canvas");
  const scale = Math.min(.32, 240 / width, 185 / height);
  const w = layer.width = Math.max(1, Math.round(width * scale));
  const h = layer.height = Math.max(1, Math.round(height * scale));
  const ctx = layer.getContext("2d");
  if (!ctx) return;
  const frame = ctx.createImageData(w, h);
  const pixels = frame.data;
  const pos = { x: 0, y: 0 };
  const violet = light ? [100, 59, 173] : [180, 124, 254];
  const mint = light ? [6, 103, 94] : [99, 216, 214];
  const aspect = width / height;

  return function draw(time: number, settings: MistSettings, wake: Wake) {
    const t = time * .32;
    const warp = .16 + settings.turbulence * .012;
    const fine = (100 - settings.softness) * .003;
    const haze = settings.diffusion * .002;
    let index = 0;
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++, index += 4) {
        pos.x = (col + .5) * width / w;
        pos.y = (row + .5) * height / h;
        // Backtrace to the resting density while dust travels forwards.
        wake.offset(pos, -1);
        const u = pos.x / width, v = pos.y / height;
        const mask = envelope(u, v, compact, settings.diffusion);
        if (mask < .001) {
          pixels[index+3] = 0;
          continue;
        }
        const x = u * aspect * 3.35 + 4.7, y = v * 3.35 + 3.2;
        const a = noise(x + t * .32, y + t * .45);
        const b = noise(x * 1.37 - 6.5, y * 1.24 + t * .58);
        const s = x + warp * (a + .27 * noise(x * 3, y * 3 - t));
        const q = y + warp * (b + .21 * noise(x * 3 + t, y * 3 + 9));
        const billow = noise(s * 1.34 + t * .28, q * 1.45 + t);
        const wisps = noise(s * 3.8 + q * 1.7, q * 3.9 - s * 1.5 + t * 1.4)
          + .42 * noise(q * 9 - t * .9, s * 10 + t);
        const density = Math.max(0, .38 + haze + .27 * a + .21 * b
          + (.25 + settings.clusters * .003) * billow + fine * wisps);
        const lightness = .64 + .29 * density;
        const mix = Math.max(0, Math.min(1, (u - (compact ? .32 : .56)) * 3.2));
        pixels[index] = (violet[0] + (mint[0] - violet[0]) * mix) * lightness;
        pixels[index+1] = (violet[1] + (mint[1] - violet[1]) * mix) * lightness;
        pixels[index+2] = (violet[2] + (mint[2] - violet[2]) * mix) * lightness;
        pixels[index+3] = Math.min(184, mask * (18 + 108 * density ** 2));
      }
    }
    ctx.putImageData(frame, 0, 0);
    return layer;
  };
}
