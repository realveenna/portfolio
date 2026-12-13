import { cn } from "../utilities/cn";
import type { Native } from "./types";

const gaps = {
  none: "gap-0",
  xs: "gap-xs",
  sm: "gap-sm",
  md: "gap-md",
  lg: "gap-lg",
  xl: "gap-xl",
  "2xl": "gap-2xl",
};

type LayoutProps = Native<"div"> & { gap?: keyof typeof gaps };

export type StackProps = LayoutProps & {
  direction?: "row" | "column";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  wrap?: boolean;
};

const alignment = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

export function Stack({
  direction = "column", align = "stretch", wrap = false, gap = "md", className, ...props
}: StackProps) {
  return (
    <div {...props} data-component="Stack" className={cn(
      "flex min-w-0", direction === "row" ? "flex-row" : "flex-col",
      alignment[align], wrap && "flex-wrap", gaps[gap], className,
    )} />
  );
}

const tracks = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export type GridProps = LayoutProps & { columns?: keyof typeof tracks };

export function Grid({ columns = 2, gap = "lg", className, ...props }: GridProps) {
  return <div {...props} data-component="Grid"
    className={cn("grid min-w-0", tracks[columns], gaps[gap], className)} />;
}

const widths = { page: "max-w-page", reading: "max-w-prose", full: "max-w-full" };

export type ContainerProps = Native<"div"> & { width?: keyof typeof widths };

export function Container({ width = "page", className, ...props }: ContainerProps) {
  return <div {...props} data-component="Container"
    className={cn("mx-auto w-full", widths[width], className)} />;
}
