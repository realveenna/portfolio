import { cloneElement, type ReactElement, type ReactNode } from "react";
import { cn } from "../utilities/cn";
import { SignatureBorder } from "./SignatureBorder";
import type { Native } from "./types";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "editorial" | "signature";

type ControlProps = {
  size?: ButtonSize;
  disabled?: boolean;
  constructing?: boolean;
} & (
  | (Omit<Native<"button">, "children"> & { href?: never })
  | (Omit<Native<"a">, "children" | "type"> & { href: string; type?: never })
);

type Direction = "right" | "up-right" | "down";
type Icon = ReactElement<Record<string, unknown>>;

export type ButtonProps = ControlProps & {
  children: ReactNode;
  leadingIcon?: Icon;
  trailingIcon?: Icon;
  direction?: Direction;
} & (
  | { variant: "signature"; landing: true }
  | { variant?: Exclude<ButtonVariant, "signature">; landing?: never }
);

export type IconButtonProps = ControlProps & {
  "aria-label": string;
  icon: Icon;
  children?: never;
};

function decorativeIcon(icon: Icon, position: "leading" | "trailing", direction?: Direction) {
  return cloneElement(icon, {
    "aria-hidden": true,
    focusable: false,
    "data-icon": position,
    "data-direction": direction,
  });
}

function Control({
  variant, size = "md", className, disabled, constructing, children, ...native
}: ControlProps & { variant: ButtonVariant | "icon"; children: ReactNode }) {
  const unavailable = disabled || constructing ||
    native["aria-disabled"] === true || native["aria-disabled"] === "true";
  const attributes = {
    className: cn("ds-button", className),
    "data-component": variant === "icon" ? "IconButton" : "Button",
    "data-variant": variant,
    "data-size": size,
    "data-constructing": constructing ? "" : undefined,
  };

  if (native.href !== undefined) {
    if (unavailable) {
      // Anchors lack native disabled behaviour. Keep the name and ref but no activation handlers.
      const passive = Object.fromEntries(
        Object.entries(native).filter(([key]) => !key.startsWith("on"))
      );
      return (
        <a {...passive} {...attributes} href={undefined} tabIndex={undefined}
          role="link" aria-disabled="true" inert={constructing || native.inert}>
          {children}
        </a>
      );
    }
    return <a {...native} {...attributes}>{children}</a>;
  }

  return (
    <button {...native} {...attributes} type={native.type ?? "button"} disabled={unavailable}>
      {children}
    </button>
  );
}

export function Button({
  variant = "primary", landing, leadingIcon, trailingIcon, direction, children, ...props
}: ButtonProps) {
  return (
    <Control {...props} variant={variant}>
      {variant === "signature" && landing && <SignatureBorder />}
      {variant === "secondary" && <span data-outline="" aria-hidden="true" />}
      {leadingIcon && decorativeIcon(leadingIcon, "leading")}
      <span data-label="">{children}</span>
      {trailingIcon && decorativeIcon(trailingIcon, "trailing", direction)}
    </Control>
  );
}

export function IconButton({ icon, ...props }: IconButtonProps) {
  return <Control {...props} variant="icon">{decorativeIcon(icon, "leading")}</Control>;
}
