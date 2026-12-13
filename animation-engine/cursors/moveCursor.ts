import type { gsap } from "gsap";

export type CursorTool = "pointer" | "resize" | "type" | "draw";

export type CursorMove = {
  x: number;
  y: number;
  tool: CursorTool;
  duration: number;
  ease?: string;
};

/** Coordinates describe the tool's hotspot in the local overlay. */
export function moveCursor(
  timeline: gsap.core.Timeline,
  cursor: HTMLElement,
  { x, y, tool, duration, ease = "power2.inOut" }: CursorMove,
  position?: number | string,
) {
  return timeline
    .set(cursor, { attr: { "data-tool": tool } }, position)
    .to(cursor, { x, y, duration, ease }, "<");
}
