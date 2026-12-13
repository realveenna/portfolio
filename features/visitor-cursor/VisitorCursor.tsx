"use client";

import { useEffect, useRef } from "react";
import { createMotion, defaultCursor, type CursorSettings } from "./motion";
import styles from "./visitor.module.css";

const customInputs = "input:is([type=range],[type=checkbox],[type=radio],[type=button],[type=submit],[type=reset],[type=image])";
const native = `input:not(${customInputs}),textarea,select,option,iframe,video,audio,[contenteditable]:not([contenteditable=false]),[data-native-cursor]`;
const interactive = `${customInputs},a[href],button,[role=button],[role=link],[role=tab],[role=slider],[role=checkbox],[role=radio],summary,label`;

export function VisitorCursor({ settings = defaultCursor }: { settings?: CursorSettings }) {
  const path = useRef<SVGPathElement>(null);
  const config = useRef(settings);
  const wake = useRef<(() => void) | null>(null);
  useEffect(() => {
    config.current = settings;
    wake.current?.();
  }, [settings]);
  useEffect(() => {
    const shape = path.current!;
    const layer = shape.ownerSVGElement!;
    const enabled = matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let target: Element | null = null;
    let motion = createMotion();
    let x = 0, y = 0, lastX = 0, lastY = 0, time = 0, frame = 0;
    let hovering = false, down = false, releaseAt = 0;

    function schedule() {
      if (!frame && target) frame = requestAnimationFrame(draw);
    }

    function draw(now: number) {
      frame = 0;
      if (!target?.isConnected) return hide();
      const dt = Math.max(.004, Math.min(.04, (now - time) / 1000));
      const state = motion(config.current, dt, x - lastX, y - lastY, hovering, down || now < releaseAt);
      lastX = x;
      lastY = y;
      time = now;
      layer.style.transform = `translate3d(${x}px,${y}px,0) rotate(${state.angle}deg)`;
      shape.setAttribute("d", state.path);
      shape.style.opacity = String(state.opacity);
      if (state.active || now < releaseAt) schedule();
    }

    function hide() {
      document.documentElement.removeAttribute("data-visitor-pointer");
      target = null;
      shape.removeAttribute("d");
      cancelAnimationFrame(frame);
      frame = releaseAt = 0;
      down = false;
    }

    function track(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== "mouse" || !event.isPrimary) return hide();
      x = event.clientX;
      y = event.clientY;
      const next = event.target;
      if (!(next instanceof Element) || next.closest(native)
        || (event.buttons && event.type === "pointermove" && !next.closest(interactive)
          && document.getSelection()?.isCollapsed === false)) {
        return hide();
      }
      if (!target) {
        lastX = x;
        lastY = y;
        motion = createMotion();
        document.documentElement.setAttribute("data-visitor-pointer", "");
      }
      if (next !== target) {
        target = next;
        const control = target.closest(interactive);
        hovering = !!control && !control.matches('[aria-disabled=true],:disabled')
          && (!(control instanceof HTMLLabelElement) || !!control.control);
      }
      if (event.type === "pointerdown" && event.button === 0) {
        down = true;
        releaseAt = performance.now() + 65;
      }
      if (!event.buttons) down = false;
      schedule();
    }

    function exit(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }

    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true, passive: true };
    for (const name of ["pointerover", "pointermove", "pointerdown", "pointerup"] as const) {
      window.addEventListener(name, track, options);
    }
    window.addEventListener("pointerout", exit, options);
    window.addEventListener("pointercancel", hide, options);
    window.addEventListener("blur", hide, { signal: controller.signal });
    window.addEventListener("dragstart", hide, options);
    document.addEventListener("visibilitychange", hide, options);
    enabled.addEventListener("change", hide, options);
    wake.current = schedule;
    return () => {
      wake.current = null;
      controller.abort();
      hide();
    };
  }, []);

  return (
    <svg className={styles.visitor} aria-hidden="true" width="1" height="1" fill={settings.color}>
      <path ref={path} />
    </svg>
  );
}
