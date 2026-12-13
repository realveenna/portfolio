import { cn } from "../utilities/cn";
import type { Native } from "./types";
import { Button } from "./Button";

export type NavigationProps = Omit<Native<"nav">, "children"> & {
  "aria-label": string;
  items: readonly { href: string; label: string }[];
  currentHref?: string;
  direction?: "row" | "column";
};

export function Navigation({
  items, currentHref, direction = "row", className, ...props
}: NavigationProps) {
  return (
    <nav {...props} data-component="Navigation" className={cn("min-w-0", className)}>
      <ul className={cn("flex gap-x-lg gap-y-xs", direction === "row" ? "flex-wrap" : "flex-col")}>
        {items.map(({ href, label }) => (
          <li key={href} className="min-w-0">
            <Button variant="editorial" href={href} size="sm"
              aria-current={href === currentHref ? (href.startsWith("#") ? "location" : "page") : undefined}
              className="aria-[current]:text-mint">
              {label}
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
