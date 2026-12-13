import assert from "node:assert/strict";
import { test } from "node:test";
import { cn } from "../design-system/utilities/cn.ts";

test("composes arrays and conditional classes before merging overrides", () => {
  assert.equal(
    cn("flex p-2", [null, false, { hidden: false, "p-4": true }]),
    "flex p-4",
  );
});

test("limits overrides to the matching breakpoint and state", () => {
  assert.equal(cn("p-2 md:p-4", "md:p-6"), "p-2 md:p-6");
  assert.equal(
    cn("bg-surface hover:bg-muted", "hover:bg-accent"),
    "bg-surface hover:bg-accent",
  );
});

test("keeps semantic text colours independent of font sizes", () => {
  assert.equal(
    cn("text-display text-foreground", "text-label"),
    "text-foreground text-label",
  );
  assert.equal(
    cn("text-body text-secondary", "text-foreground"),
    "text-body text-foreground",
  );
});

test("changes semantic font roles independently of weight, colour and scale", () => {
  assert.equal(
    cn("font-signature text-display font-normal text-foreground", "font-technical text-mint text-caption"),
    "font-normal font-technical text-mint text-caption",
  );
  assert.equal(
    cn("font-body text-body text-accent", "font-heading text-mint font-medium"),
    "text-body font-heading text-mint font-medium",
  );
});

test("merges custom utilities with their built-in equivalents in either order", () => {
  for (const [custom, standard] of [
    ["p-sm", "p-4"],
    ["h-control", "h-10"],
    ["max-w-page", "max-w-lg"],
    ["ease-standard", "ease-in"],
    ["text-heading", "text-2xl"],
  ]) {
    assert.equal(cn(custom, standard), standard);
    assert.equal(cn(standard, custom), custom);
  }
});
