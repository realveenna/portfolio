"use client";

import { Play, RotateCcw, SkipForward } from "lucide-react";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { orchestrate, playTask, prepareCard, type Metrics, type Playback } from "@/animation-engine";
import { Button } from "@/design-system/components";
import { defaults, modes, type Mode } from "./settings";
import { SettingsPanel } from "./SettingsPanel";
import { Measurements, Specimen, targets } from "./Specimen";
import styles from "./card-study.module.css";

const scenarios = ["Standalone", "Compare", "Grouped cards", "Independent groups"];
const idle: Metrics = { stage: "Ready", elapsed: 0, actions: 0, cursors: 0 };
const Sample = memo(Specimen);
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function motionPreference() {
  return window.matchMedia(motionQuery).matches ? "reduced" : "enabled";
}

export function CardStudy() {
  const [scenario, setScenario] = useState(0);
  const [settings, update] = useState(defaults);
  const [status, setStatus] = useState("Ready");
  const [metrics, report] = useState<Record<number, Metrics>>({});
  const region = useRef<HTMLElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const runs = useRef(new Map<number, Playback>());
  const motion = useSyncExternalStore(subscribeMotion, motionPreference, () => "static");
  const comparison = scenario === 1;
  const grouped = scenario >= 2;
  const independent = scenario === 3;
  const playing = status === "Building" || status === "Paused";
  const paused = status === "Paused";
  const count = grouped ? settings.count : 1;
  const size = comparison || independent ? 2 : 1;
  const modesByCard = comparison ? [settings.leftMode, settings.rightMode] :
    Array<Mode>(size * count).fill(settings.elementMode);
  const parallel = modesByCard.flatMap((mode, index) => mode === "sequential" ? [] : [index]);
  // Assign the first identities to the shell tools, then one per parallel
  // card in each additional round. Replays never depend on launch order.
  const toolCount = modesByCard.length + parallel.length * (settings.cursors - 1);

  useEffect(() => {
    const active = runs.current;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width && active.size) {
        active.forEach(run => run.cancel());
        active.clear();
        report({});
        setStatus("Cancelled");
      }
    });
    observer?.observe(region.current!);
    return () => {
      observer?.disconnect();
      active.forEach(run => run.cancel());
      active.clear();
    };
  }, []);

  function stop(reason: string) {
    runs.current.forEach(run => run.cancel());
    runs.current.clear();
    report(current => reason === "Ready" ? {} : Object.fromEntries(
      Object.entries(current).map(([id, sample]) => [id, sample.stage === "Complete" ? sample :
        { ...sample, stage: reason, actions: 0, cursors: 0 }])));
    setStatus(reason);
  }

  function changeScene(next: number) {
    stop("Ready");
    setScenario(next);
  }

  function start(side?: number) {
    const nodes = Array.from(region.current!.querySelectorAll<HTMLElement>("[data-stage]"));
    if (side === undefined) stop("Ready");
    else runs.current.get(side)?.cancel();
    if (paused) runs.current.forEach(run => run.resume());
    setStatus("Building");

    function makeCard(index: number) {
      const mode = modesByCard[index];
      const cursorId = (lane: number) => lane === 0 ? index :
        modesByCard.length + (lane - 1) * parallel.length + parallel.indexOf(index);
      const onUpdate = (sample: Metrics) => report(current => ({ ...current, [index]: sample }));
      onUpdate({ ...idle, stage: "Queued" });
      return prepareCard({ ...targets(nodes[index]), mode, options: settings,
        cursorId, speed: settings.speed, onUpdate, onComplete: () => {} });
    }

    function launch(key: number, indices: number[][]) {
      const groups = indices.map(group => orchestrate(group.map(makeCard),
        { mode: settings.cardMode, stagger: settings.cardStagger / settings.speed }));
      if (settings.reverse) groups.reverse();
      const task = orchestrate(groups, { mode: settings.groupMode, stagger: settings.groupStagger / settings.speed });
      const run = playTask(task, () => {
        runs.current.delete(key);
        if (!runs.current.size) {
          setStatus("Complete");
          if (region.current?.querySelector("[data-playback]")?.contains(document.activeElement)) {
            startButton.current?.focus({ preventScroll: true });
          }
        }
      });
      runs.current.set(key, run);
    }
    if (comparison) {
      for (const i of side === undefined ? [0, 1] : [side]) launch(i, [[i]]);
    } else {
      launch(0, Array.from({ length: size }, (_, i) =>
        Array.from({ length: count }, (_, j) => i * count + j)));
    }
  }

  function togglePause() {
    runs.current.forEach(run => paused ? run.resume() : run.pause());
    setStatus(paused ? "Building" : "Paused");
  }

  function end(reason: string) {
    stop(reason);
    startButton.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={region} aria-label="Card construction" className={styles.study}
      data-phase={playing ? "building" : status === "Ready" ? "ready" : "finished"}>
      <div className={styles.toolbar}>
        <div>
          <h2>Card construction</h2>
          <p role="status" className="font-technical text-caption text-secondary">
            {motion === "reduced" ? "Reduced motion · Finished card" : "Construction Studio · " + status}
          </p>
        </div>
        {motion === "enabled" && (
          <div data-playback="" className={styles.controls}>
            <Button ref={startButton} onClick={() => start()} size="sm"
              leadingIcon={status === "Ready" ? <Play /> : <RotateCcw />}>
              {comparison ? "Compare Both" : status === "Ready" ? grouped ? "Play" : "Build card" : "Replay"}
            </Button>
            <Button size="sm" variant="secondary" disabled={!playing} onClick={togglePause}>
              {paused ? "Resume" : "Pause"}
            </Button>
            <Button onClick={() => end("Skipped")} size="sm" variant="secondary" disabled={!playing}
              leadingIcon={<SkipForward />}>Skip</Button>
            <Button size="sm" variant="ghost" disabled={!playing} onClick={() => end("Cancelled")}>Cancel</Button>
          </div>
        )}
      </div>
      {motion !== "static" && (
        <div role="group" aria-label="Construction scenario" className={styles.tabs}>
          {scenarios.map((name, i) => <button key={name} type="button" aria-pressed={i === scenario}
            onClick={() => changeScene(i)}>{name}</button>)}
        </div>
      )}
      <div className={comparison ? styles.compare : styles.sections}>
        {Array.from({ length: size }, (_, group) => {
          const side = group ? "Right" : "Left";
          const key = group ? "rightMode" : "leftMode";
          return (
            <div key={group} className="min-w-0">
              {comparison && (
                <div className={styles.side}>
                  <label>{side}
                    <select aria-label={side + " mode"} disabled={playing} value={settings[key]}
                      onChange={event => {
                        update({ ...settings, [key]: event.target.value as Mode });
                        report(current => ({ ...current, [group]: idle }));
                      }}>
                      {modes.map(mode => <option value={mode} key={mode}>{mode[0].toUpperCase() + mode.slice(1)}</option>)}
                    </select>
                  </label>
                  {motion === "enabled" && <Button variant="ghost" size="sm" disabled={paused}
                    aria-label={"Replay " + side.toLowerCase()} onClick={() => start(group)}>Replay</Button>}
                </div>
              )}
              {independent && <h3 className="mb-sm text-heading">{group ? "Reflection studies" : "Colour studies"}</h3>}
              <div className={grouped ? styles.cards : undefined}>
                {Array.from({ length: count }, (_, i) => {
                  const id = group * count + i;
                  return (
                    <div key={id} className="min-w-0">
                      <Sample index={i} reflection={independent && group === 1} settings={settings} />
                      {motion === "enabled" && <Measurements metrics={metrics[id] ?? idle} />}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {motion === "enabled" && <SettingsPanel settings={settings} disabled={playing} toolCount={toolCount}
        comparison={comparison} grouped={grouped} independent={independent}
        onChange={next => { update(next); report({}); setStatus("Ready"); }} />}
    </section>
  );
}
