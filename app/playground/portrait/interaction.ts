type Point = { x: number; y: number };
type Motion = Point & { vx: number; vy: number; time: number };
type Listener = (event: PointerEvent, sample: Motion) => void;

// Each composition samples pointer motion once, even over the portrait canvas.
// Subscribers convert from viewport pixels into their own local design space.
const streams = new WeakMap<HTMLElement, { subscribers: Set<Listener>; dispose: () => void }>();

export function watchPointer(host: HTMLElement, move: Listener, leave: () => void, click: (event: MouseEvent) => void) {
  const root = host.closest<HTMLElement>("[data-atmosphere]") ?? host;
  let stream = streams.get(root);
  if (!stream) {
    const subscribers = new Set<Listener>();
    let last: Motion | undefined;
    const clear = () => { last = undefined; };
    const sample = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const { clientX: x, clientY: y, timeStamp: time } = event;
      const dt = last ? Math.max(4, time - last.time) : Infinity;
      const mix = 1 - Math.exp(-dt / 44);
      let vx = 0, vy = 0;
      if (last && dt < 175) {
        vx = last.vx * (1 - mix) + (x - last.x) * mix * 1000 / dt;
        vy = last.vy * (1 - mix) + (y - last.y) * mix * 1000 / dt;
      }
      last = { x, y, vx, vy, time };
      for (const subscriber of subscribers) subscriber(event, last);
    };
    root.addEventListener("pointermove", sample, { passive: true });
    root.addEventListener("pointerleave", clear);
    root.addEventListener("pointercancel", clear);
    const dispose = () => {
      root.removeEventListener("pointermove", sample);
      root.removeEventListener("pointerleave", clear);
      root.removeEventListener("pointercancel", clear);
    };
    stream = { subscribers, dispose };
    streams.set(root, stream);
  }

  const forward: Listener = (event, sample) => {
    if (root === host || host === event.target) move(event, sample);
  };
  const { subscribers, dispose } = stream;
  subscribers.add(forward);
  host.addEventListener("pointerleave", leave);
  host.addEventListener("pointercancel", leave);
  host.addEventListener("click", click, { passive: true });
  return () => {
    subscribers.delete(forward);
    if (!subscribers.size) {
      dispose();
      streams.delete(root);
    }
    host.removeEventListener("pointerleave", leave);
    host.removeEventListener("pointercancel", leave);
    host.removeEventListener("click", click);
  };
}

// A small displacement grid advects the mist and dust together. An elongated
// stroke carries material forward and gently parts it across the direction of travel.
export class Wake {
  private readonly cols = 49;
  private readonly rows = 33;
  private readonly offsets = new Float32Array(this.cols * this.rows * 2);
  private energy = 0;

  private readonly width: number;
  private readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  get active() { return this.energy > 0; }

  clear() {
    this.offsets.fill(0);
    this.energy = 0;
  }

  push(x: number, y: number, vx: number, vy: number, power: number, click = false) {
    const speed = Math.hypot(vx, vy);
    if (!power || (!click && speed < 3)) return;
    const ux = click ? .8 : vx / speed, uy = click ? -.6 : vy / speed;
    const force = click ? .66 : speed / (speed + 510);
    const reach = Math.min(120, this.width * .17);
    const strength = reach * power * force / 100;
    for (let row = 0; row < this.rows; row++) {
      const dy = (row * this.height / (this.rows - 1) - y) / reach;
      for (let col = 0; col < this.cols; col++) {
        const dx = (col * this.width / (this.cols - 1) - x) / reach;
        const along = dx * ux + dy * uy;
        const across = dy * ux - dx * uy;
        const r = ((along + .45 * force) / (1 + force)) ** 2 + 2.2 * across ** 2;
        if (r > 4) continue;
        const gain = Math.exp(-r * 1.6) * .62;
        const forward = click ? .25 - across : 1 - across * .4;
        const side = click ? along + .25 : across * 1.8;
        const index = (row * this.cols + col) * 2;
        this.offsets[index] += gain * (strength * (ux * forward - uy * side) - this.offsets[index]);
        this.offsets[index + 1] += gain * (strength * (uy * forward + ux * side) - this.offsets[index + 1]);
      }
    }
    this.energy = Math.max(this.energy, strength);
  }

  decay(dt: number, decayMs: number) {
    if (!this.energy) return;
    const factor = Math.exp(-dt * 1000 / decayMs);
    this.energy *= factor;
    if (this.energy < .035) {
      this.clear();
      return;
    }
    for (let i = 0; i < this.offsets.length; i++) this.offsets[i] *= factor;
  }

  offset(point: Point, multiplier: number) {
    if (!this.energy) return;
    const u = point.x / this.width * (this.cols - 1);
    const v = point.y / this.height * (this.rows - 1);
    const x = Math.floor(u), y = Math.floor(v);
    if (x < 0 || y < 0 || x >= this.cols - 1 || y >= this.rows - 1) return;
    const a = 2 * (y * this.cols + x), b = a + this.cols * 2;
    const tx = u - x, ty = v - y, f = this.offsets;
    point.x += multiplier * ((f[a] * (1 - tx) + f[a+2] * tx) * (1 - ty) + (f[b] * (1 - tx) + f[b+2] * tx) * ty);
    point.y += multiplier * ((f[a+1] * (1 - tx) + f[a+3] * tx) * (1 - ty) + (f[b+1] * (1 - tx) + f[b+3] * tx) * ty);
  }
}
