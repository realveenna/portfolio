import { gsap } from "gsap";
import { moveCursor } from "../cursors/moveCursor";
import { defaultPalette, type CursorColour } from "../cursors/palette";
import type { TypingOptions } from "./typeText";
import type { MediaOptions } from "./media";

export type ConstructionStep =
  | { kind: "text"; target: HTMLElement }
  | { kind: "divider" | "decoration"; target: HTMLElement }
  | { kind: "media"; target: HTMLElement; image: HTMLImageElement }
  | { kind: "badge" | "button"; target: HTMLElement; label: HTMLElement; icon?: SVGSVGElement };

export type ConstructionOptions = TypingOptions & MediaOptions & {
  palette: readonly CursorColour[];
  cursorLabels: boolean;
  stagger: number;
  drawing: number;
  finish: number;
  maxActions: number;
  cursors: number;
  ease: string;
  positionDuration: number;
  widthDuration: number;
  heightDuration: number;
  borderDuration: number;
  radiusDuration: number;
  colourDuration: number;
};

export const constructionDefaults: ConstructionOptions = {
  palette: defaultPalette, cursorLabels: false,
  interval: .042, variation: .55, pause: .12, travel: .32,
  duration: .38, stagger: .55, drawing: .44, shimmer: 1.2, loading: 1.9,
  wordPause: .04, blink: .84, toolDuration: .12, cursorSpeed: 1,
  cursorEase: "power2.out", ease: "power2.inOut", maxActions: 8, cursors: 5,
  positionDuration: .65, widthDuration: .8, heightDuration: .8,
  borderDuration: .32, colourDuration: .42, radiusDuration: .42, opacityDuration: .55,
  reveal: .68, opacity: 0, blur: 7, scale: 1.035, finish: .72,
};

type Timeline = gsap.core.Timeline;

export function formControl(timeline: Timeline, target: HTMLElement, duration: number) {
  const { borderRadius, backgroundColor, borderColor } = getComputedStyle(target);
  gsap.set(target, {
    transition: "none", clipPath: "inset(0% 100% 88% 0%)", borderRadius: 0,
    backgroundColor: "transparent", borderColor: "transparent",
  });
  timeline.to(target, {
    clipPath: "inset(0% 0% 88% 0%)", borderColor, duration: duration * .45,
    backgroundColor, ease: "power2.inOut",
  }).to(target, { clipPath: "inset(0% 0% 0% 0%)", duration: duration * .55 })
    .to(target, { borderRadius, duration: duration * .35 }, "<");
}

export function drawIcon(timeline: Timeline, svg: SVGSVGElement, cursor: HTMLElement,
  overlay: HTMLElement, duration: number) {
  const origin = overlay.getBoundingClientRect();
  const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>(
    "path,line,polyline,polygon,circle,rect,ellipse",
  ));
  for (const shape of shapes) {
    const length = shape.getTotalLength();
    const matrix = shape.getScreenCTM();
    if (!length || !matrix) continue;
    const point = (distance: number) => {
      const p = shape.getPointAtLength(distance).matrixTransform(matrix);
      return { x: p.x - origin.left, y: p.y - origin.top };
    };
    gsap.set(shape, { visibility: "hidden", strokeDasharray: length, strokeDashoffset: length });
    moveCursor(timeline, cursor, { ...point(0), tool: "draw", duration: .1 });
    const time = duration / shapes.length;
    timeline.set(shape, { visibility: "visible" });
    timeline.to(shape, { strokeDashoffset: 0, ease: "none", duration: time });
    // Sample once while measuring. No SVG geometry reads on animation frames.
    const segments = Math.min(32, Math.max(2, Math.ceil(length / 2)));
    const start = timeline.duration() - time;
    for (let i = 1; i <= segments; i++) {
      timeline.to(cursor, { ...point(length * i / segments), duration: time / segments, ease: "none" },
        start + (i - 1) * time / segments);
    }
  }
}
