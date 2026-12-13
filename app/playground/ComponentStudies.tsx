import { ArrowUp } from "lucide-react";
import {
  Badge, Button, Card, Container, Divider, EditorialLabel, Grid, Input, Navigation, Stack, Typography,
} from "@/design-system/components";
import { PlateStudy } from "./PlateStudy";

const sections = [
  { label: "Composition", href: "#composition" },
  { label: "Cards", href: "#cards" },
  { label: "Fields", href: "#fields" },
];

const cards = [
  { variant: "plain", padding: "none", title: "Plain", text: "No fill or inset. Text aligns with the grid." },
  { variant: "outlined", padding: "sm", title: "Outlined", text: "A fine rule separates related details." },
  { variant: "raised", padding: "md", title: "Raised", text: "A soft shadow lifts the reading surface." },
] as const;

export function ComponentStudies() {
  return (
    <Container>
      <Stack gap="2xl">
        <Stack direction="row" wrap align="center" gap="sm" className="justify-between">
          <h2>Component library</h2>
          <Navigation aria-label="Component specimens" items={sections} />
        </Stack>

        <PlateStudy />
        <Divider />
        <Stack id="cards" tabIndex={-1} gap="lg">
          <EditorialLabel tone="mint">02 / Cards and badges</EditorialLabel>
          <Grid columns={3}>
            {cards.map(({ variant, padding, title, text }) => (
              <Card key={variant} variant={variant} padding={padding}>
                <Stack gap="sm">
                  <Typography as="h3" variant="heading">{title}</Typography>
                  <Typography className="text-secondary">{text}</Typography>
                  <Typography variant="caption" className="text-accent">Padding / {padding}</Typography>
                </Stack>
              </Card>
            ))}
          </Grid>
          <Stack direction="row" wrap gap="sm" align="center">
            <Badge>Draft</Badge>
            <Badge tone="info">In review</Badge>
            <Badge tone="success">Approved</Badge>
            <Badge tone="warning">Changes requested</Badge>
            <Badge tone="danger">Blocked</Badge>
          </Stack>
        </Stack>
        <Divider />
        <Stack id="fields" tabIndex={-1} gap="lg">
          <EditorialLabel tone="mint">03 / Input states</EditorialLabel>
          <Grid columns={3} className="items-start">
            <Input size="sm" label="Small · Title" placeholder="Add a title" hint="Try typing or tabbing through." />
            <Input label="Medium · Slug" defaultValue="Plate 01" readOnly
              error="Use lowercase letters, numbers and hyphens." hint="Read-only error example" />
            <Input size="lg" label="Large · Edition" disabled defaultValue="Unpublished" />
          </Grid>
          <Typography variant="caption" className="text-secondary">
            Compare all six button styles in Shape &amp; depth. Inspect the cover stroke in Motion.
          </Typography>
          <Button className="self-start" href="#specimens" variant="secondary" size="sm"
            leadingIcon={<ArrowUp />}>Back to categories</Button>
        </Stack>
      </Stack>
    </Container>
  );
}
