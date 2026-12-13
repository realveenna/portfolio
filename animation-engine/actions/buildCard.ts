import { gsap } from "gsap";
import { measureShell, finishShell } from "./geometry";
import { typeText } from "./typeText";
import { prepareMedia } from "./media";
import { constructionDefaults, formControl, drawIcon, type ConstructionOptions, type ConstructionStep } from "./parts";
import { moveCursor } from "../cursors/moveCursor";
import { identifyCursor, cursorColour } from "../cursors/palette";
import { playTask, type Mode, type Task } from "../orchestration";

export type CardTargets = {
  stage: HTMLElement;
  card: HTMLElement;
  heading: HTMLElement;
  steps: readonly ConstructionStep[];
  overlay: HTMLElement;
  selection: HTMLElement;
  readout: HTMLElement;
  cursor: HTMLElement;
};

export type Metrics = { stage: string; elapsed: number; actions: number; cursors: number };

export type CardConstruction = CardTargets & {
  cursorId?: (lane: number) => number;
  onComplete: () => void;
  onUpdate?: (metrics: Metrics) => void;
  speed?: number;
  mode?: Mode;
  options?: Partial<ConstructionOptions>;
};

// Parallel text actions each need an isolated cursor and caret. Only the
// original overlay owns guides, handles and measurements.
function createLane(targets: CardTargets, index: number) {
  const { overlay, cursor } = targets;
  if (!index) return { overlay, cursor };
  const layer = overlay.cloneNode(false) as HTMLElement;
  layer.removeAttribute("data-overlay");
  const pointer = cursor.cloneNode(true) as HTMLElement;
  const caret = overlay.querySelector("[data-caret]");
  if (caret) layer.append(caret.cloneNode(true));
  layer.append(pointer);
  overlay.append(layer);
  gsap.set(pointer, { opacity: 1 });
  return { overlay: layer, cursor: pointer };
}

function assemble(targets: CardConstruction, options: ConstructionOptions, mode: Mode) {
  const shell = measureShell(targets, options);
  const lanes = Array.from({ length: mode === "sequential" ? 1 : options.cursors },
    (_, i) => createLane(targets, i));
  const release = lanes.map(({ overlay, cursor }, i) => {
    const id = targets.cursorId?.(i) ?? i;
    return identifyCursor(overlay, cursor, id, cursorColour(options.palette, id), options.cursorLabels);
  });
  const steps: ConstructionStep[] = [{ kind: "text", target: targets.heading }, ...targets.steps];
  const tasks = steps.map((step, index) => {
    const timeline = gsap.timeline({ paused: true });
    const { target } = step;
    const media = step.kind === "media" ? prepareMedia(timeline, target, step.image, options) : null;
    if (step.kind === "divider" || step.kind === "decoration") {
      const line = step.kind === "divider";
      gsap.set(target, { scaleX: 0, scaleY: line ? 1 : 0, transformOrigin: line ? "left" : "center" });
      timeline.to(target, { scale: 1, duration: options.duration });
    }
    // Cursor actions can only be bound once a lane is available. Mask them
    // immediately while retaining the element's final line breaks and size.
    const needsCursor = step.kind === "text" || step.kind === "badge" || step.kind === "button";
    if (needsCursor) gsap.set(target, { visibility: "hidden" });
    function bind(lane: number) {
      const { overlay, cursor } = lanes[lane];
      if (step.kind === "text") {
        typeText(timeline, target, overlay, cursor, options);
      } else if (step.kind === "button" || step.kind === "badge") {
        const bounds = target.getBoundingClientRect();
        const origin = overlay.getBoundingClientRect();
        moveCursor(timeline, cursor, { x: bounds.left - origin.left, y: bounds.top - origin.top,
          tool: "pointer", duration: options.travel / options.cursorSpeed, ease: options.cursorEase });
        formControl(timeline, target, options.duration);
        typeText(timeline, step.label, overlay, cursor, options);
        if (step.icon) drawIcon(timeline, step.icon, cursor, overlay, options.drawing);
      }
      // Keep the primary pointer available for the next action. Additional
      // tools leave by the nearest edge and can be reused by later steps.
      if (lane > 0) {
        const bounds = target.getBoundingClientRect();
        const origin = overlay.getBoundingClientRect();
        const left = bounds.left + bounds.width / 2 < origin.left + origin.width / 2;
        moveCursor(timeline, cursor, {
          tool: "pointer", x: left ? -28 : origin.width + 4, y: bounds.bottom - origin.top,
          duration: options.travel / options.cursorSpeed, ease: options.cursorEase,
        });
      }
      gsap.set(target, { visibility: "visible" });
    }
    return { name: index === 0 ? "Heading" : step.kind, timeline, needsCursor, bind, media };
  });
  const finish = finishShell(targets, shell, options);
  return { shell, tasks, lanes, finish,
    dispose() {
      release.forEach(clear => clear());
      tasks.forEach(t => t.media?.dispose());
      lanes.slice(1).forEach(lane => lane.overlay.remove());
    },
  };
}

