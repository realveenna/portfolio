/** Sizes are CSS pixels. Response rates are per second and taper/compression are fractions. */
export interface CursorSettings {
  size: number;
  hoverSize: number;
  maxTail: number;
  sensitivity: number;
  taper: number;
  directionSmoothing: number;
  contraction: number;
  hoverSpeed: number;
  compression: number;
  color: string;
}

export const defaultCursor: CursorSettings = {
  size: 11, hoverSize: 23, maxTail: 32, sensitivity: 1, taper: .68,
  directionSmoothing: .55, contraction: 19, hoverSpeed: 25,
  compression: .18, color: "var(--mint)",
};

// The front semicircle stays centred on the hit point. Only the rear extends.
export function cursorPath(radius: number, length: number, taper: number) {
  const r = radius;
  if (!length) return `M0 -${r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 -${r}Z`;
  const end = r + length;
  const shoulder = r * .5523 + length * (.5 - taper * .37);
  const tip = r * .5523 / (1 + taper * length / r);
  return `M0 -${r}A${r} ${r} 0 0 1 0 ${r}C-${shoulder} ${r} -${end} ${tip} -${end} 0C-${end} -${tip} -${shoulder} -${r} 0 -${r}Z`;
}

export function createMotion() {
  let vx = 0, vy = 0, hover = 0, press = 0;
  return (settings: CursorSettings, dt: number, dx: number, dy: number,
    hovering: boolean, pressed: boolean) => {
    function approach(value: number, goal: number, rate: number) {
      const next = goal + (value - goal) * Math.exp(-dt * rate);
      return Math.abs(next - goal) < .002 ? goal : next;
    }

    hover = approach(hover, Number(hovering), settings.hoverSpeed);
    press = approach(press, Number(pressed), pressed ? 48 : 25);
    // Filter a vector instead of angles so crossing ±π and reversals stay continuous.
    const speed = Math.hypot(dx, dy) / dt;
    const distance = settings.maxTail * (1 - Math.exp(-speed * settings.sensitivity / 1150));
    const scale = speed ? distance / (speed * dt) : 0;
    const rate = speed ? 1 / (.008 + settings.directionSmoothing * .055) : settings.contraction;
    vx = approach(vx, dx * scale, rate);
    vy = approach(vy, dy * scale, rate);
    const tail = Math.hypot(vx, vy) * (1 - hover) ** 3;
    const radius = (settings.size + (settings.hoverSize - settings.size) * hover)
      * (1 - settings.compression * press) / 2;
    return {
      path: cursorPath(radius, tail, settings.taper),
      opacity: 1 - hover * .4,
      angle: tail ? Math.atan2(vy, vx) * 180 / Math.PI : 0,
      active: !!(vx || vy || hover !== Number(hovering) || press !== Number(pressed)),
    };
  };
}
