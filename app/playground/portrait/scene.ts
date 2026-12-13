import {
  extent, samplePortrait, timeAssembly, type Location, type Ripple,
} from "./particles";
import type { PortraitSettings } from "./config";
import { createBuffer, drawFrame } from "./render";
import { watchPointer } from "./interaction";

export type Phase = "building" | "ready" | "still" | "paused";
export type Stats = { particles: number; links: number };

export function mountPortrait(
  canvas: HTMLCanvasElement,
  image: ImageData,
  initial: PortraitSettings,
  report: (phase: Phase) => void,
  stats?: (counts: Stats) => void,
) {
  const surface = canvas.getContext("2d");
  if (!surface) throw new Error("Canvas unavailable");
  const context = surface;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  let lightTheme = false;
  let visible = false;
  let frame = 0;
  let lastFrame = 0;
  let settings = initial;
  let elapsed = reduced.matches ? Infinity : 0;
  let end = 1;
  let paused = false;
  let pending: number | undefined;
  let sampled: PortraitSettings | undefined;
  let pointer: Location | null = null;
  let ripple: Ripple | null = null;
  let columns = 0;
  let buffer: ReturnType<typeof createBuffer>;
  let cloud: ReturnType<typeof samplePortrait>;

  function schedule() {
    if (buffer && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const delta = paused ? 0 : lastFrame ? Math.min(64, now - lastFrame) : 16;
    lastFrame = now;
    if (elapsed < Infinity && !paused) {
      elapsed += delta / settings.constructionMs;
      if (elapsed >= end) {
        elapsed = Infinity;
        report("ready");
      }
    }
    if (ripple) {
      ripple.age += delta / 950;
      if (ripple.age >= 1) ripple = null;
    }
    const moving = drawFrame(context, buffer, cloud, elapsed, delta, pointer, ripple, settings);
    if (!paused && (elapsed < Infinity || moving || ripple)) schedule();
    else lastFrame = 0;
  }

  function timeline() {
    end = 1;
    for (const { from, to } of cloud.links) {
      const start = Math.max(from.start + from.span * .7, to.start + to.span * .7);
      end = Math.max(end, start + settings.lineMs / settings.constructionMs);
    }
  }

  function regenerate() {
    clearTimeout(pending);
    pending = undefined;
    sampled = settings;
    // The new close-up fills more of the mask. Keep the previous mobile budget.
    const sampling = !stats && columns < settings.density
      ? { ...settings, count: Math.min(settings.count, 16031) }
      : settings;
    cloud = samplePortrait(image, columns, sampling, lightTheme);
    timeline();
    stats?.({ particles: cloud.particles.length, links: cloud.links.length });
    if (elapsed === Infinity) resetPoints();
    schedule();
  }

  function configure(next: PortraitSettings) {
    const before = settings;
    settings = next;
    if (!canvas.clientWidth) return;
    const sampling = ["count", "density", "spacing", "seed", "connections", "distance", "randomness",
      "dispersion", "spread", "peripheral", "emphasis"] as const;
    if (sampling.some(key => sampled?.[key] !== next[key])) {
      if (!pending || sampling.some(key => before[key] !== next[key])) {
        clearTimeout(pending);
        pending = window.setTimeout(() => {
          columns = settings.density;
          regenerate();
        }, 140);
      }
    } else {
      clearTimeout(pending);
      pending = undefined;
    }
    const timing = ["constructionMs", "stagger", "growth", "assemblyRandomness", "direction", "lineMs"] as const;
    if (cloud && timing.some(key => before[key] !== next[key])) {
      timeAssembly(cloud.particles, settings);
      timeline();
      if (!paused && !reduced.matches && elapsed === Infinity) replay();
    }
    schedule();
  }

  function resize() {
    const width = canvas.clientWidth;
    if (!width) return;
    const scheme = getComputedStyle(canvas).colorScheme;
    const light = scheme === "light" || (scheme !== "dark" && !prefersDark.matches);
    const changed = lightTheme !== light;
    lightTheme = light;
    const count = !stats && width < 430 ? 178 : settings.density;
    if (changed || count !== columns || sampled !== settings) {
      columns = count;
      regenerate();
    }
    const pixels = Math.max(1, Math.min(1200, Math.round(width * Math.max(1.5, window.devicePixelRatio))));
    if (changed || !buffer || pixels !== canvas.width) {
      buffer = createBuffer(pixels, light);
      canvas.width = canvas.height = pixels;
    }
    schedule();
  }

  function themeChange(event: Event) {
    if (event.target instanceof HTMLInputElement && event.target.name === "theme") resize();
  }

  function clearInput() {
    pointer = ripple = null;
    canvas.removeAttribute("data-pointing");
  }

  function resetPoints() {
    if (!cloud) return;
    for (const point of cloud.particles) {
      point.x = point.homeX;
      point.y = point.homeY;
      point.opacity = point.alpha;
    }
  }

  function settle() {
    clearInput();
    paused = false;
    elapsed = Infinity;
    resetPoints();
    report(reduced.matches ? "still" : "ready");
    schedule();
  }

  function replay() {
    if (reduced.matches) return;
    paused = false;
    clearInput();
    elapsed = lastFrame = 0;
    report("building");
    schedule();
  }

  function togglePause() {
    if (reduced.matches) return;
    paused = !paused;
    lastFrame = 0;
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      canvas.removeAttribute("data-pointing");
      report("paused");
    } else {
      report(elapsed === Infinity ? "ready" : "building");
      schedule();
    }
  }

  function visibility() {
    if (visible && !document.hidden) {
      if (!buffer) resize();
      schedule();
    } else {
      clearInput();
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
    }
  }

  function local(event: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width - .5 - settings.offsetX / 100) * extent * 100 / settings.scale + extent / 2,
      y: ((event.clientY - box.top) / box.height - .5 - settings.offsetY / 100) * extent * 100 / settings.scale + extent / 2,
    };
  }

  function move(event: PointerEvent, { vx, vy }: { vx: number; vy: number }) {
    if (paused || elapsed < Infinity || reduced.matches || event.pointerType === "touch") return;
    pointer = { ...local(event), speed: Math.min(1, Math.hypot(vx, vy) / 1200) };
    canvas.parentElement?.style.setProperty("--dot-x", event.offsetX + "px");
    canvas.parentElement?.style.setProperty("--dot-y", event.offsetY + "px");
    canvas.dataset.pointing = "";
    schedule();
  }

  function leave() {
    if (!pointer) return;
    pointer = null;
    canvas.removeAttribute("data-pointing");
    schedule();
  }

  function pulse(origin = { x: extent / 2, y: extent / 2 }) {
    if (paused || elapsed < Infinity || reduced.matches || !settings.ripple) return;
    ripple = { ...origin, age: 0 };
    schedule();
  }

  function click(event: MouseEvent) {
    pulse(local(event));
  }

  resize();
  report(reduced.matches ? "still" : "building");
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  viewport.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  document.addEventListener("change", themeChange);
  prefersDark.addEventListener("change", resize);
  reduced.addEventListener("change", settle);
  const unwatch = watchPointer(canvas, move, leave, click);

  return {
    replay, settle, pulse, configure, togglePause,
    dispose() {
      clearTimeout(pending);
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("change", themeChange);
      prefersDark.removeEventListener("change", resize);
      reduced.removeEventListener("change", settle);
      unwatch();
      clearInput();
    },
  };
}