export function prepareCard(config: CardConstruction): Task {
  const { stage, card, heading, selection, readout, onComplete, onUpdate,
    speed = 1, mode = "sequential" } = config;
  const options = { ...constructionDefaults, ...config.options };
  const initial = { text: readout.textContent, width: selection.style.width,
    height: selection.style.height, inert: card.inert };
  const states = Array.from({ length: config.steps.length + 1 },
    () => ({ lane: -1, time: 0, done: false, started: false }));
  let context: gsap.Context;
  let scene: ReturnType<typeof assemble>;
  let elapsed = 0, internal = 0, finishing = 0, lastReport = -1;
  let settled = false;
  let observer: ResizeObserver | undefined;
  let bounds = "";

  function dispose() {
    if (settled) return;
    settled = true;
    observer?.disconnect();
    context?.revert();
    config.cursor.style.removeProperty("visibility");
    selection.style.width = initial.width;
    selection.style.height = initial.height;
    readout.textContent = initial.text;
    card.inert = initial.inert;
    stage.removeAttribute("data-paused");
  }

  function complete() {
    dispose();
    onUpdate?.({ stage: "Complete", elapsed, actions: 0, cursors: 0 });
    onComplete();
  }

  function render() {
    if (settled) return;
    if (!card.offsetWidth || !card.offsetHeight) return complete();
    const next = [stage, card, heading].map(element => {
      const { width, height } = element.getBoundingClientRect();
      return width + "x" + height;
    }).join("/");
    if (bounds === next) return;
    bounds = next;
    context?.revert();
    card.inert = true;
    context = gsap.context(() => {
      scene = assemble(config, options, mode);
      const { shell, tasks, finish } = scene;
      shell.timeline.time(elapsed * speed, true);
      shell.updateBox();
      states.forEach((state, i) => {
        if (!state.started) return;
        const task = tasks[i];
        if (state.lane >= 0) task.bind(state.lane);
        task.timeline.time(state.time, true);
        if (state.done) task.media?.dispose();
      });
      if (finishing) finish.time(finishing, true);
      return scene.dispose;
    }, stage);
    showLanes();
  }

  function showLanes() {
    scene.lanes.forEach(({ cursor }, index) => {
      const visible = index === 0 ||
        states.some(s => !s.done && s.lane === index);
      cursor.style.visibility = visible ? "inherit" : "hidden";
    });
  }

  function advance(seconds: number) {
    if (settled) return;
    const dt = seconds * speed;
    elapsed += seconds;
    const { shell, tasks, finish, lanes } = scene;
    let stageName = "Geometry";
    let actions = 1;
    if (shell.timeline.progress() < 1) {
      shell.timeline.time(elapsed * speed, true);
      shell.updateBox();
    } else if (states.every(s => s.done)) {
      finishing += dt;
      finish.time(finishing, true);
      if (finish.progress() === 1) return complete();
      stageName = "Finishing";
    } else {
      internal += dt;
      const active: string[] = [];
      for (const [i, task] of tasks.entries()) {
        const state = states[i];
        if (state.done) continue;
        if (!state.started) {
          if (active.length >= options.maxActions || (mode === "staggered" && internal < i * options.stagger)) break;
          if (task.needsCursor) {
            const lane = lanes.findIndex((_, j) => !states.some(s => !s.done && s.lane === j));
            if (lane < 0) break;
            state.lane = lane;
            context.add(() => task.bind(lane));
          }
          state.started = true;
        }
        state.time = task.media?.limit(state.time + dt) ?? state.time + dt;
        task.timeline.time(state.time, true);
        state.done = task.timeline.progress() === 1;
        if (state.done) task.media?.dispose();
        else active.push(task.name);
        if (mode === "sequential") break;
      }
      actions = active.length;
      stageName = active.length > 1 ? "Elements" : active[0] || "Building";
    }
    showLanes();
    if (elapsed - lastReport >= .08) {
      lastReport = elapsed;
      const cursors = lanes.filter(({cursor}) => cursor.style.visibility !== "hidden" &&
        cursor.style.opacity !== "0").length;
      onUpdate?.({ stage: stageName, elapsed, actions, cursors });
    }
  }
  if (!Number.isFinite(speed) || speed <= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof ResizeObserver === "undefined" || typeof Intl.Segmenter === "undefined") {
    complete();
  } else {
    observer = new ResizeObserver(render);
    [stage, card, heading].forEach(target => observer?.observe(target));
    render();
  }
  return { get done() { return settled; }, advance, dispose,
    pause(paused) { if (!settled) stage.toggleAttribute("data-paused", paused); } };
}

export function buildCard(config: CardConstruction) {
  return playTask(prepareCard(config), () => {});
}
