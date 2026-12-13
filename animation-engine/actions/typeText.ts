import { gsap } from "gsap";
import { moveCursor } from "../cursors/moveCursor";

export type TypingOptions = {
  /** Base seconds per grapheme. */
  interval: number;
  /** Fractional variation from 0 (uniform) to 1. */
  variation: number;
  /** Seconds for a sentence pause. Shorter pauses scale with this value. */
  pause: number;
  /** Seconds spent moving to the first glyph. */
  travel: number;
  wordPause: number;
  blink: number;
  cursorEase: string;
  cursorSpeed: number;
  toolDuration: number;
};

// A repeatable rhythm keeps the same characters visible when seeking after a resize.
function delay(index: number, previous: string, options: TypingOptions) {
  const noise = Math.sin((index + 1) * 91.17) * 43758.5453;
  const jitter = 2 * (noise - Math.floor(noise)) - 1;
  const variation = Math.max(0, Math.min(options.variation, 1));
  const interval = options.interval * (1 + jitter * variation);
  const stop = /[.!?…]/u.test(previous) ? options.pause : /[,;:–—]/u.test(previous) ? .6 * options.pause :
    /\s/u.test(previous) ? options.wordPause : 0;
  return Math.max(0, interval + stop);
}

/** Append a plain, left-to-right text reveal. The real text stays in normal flow. */
export function typeText(
  timeline: gsap.core.Timeline,
  target: HTMLElement,
  overlay: HTMLElement,
  cursor: HTMLElement,
  options: TypingOptions,
): void {
  const text = target.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE || !text.textContent) return;
  const origin = overlay.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const caret = overlay.querySelector<HTMLElement>("[data-caret]");
  const range = document.createRange();
  const splitter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  const glyphs = Array.from(splitter.segment(text.textContent), ({ index, segment }) => {
    range.setStart(text, index);
    range.setEnd(text, index + segment.length);
    return { segment, rect: range.getBoundingClientRect() };
  });
  const start = glyphs[0].rect;
  const x = start.left - origin.left;
  const y = start.top - origin.top;
  gsap.set(target, { clipPath: "inset(0 100% 0 0)" });
  moveCursor(timeline, cursor, {
    tool: "pointer", x, y: y + start.height / 2, duration: options.travel / options.cursorSpeed,
    ease: options.cursorEase,
  });
  moveCursor(timeline, cursor, {
    tool: "type", x, y: y + start.height / 2, duration: options.toolDuration,
  });
  timeline.set(cursor, { opacity: 0 });
  if (caret) timeline.set(caret, { x, y, height: start.height, animationDuration: options.blink + "s",
    attr: { "data-active": "true" } });

  let previous = "";
  for (const [i, { segment, rect }] of glyphs.entries()) {
    // Reveal every completed line and just the typed part of the current line.
    const edge = rect.right - box.left;
    const top = rect.top - box.top;
    const bottom = rect.bottom - box.top;
    const clipPath = `polygon(0 0,100% 0,100% ${top}px,${edge}px ${top}px,${edge}px ${bottom}px,0 ${bottom}px)`;
    timeline.set(target, { clipPath }, "+=" + delay(i, previous, options));
    if (caret) {
      timeline.set(caret, {
        x: rect.right - origin.left, y: rect.top - origin.top, height: rect.height,
      }, "<");
    }
    previous = segment;
  }
  const tail = /[.!?…]/u.test(previous) ? options.pause : options.interval;
  timeline.set(target, { clipPath: "none" }, "+=" + Math.max(.06, tail));
  if (caret) timeline.set(caret, { attr: { "data-active": "false" } });
  const end = glyphs[glyphs.length - 1].rect;
  timeline.set(cursor, { opacity: 1, attr: { "data-tool": "pointer" },
    x: end.right - origin.left, y: end.top + end.height / 2 - origin.top });
}
