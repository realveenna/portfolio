export type CursorColour = { colour: string; overlay: string | null };

export const defaultPalette: readonly CursorColour[] = [
  "#B8EBD8", "#BBA6ED", "#8BC9F4", "#EBAACB", "#E7CD96", "#A8B5F5",
].map(colour => ({ colour, overlay: null }));

// Larger scenes get progressively deeper shades of the six base colours.
export function cursorColour(palette: readonly CursorColour[], id: number): CursorColour {
  if (palette[id]) return palette[id];
  const base = defaultPalette[id % defaultPalette.length].colour;
  const shade = .92 ** Math.floor(id / defaultPalette.length);
  const colour = base.replace(/[0-9a-f]{2}/gi, pair =>
    Math.round(parseInt(pair, 16) * shade).toString(16).padStart(2, "0"));
  return { colour, overlay: null };
}

/** The identity lives on the tool layer, never the target being constructed. */
export function identifyCursor(layer: HTMLElement, pointer: HTMLElement, id: number,
  { colour, overlay }: CursorColour, labelled: boolean) {
  layer.style.setProperty("--tool-colour", colour);
  layer.style.setProperty("--indicator-colour", overlay ?? colour);
  const label = labelled && !pointer.querySelector("span") ? document.createElement("span") : null;
  if (label) {
    label.textContent = "Cursor " + (id + 1);
    pointer.append(label);
  }
  return () => {
    label?.remove();
    layer.style.removeProperty("--tool-colour");
    layer.style.removeProperty("--indicator-colour");
  };
}
