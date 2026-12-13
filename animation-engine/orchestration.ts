export type Mode = "sequential" | "simultaneous" | "staggered";
export type Schedule = { mode: Mode; stagger: number };
export type Playback = { pause(): void; resume(): void; cancel(): void; skip(): void };

export interface Task {
  done: boolean;
  advance(seconds: number): void;
  pause(paused: boolean): void;
  dispose(): void;
}

/** A child may wait for a resource without delaying independent siblings. */
export function orchestrate(children: Task[], { mode, stagger }: Schedule): Task {
  let elapsed = 0;
  return {
    get done() { return children.every(child => child.done); },
    advance(seconds) {
      elapsed += seconds;
      for (const [i, child] of children.entries()) {
        if (child.done) continue;
        const due = mode === "staggered" ? i * stagger : 0;
        if (elapsed < due) break;
        child.advance(Math.min(seconds, elapsed - due));
        if (mode === "sequential") break;
      }
    },
    pause(paused) { children.forEach(child => child.pause(paused)); },
    dispose() { children.forEach(child => child.dispose()); },
  };
}

/** One monotonic clock per independent playback. Waiting on a paused asset
 * never gives a child permission to restart this clock. */
export function playTask(task: Task, onComplete: () => void): Playback {
  let frame = 0;
  let previous = performance.now();
  let stopped = false;
  let paused = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  function finish(notify: boolean) {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", skip);
    task.dispose();
    if (notify) onComplete();
  }
  function skip() { finish(true); }
  function tick(now: number) {
    if (stopped || paused) return;
    task.advance(Math.max(0, now - previous) / 1000);
    previous = now;
    if (task.done) finish(true);
    else frame = requestAnimationFrame(tick);
  }
  motion.addEventListener("change", skip);
  if (motion.matches) skip();
  else frame = requestAnimationFrame(tick);
  return {
    skip,
    cancel: () => finish(false),
    pause() {
      if (stopped || paused) return;
      paused = true;
      cancelAnimationFrame(frame);
      task.pause(true);
    },
    resume() {
      if (stopped || !paused) return;
      paused = false;
      previous = performance.now();
      task.pause(false);
      frame = requestAnimationFrame(tick);
    },
  };
}
