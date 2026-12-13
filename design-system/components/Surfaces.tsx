import type { ReactNode } from "react";
import { cn } from "../utilities/cn";
import type { Native } from "./types";

const surfaces = {
  plain: "bg-transparent",
  outlined: "border-(length:--border-width) border-border bg-surface",
  raised: "bg-surface shadow-lg",
};

const padding = { none: "p-0", sm: "p-md", md: "p-lg", lg: "p-xl" };

export type CardProps = Native<"div"> & {
  variant?: keyof typeof surfaces;
  padding?: keyof typeof padding;
};

export function Card({ variant = "outlined", padding: inset = "md", className, ...props }: CardProps) {
  return <div {...props} data-component="Card" data-variant={variant} className={cn(
    "min-w-0 rounded-md", surfaces[variant], padding[inset], className,
  )} />;
}

export type DividerProps = Native<"hr"> & {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
};

export function Divider({ orientation = "horizontal", decorative, className, ...props }: DividerProps) {
  return (
    <hr {...props} data-component="Divider" aria-hidden={decorative ?? props["aria-hidden"]}
      aria-orientation={orientation} className={cn(
        "shrink-0 border-0 border-border",
        orientation === "vertical"
          ? "h-auto self-stretch border-s-(length:--border-width)"
          : "w-full border-t-(length:--border-width)",
        className,
      )} />
  );
}

const ratios = {
  natural: "aspect-auto",
  landscape: "aspect-video",
  portrait: "aspect-[4/5]",
  square: "aspect-square",
};

export type MediaFrameProps = Native<"figure"> & {
  ratio?: keyof typeof ratios;
  fit?: "cover" | "contain";
  caption?: ReactNode;
};

export function MediaFrame({
  ratio = "natural", fit = "cover", caption, children, className, ...props
}: MediaFrameProps) {
  return (
    <figure {...props} data-component="MediaFrame" className={cn("min-w-0", className)}>
      <div data-media="" className={cn(
        "relative overflow-hidden rounded-md bg-muted", ratios[ratio],
        ratio !== "natural" && "[&>*]:size-full",
        fit === "cover" ? "[&>*]:object-cover" : "[&>*]:object-contain",
      )}>
        {children}
      </div>
      {caption != null && (
        <figcaption data-caption="" className="mt-sm font-technical text-caption text-secondary wrap-anywhere">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
