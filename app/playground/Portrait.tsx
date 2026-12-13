"use client";

import { Pause, Play, RotateCcw, SkipForward, Waves } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import portraitLuminance from "./portrait/portrait-luminance.png";
import { presets, type PortraitSettings } from "./portrait/config";
import { mountAtmosphere } from "./portrait/atmosphere";
import { readSource } from "./portrait/render";
import { mountPortrait, type Phase, type Stats } from "./portrait/scene";
import styles from "./editorial.module.css";

export function Portrait({ settings: custom }: { settings?: PortraitSettings }) {
  const settings = custom ?? presets.Cinematic;
  const smoke = useRef<HTMLCanvasElement>(null);
  const atmosphere = useRef<ReturnType<typeof mountAtmosphere>>(undefined);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const scene = useRef<ReturnType<typeof mountPortrait> | null>(null);
  const [phase, setPhase] = useState<Phase | "pending" | "fallback">("pending");
  const [stats, setStats] = useState<Stats>();
  const studio = !!custom;
  const latest = useRef(settings);

  useEffect(() => {
    latest.current = settings;
    scene.current?.configure(settings);
  }, [settings]);

  useEffect(() => {
    atmosphere.current = mountAtmosphere(smoke.current!, latest.current);
    return () => atmosphere.current?.dispose();
  }, []);

  useEffect(() => {
    atmosphere.current?.update(settings, phase === "ready" ? "live" : phase === "paused" ? "paused" : "still");
  }, [settings, phase]);

  useEffect(() => {
    const image = photo.current!;
    let disposed = false;
    image.decode().then(() => {
      if (disposed) return;
      const pixels = readSource(image);
      if (!pixels) return setPhase("fallback");
      scene.current = mountPortrait(canvas.current!, pixels, latest.current, setPhase,
        studio ? setStats : undefined);
    }).catch(() => {
      if (!disposed) setPhase("fallback");
    });
    return () => {
      disposed = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [studio]);

  const building = phase === "building";
  const paused = phase === "paused";
  const disabled = !building && !paused && phase !== "ready";
  const filter = [
    settings.brightness !== 100 && "brightness(" + settings.brightness + "%)",
    settings.contrast !== 100 && "contrast(" + settings.contrast + "%)",
    settings.glow && "drop-shadow(0 0 " + (1 + settings.glow / 18) + "px color-mix(in srgb, var(--accent) " + settings.glow + "%, transparent))",
  ].filter(Boolean).join(" ");
  return (
    <>
      <canvas ref={smoke} className={styles.smoke} aria-hidden="true"
        style={{ filter: settings.softness ? "blur(" + settings.softness * .014 + "px)" : undefined }} />
    <figure className={styles.portrait} data-phase={phase}>
      <div className={styles.print}>
        <Image ref={photo} src={portraitLuminance} alt="A self-portrait with swept-back hair and a dark jacket."
          loading="eager" unoptimized />
        <canvas ref={canvas} aria-hidden="true" style={{ opacity: settings.opacity / 100, filter }} />
        <span className={styles.pointer} aria-hidden="true" />
      </div>
      {studio ? (
        <figcaption>
          <span aria-live="polite">
            {phase === "still" ? "Reduced motion" : phase === "fallback" ? "Static fallback" : phase === "pending" ? "Loading" : phase}
          </span>
          <span>{stats ? stats.particles.toLocaleString("en-GB") + " dots · " + stats.links.toLocaleString("en-GB") + " lines" : ""}</span>
          <span className={styles.actions}>
            <button type="button" disabled={disabled} onClick={() => scene.current?.togglePause()}>
              {paused ? <Play size={15} /> : <Pause size={15} />} {paused ? "Resume" : "Pause"}
            </button>
            <button type="button" disabled={disabled} onClick={() => scene.current?.replay()}>
              <RotateCcw size={15} /> Replay
            </button>
            <button type="button" disabled={disabled || paused}
              onClick={() => building ? scene.current?.settle() : scene.current?.pulse()}>
              {building ? <SkipForward size={15} /> : <Waves size={15} />} {building ? "Skip" : "Ripple"}
            </button>
          </span>
        </figcaption>
      ) : <figcaption>
        <span><span className={styles.index}>Fig. 01 / </span>Self-portrait</span>
        {!disabled && (
          <span className={styles.actions}>
            <button type="button" onClick={() => scene.current?.togglePause()}>
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              {paused ? "Resume" : "Pause"}
            </button>
            <button type="button" onClick={() => building ? scene.current?.settle() : scene.current?.replay()}>
              {building ? <SkipForward size={15} aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
              {building ? "Skip" : "Replay"}
            </button>
            <button type="button" disabled={building || paused} onClick={() => scene.current?.pulse()}>
              <Waves size={15} aria-hidden="true" /> Ripple
            </button>
          </span>
        )}
      </figcaption>}
    </figure>
    </>
  );
}
