"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import {
  Button, Divider, EditorialLabel, Grid, IconButton, MediaFrame, Stack, Typography,
} from "@/design-system/components";

const plates = [
  { title: "Orbit", turn: 2, description: "A broad loop of interlocking violet ellipses." },
  { title: "Fold", turn: 4, description: "Two loops of fine lines intersect at the centre." },
  { title: "Drift", turn: 0.65, description: "A tilted ribbon stretches across the frame." },
];

export function PlateStudy() {
  const [index, setIndex] = useState(0);
  const plate = plates[index];

  return (
    <Grid id="composition" tabIndex={-1} className="items-center lg:grid-cols-[2fr_3fr]">
      <Stack align="start" gap="lg">
        <EditorialLabel tone="mint">01 / Composition</EditorialLabel>
        <Typography as="h3" variant="display">Line studies</Typography>
        <Typography className="text-secondary max-w-prose">
          One ellipse, repeated at different angles. Change the plate to see how the lines gather and open up.
        </Typography>
        <Stack direction="row" align="center" wrap gap="sm">
          <Button onClick={() => setIndex((index + 1) % plates.length)}
            trailingIcon={<ArrowRight />}>Next plate</Button>
          <Divider decorative orientation="vertical" className="mx-xs" />
          <IconButton aria-label="Previous plate" icon={<ArrowLeft />}
            onClick={() => setIndex((index + plates.length - 1) % plates.length)} />
        </Stack>
      </Stack>
      <MediaFrame ratio="landscape" caption={
        <span aria-live="polite" aria-atomic="true">
          Fig. 0{index + 1} / {plate.title} · {plate.turn}° per line
        </span>
      }>
        <svg viewBox="0 0 640 360" role="img" aria-label={plate.description}
          className="bg-[radial-gradient(ellipse_at_center,var(--muted),var(--surface))]">
          <g fill="none" stroke="var(--accent)" strokeWidth="1.3">
            {Array.from({ length: 80 }, (_, i) => (
              <ellipse key={i} cx="320" cy="180" rx="168" ry="76"
                opacity={0.35 + i / 130}
                transform={`translate(${(i - 40) * 3.5} 0) rotate(${i * plate.turn - 45} 320 180)`} />
            ))}
          </g>
          <path d="M20 36V20H36 M604 340H620V324" stroke="var(--mint)" strokeWidth="2" fill="none" />
        </svg>
      </MediaFrame>
    </Grid>
  );
}
