import type { CSSProperties, Ref } from "react";
import { Button, IconButton, Input, Navigation, Typography } from "../design-system/components";

// These examples are type-checked by tsc, never rendered.
export function checkControls(button: Ref<HTMLButtonElement>, link: Ref<HTMLAnchorElement>, style: CSSProperties) {
  return (
    <>
      <Button ref={button} style={style}>Save</Button>
      <Button ref={link} href="#start" variant="signature" landing style={{ "--button-chamfer": "1rem" }}>
        Start
      </Button>
      <IconButton icon={<svg />} aria-label="Close" />
      <Typography as="h2" variant="display">Heading</Typography>
      {/* @ts-expect-error Signature treatment needs an explicit landing context. */}
      <Button variant="signature">Save</Button>
      {/* @ts-expect-error A link cannot submit a form. */}
      <Button href="#start" type="submit">Start</Button>
      {/* @ts-expect-error The link must expose an anchor ref. */}
      <Button href="#start" ref={button}>Start</Button>
      {/* @ts-expect-error Icon controls require a name. */}
      <IconButton icon={<svg />} />
      {/* @ts-expect-error A placeholder does not replace a label. */}
      <Input placeholder="Title" />
      {/* @ts-expect-error Name the navigation landmark. */}
      <Navigation items={[]} />
    </>
  );
}
