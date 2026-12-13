import { ArrowDown, Crosshair, MoveUpRight } from "lucide-react";
import { Button } from "@/design-system/components/Button";
import { Portrait } from "./Portrait";
import styles from "./editorial.module.css";

export function Cover({ landing = false }: { landing?: boolean }) {
  return (
    <div className={styles.cover} id="cover" data-atmosphere="" data-landing={landing || undefined}>
      <div className={styles.spread}>
        <div className={styles.intro}>
          <p className={styles.edition}>Current edition / 2026</p>
          <h1>Behind <span>the code<span>.</span></span></h1>
          <p className={styles.dek}>
            A personal look at the software I build and the decisions that shape it.
          </p>
          <Button href={landing ? "/playground#specimens" : "#specimens"}
            variant="signature" landing size="lg" trailingIcon={landing ? <MoveUpRight /> : <ArrowDown />}
            direction={landing ? "up-right" : "down"}>
            {landing ? "View design studies" : "Explore specimens"}
          </Button>
        </div>
        <Portrait />
      </div>
    </div>
  );
}

export function CursorStudy() {
  return (
    <>
      <h2>Cursor states</h2>
      <p className="text-secondary">
        Choose a state to preview it on the grid. Your pointer stays native.
      </p>
      <fieldset className={styles.cursors}>
        <legend className="sr-only">Cursor preview</legend>
        {["Rest", "Moving", "Link", "Construction"].map((name, index) => (
          <label key={name}>
            <input type="radio" name="cursor" value={name} defaultChecked={index === 0} />
            {name}
          </label>
        ))}
        <div className={styles.stage} aria-hidden="true">
          <span className={styles.marker}>
            <MoveUpRight size={14} />
            <Crosshair size={18} />
          </span>
        </div>
      </fieldset>
      <p className="text-caption font-technical text-secondary">
        A small dot eases into place, opens on links and becomes a precise tool during construction.
      </p>
    </>
  );
}
