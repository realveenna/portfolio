import { gsap } from "gsap";
import { moveCursor } from "../cursors/moveCursor";
import type { CardTargets } from "./buildCard";
import type { ConstructionOptions } from "./parts";

export function measureShell(targets: CardTargets, options: ConstructionOptions) {
  const { card, heading, overlay, selection, readout, cursor } = targets;
  const origin = overlay.getBoundingClientRect();
  const box = card.getBoundingClientRect();
  const x = box.left - origin.left;
  const y = box.top - origin.top;
  const { width, height } = box;
  const { borderRadius: radius, boxShadow, backgroundColor, borderColor } = getComputedStyle(card);
  const { textShadow } = getComputedStyle(heading);
  const size = { width: 0, height: 0 };
  function updateBox() {
    selection.style.width = size.width + "px";
    selection.style.height = size.height + "px";
    const values = [x, y, size.width, size.height].map(Math.round);
    readout.textContent = `X ${values[0]} · Y ${values[1]} · ${values[2]} × ${values[3]}`;
  }

  gsap.set(card, { backgroundColor: "transparent", borderColor: "transparent",
    boxShadow: "0px 0px 0px 0px rgba(0,0,0,0)", borderRadius: 0 });
  gsap.set(heading, { textShadow: "0px 0px 0px rgba(0,0,0,0)" });
  gsap.set(overlay, { visibility: "visible" });
  gsap.set(selection, { x, y, opacity: 0 });
  gsap.set(readout, { left: width / 2 });
  gsap.set(cursor, { x: x + width * .42, y: y + height * .4, opacity: 0 });
  const timeline = gsap.timeline({ paused: true });
  timeline.to(cursor, { opacity: 1, duration: .16 });
  moveCursor(timeline, cursor, { x, y, tool: "pointer", duration: options.positionDuration / options.cursorSpeed, ease: options.cursorEase });
  timeline.to(selection, { opacity: 1, duration: .15 });
  // Use identical easing and start times to keep the tool locked to the active corner.
  const drag = { duration: options.widthDuration, ease: options.ease };
  moveCursor(timeline, cursor, { x: x + width, y, tool: "resize", ...drag });
  timeline.to(size, { ...drag, width }, "<");
  drag.duration = options.heightDuration;
  moveCursor(timeline, cursor, { x: x + width, y: y + height, tool: "resize", ...drag }, "+=.1");
  timeline.to(size, { ...drag, height }, "<");
  timeline.to(card, { backgroundColor, duration: options.colourDuration }, "+=.2")
    .to(card, { borderColor, duration: options.borderDuration }, "<")
    .to(card, { borderRadius: radius, duration: options.radiusDuration }, "<")
    .to(selection, { opacity: 0, duration: .25 }, "<");

  return { timeline, updateBox, x, y, width, height, boxShadow, textShadow };
}

export function finishShell({ card, heading, cursor }: CardTargets,
  shell: ReturnType<typeof measureShell>, options: ConstructionOptions) {
  const { x, y, width, height, boxShadow, textShadow } = shell;
  const timeline = gsap.timeline({ paused: true });
  timeline.to(card, { boxShadow, duration: options.finish, ease: options.ease });
  if (textShadow !== "none") timeline.to(heading, { textShadow, duration: options.finish }, 0);
  const exitTime = options.travel * 1.5 / options.cursorSpeed;
  moveCursor(timeline, cursor, { x: x + width + 18, y: y + height + 42,
    tool: "pointer", ease: options.cursorEase, duration: exitTime }, 0);
  timeline.to(cursor, { opacity: 0, duration: .18 }, Math.max(0, exitTime - .18));
  return timeline;
}
