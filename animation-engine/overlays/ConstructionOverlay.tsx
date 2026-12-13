import type { Ref } from "react";
import styles from "./overlay.module.css";

export type ConstructionOverlayProps = {
  overlayRef?: Ref<HTMLDivElement>;
  cursorRef?: Ref<HTMLDivElement>;
  selectionRef?: Ref<HTMLDivElement>;
  readoutRef?: Ref<HTMLDivElement>;
  label?: string;
};

export function ConstructionOverlay({
  overlayRef, cursorRef, selectionRef, readoutRef, label,
}: ConstructionOverlayProps) {
  return (
    <div ref={overlayRef} className={styles.overlay} data-overlay="" aria-hidden="true">
      <div ref={selectionRef} className={styles.selection} data-selection="">
        <i /><i /><i /><i />
        <div ref={readoutRef} className={styles.readout} data-readout="" />
      </div>
      <div className={styles.caret} data-caret="" data-active="false" />
      <div ref={cursorRef} className={styles.cursor} data-cursor="" data-tool="pointer">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <path className={styles.pointer} d="M1 1 21 10 12 12 9 21Z"
            fill="currentColor" stroke="var(--background)" strokeWidth="1.5" />
          <path className={styles.resize} d="M4 4 20 20M4 12V4H12M12 20H20V12" />
          <path className={styles.type} d="M7 3H17M12 3V21M7 21H17" />
          <path className={styles.draw} d="M1 23 3 16 17 2Q18 1 19 2L22 5Q23 6 22 7L8 21Z M14 5L19 10"
            fill="var(--surface)" />
        </svg>
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}
