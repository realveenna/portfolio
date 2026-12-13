import { ArrowDown, MoveUpRight } from "lucide-react";
import { Button } from "@/design-system/components/Button";
import { CardStudy } from "@/features/construction/CardStudy";
import { CursorStudio } from "./CursorStudio";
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
      <CardStudy />
      <CursorStudio />
    </>
  );
}
