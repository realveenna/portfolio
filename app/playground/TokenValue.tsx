"use client";

import { useRef, useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", update);
  return () => motion.removeEventListener("change", update);
}

const staticSubscription = () => () => {};

export function TokenValue({ name }: { name: `--${string}` }) {
  const ref = useRef<HTMLSpanElement>(null);
  const value = useSyncExternalStore(
    name.startsWith("--duration-") ? subscribe : staticSubscription,
    () => ref.current ? getComputedStyle(ref.current).getPropertyValue(name).trim() : "",
    () => "",
  );

  return <span ref={ref}>{value}</span>;
}
