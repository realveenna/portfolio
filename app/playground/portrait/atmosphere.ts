import type { PortraitSettings } from "./config";
import { watchPointer, Wake } from "./interaction";
import { createMist, envelope, noise } from "./mist";

type Settings = Pick<PortraitSettings, "smoke" | "drift" | "smokeGlow" | "clusters" | "swirl" | "smokeRipple"
  | "turbulence" | "diffusion" | "softness" | "decayMs">;
type Dot = { x: number; y: number; depth: number; size: number; alpha: number; cool: boolean };
type Play = "still" | "paused" | "live";

function generate(width: number, height: number, settings: Settings, compact: boolean) {
  const points: Dot[] = [];
  let seed = 419;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const count = Math.round(settings.smoke * Math.min(compact ? 90 : 226, width * height / 3100));
  for (let i = 0; i < count; i++) {
    // Seed pockets in the same light as the mist, leaving negative space.
    let x = 0, y = 0, density = 0;
    for (let attempt = 0; attempt < 8; attempt++) {
      x = random();
      y = random();
      const pocket = noise(x * width / height * 5.4, y * 5.4);
      density = envelope(x, y, compact, 60) * (.65 + settings.clusters * .006 * pocket);
      if (density > random()) break;
    }
    const depth = random();
    const left = !compact && x < .42;
    points.push({
      x: x * width, y: y * height, depth,
      size: .42 + depth ** 2 * (.32 + random() * 1.35),
      alpha: Math.min(.8, density * (.12 + .68 * random() ** 2) * (.55 + depth)) * (left ? .34 : 1),
      cool: x > (compact ? .5 : .7),
    });
  }
  return points.sort((a,b) => Number(a.cool) - Number(b.cool));
}

export function mountAtmosphere(canvas: HTMLCanvasElement, initial: Settings) {
  const host = canvas.closest<HTMLElement>("[data-atmosphere]");
  const surface = canvas.getContext("2d");
  if (!host || !surface) return;
  const ctx = surface;
  const still = matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse), (forced-colors: active)");
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  let settings = initial, mode: Play = "still";
  let visible = false, light = false, compact = false;
  let width = 0, height = 0, clock = 0, previous = 0, frame = 0;
  let points: Dot[] = [];
  let fog: ReturnType<typeof createMist>;
  let wake = new Wake(1, 1);
  let motion: { x: number; y: number; vx: number; vy: number } | undefined;
  const dot = { x: 0, y: 0 };

  function schedule() {
    if (!frame && width && height && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function paint(now: number) {
    frame = 0;
    const animate = mode === "live" && !still.matches && settings.smoke > 0;
    if (animate && previous && now - previous < 1000 / 26) {
      schedule();
      return;
    }
    const dt = previous ? Math.min(.08, (now - previous) / 1000) : .04;
    previous = animate ? now : 0;
    if (animate) clock += dt * settings.drift / 100;
    if (animate) wake.decay(dt, settings.decayMs);
    if (motion && animate) {
      wake.push(motion.x, motion.y, motion.vx, motion.vy, settings.swirl);
      motion = undefined;
    }
    ctx.clearRect(0, 0, width, height);
    if (!points.length) return;
    if (fog && settings.smokeGlow) {
      ctx.globalAlpha = settings.smokeGlow * Math.min(1, settings.smoke / 65) / (light ? 230 : 80);
      ctx.drawImage(fog(clock, settings, wake), -3, -3, width + 6, height + 6);
    }
    const amplitude = 8 + settings.turbulence * .33;
    const colours = light ? ["#6841ad", "#007778"] : ["#cea2ff", "#a0f8f6"];
    ctx.fillStyle = colours[0];
    let cool = false;
    for (const p of points) {
      const t = clock * (.3 + .52 * p.depth);
      const x = p.x / 123, y = p.y / 123;
      const scale = amplitude * (.55 + p.depth);
      dot.x = p.x + scale * noise(x + t, y + 2);
      dot.y = p.y + scale * noise(x + 11, y - t * .74);
      wake.offset(dot, .68 + .52 * p.depth);
      if (!cool && p.cool) {
        ctx.fillStyle = colours[1];
        cool = true;
      }
      ctx.globalAlpha = p.alpha * (light ? .58 : 1);
      ctx.fillRect(dot.x, dot.y, p.size, p.size);
    }
    if (animate && (settings.drift || wake.active)) schedule();
    else previous = 0;
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    compact = width / height < 1.22;
    const scheme = getComputedStyle(canvas).colorScheme;
    light = scheme === "light" || (scheme !== "dark" && !systemDark.matches);
    const ratio = Math.min(devicePixelRatio, 1.5, 1900 / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    points = generate(width, height, settings, compact);
    wake = new Wake(width, height);
    fog = settings.smoke ? createMist(width, height, compact, light) : undefined;
    schedule();
  }

  function visibility() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    motion = undefined;
    wake.clear();
    schedule();
  }
  function local(event: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  const unwatch = watchPointer(host, (event, { vx, vy }) => {
    if (still.matches || mode !== "live" || !settings.swirl || !points.length) return;
    motion = { ...local(event), vx, vy };
    schedule();
  }, () => { motion = undefined; }, event => {
    if (still.matches || mode !== "live" || !settings.smokeRipple || (event.target as Element).closest("button,a")) return;
    const { x, y } = local(event);
    wake.push(x, y, 0, 0, settings.smokeRipple, true);
    schedule();
  });
  function theme(event: Event) {
    if (event.target instanceof HTMLInputElement && event.target.name === "theme") resize();
  }
  const size = new ResizeObserver(resize);
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); });
  size.observe(canvas);
  viewport.observe(canvas);
  still.addEventListener("change", visibility);
  systemDark.addEventListener("change", resize);
  document.addEventListener("change", theme);
  document.addEventListener("visibilitychange", visibility);
  return {
    update(next: Settings, play: Play) {
      const layout = next.smoke !== settings.smoke || next.clusters !== settings.clusters;
      settings = next;
      mode = play;
      if (play !== "live") motion = undefined;
      if (play === "still") wake.clear();
      if (layout && width && height) {
        points = generate(width, height, settings, compact);
        if (!fog && settings.smoke) fog = createMist(width, height, compact, light);
      }
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      unwatch();
      size.disconnect();
      viewport.disconnect();
      still.removeEventListener("change", visibility);
      systemDark.removeEventListener("change", resize);
      document.removeEventListener("change", theme);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
