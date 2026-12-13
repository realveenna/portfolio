import { gsap } from "gsap";
import styles from "./media.module.css";

export type MediaOptions = {
  duration: number;
  shimmer: number;
  /** Minimum skeleton time in seconds, including other construction steps. */
  loading: number;
  reveal: number;
  opacityDuration: number;
  opacity: number;
  blur: number;
  scale: number;
};

/** Reserve the frame's final aspect ratio in CSS. */
export function prepareMedia(
  timeline: gsap.core.Timeline,
  frame: HTMLElement,
  image: HTMLImageElement,
  options: MediaOptions,
) {
  const radius = getComputedStyle(frame).borderRadius;
  const { opacity, filter } = getComputedStyle(image);
  const skeleton = document.createElement("div");
  skeleton.className = styles.skeleton;
  skeleton.dataset.skeleton = "";
  skeleton.setAttribute("aria-hidden", "true");
  skeleton.style.setProperty("--shimmer-time", options.shimmer + "s");
  const progress = document.createElement("div");
  skeleton.append(progress);
  frame.append(skeleton);

  const strip = Math.max(0, frame.offsetHeight - 2);
  gsap.set(frame, { clipPath: `inset(0 100% ${strip}px 0)`, borderRadius: 0 });
  gsap.set(image, { opacity: 0, filter: `blur(${options.blur}px)`, scale: options.scale });
  gsap.set(progress, { scaleX: 0 });
  timeline.set(skeleton, { display: "block" })
    .to(frame, { clipPath: `inset(0 0% ${strip}px 0)`, duration: options.duration * .4 })
    .to(frame, { clipPath: "inset(0 0% 0px 0)", borderRadius: radius, duration: options.duration * .6 });
  const start = timeline.duration();

  // Decode the mounted image once. The host clock owns playback, including the
  // interval where just this action waits for real media readiness.
  let ready = false;
  let disposed = false;
  function settle() {
    if (!disposed) ready = true;
  }
  function decode() {
    if (typeof image.decode === "function") image.decode().then(settle, settle);
    else settle();
  }
  if (image.complete) decode();
  else {
    image.addEventListener("load", decode, { once: true });
    image.addEventListener("error", settle, { once: true });
  }
  function dispose() {
    disposed = true;
    image.removeEventListener("load", decode);
    image.removeEventListener("error", settle);
    skeleton.remove();
  }

  const gate = start + options.loading;
  timeline.to(progress, { scaleX: .9, duration: options.loading, ease: "power1.out" }, start)
    .set(image, { opacity: options.opacity }, gate)
    .to(progress, { scaleX: 1, duration: options.reveal * .2 }, gate)
    .to(image, { opacity, duration: options.opacityDuration }, gate)
    .to(image, { filter: "blur(0px)", scale: 1, duration: options.reveal }, gate)
    .to(skeleton, { opacity: 0, duration: options.opacityDuration }, gate)
    .set(image, { filter });

  return { limit: (time: number) => ready ? time : Math.min(time, gate - .0001), dispose };
}
