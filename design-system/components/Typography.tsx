import { createElement } from "react";
import { cn } from "../utilities/cn";
import type { Native } from "./types";

const roles = {
  display: "font-heading text-display font-medium",
  heading: "font-heading text-heading font-medium",
  body: "font-body text-body",
  signature: "font-signature text-display font-normal tracking-normal",
  label: "font-technical text-label tracking-normal",
  caption: "font-technical text-caption tracking-normal",
};

type TextElement = "p" | "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export type TypographyProps = {
  [Tag in TextElement]: Native<Tag> & (Tag extends "p" ? { as?: Tag } : { as: Tag });
}[TextElement] & { variant?: keyof typeof roles };

export function Typography({ as = "p", variant = "body", className, ...props }: TypographyProps) {
  return createElement(as, {
    ...props,
    "data-component": "Typography",
    className: cn("wrap-anywhere", roles[variant], className),
  });
}

export type EditorialLabelProps = Native<"span"> & {
  tone?: "muted" | "accent" | "mint";
};

const inks = { muted: "text-secondary", accent: "text-accent", mint: "text-mint" };

export function EditorialLabel({ tone = "muted", className, ...props }: EditorialLabelProps) {
  return <span {...props} data-component="EditorialLabel" className={cn(
    "font-technical text-caption uppercase tracking-widest wrap-anywhere", inks[tone], className,
  )} />;
}

const badgeColours = {
  neutral: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
};

export type BadgeProps = Native<"span"> & { tone?: keyof typeof badgeColours };

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} data-component="Badge" className={cn(
    "inline-block max-w-full rounded-full border-(length:--border-width) border-current px-sm py-xs",
    "font-technical text-caption tracking-normal wrap-anywhere", badgeColours[tone], className,
  )} />;
}
