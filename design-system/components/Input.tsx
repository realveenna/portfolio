import { useId } from "react";
import { cn } from "../utilities/cn";
import type { Native } from "./types";

const heights = { sm: "min-h-control", md: "min-h-12", lg: "min-h-14" };

export type InputProps = Omit<Native<"input">, "size" | "type" | "children"> & {
  label: string;
  hint?: string;
  error?: string;
  size?: keyof typeof heights;
  type?: "text" | "password" | "email" | "search" | "tel" | "url" | "number";
};

export function Input({
  id, label, hint, error, size = "md", type = "text", className,
  "aria-describedby": describedBy, "aria-invalid": invalid, ...props
}: InputProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const descriptions = [describedBy, hint && fieldId + "-hint", error && fieldId + "-error"]
    .filter(Boolean).join(" ");

  return (
    <div data-component="Input" className="grid min-w-0 gap-sm">
      <label data-label="" htmlFor={fieldId} className="font-technical text-caption tracking-normal">
        {label}
      </label>
      <input {...props} id={fieldId} type={type} data-control="" data-size={size}
        aria-describedby={descriptions || undefined} aria-invalid={error ? true : invalid}
        className={cn(
          "min-w-0 w-full rounded-sm border-(length:--border-width) border-secondary bg-surface px-md py-xs",
          "font-body text-body text-foreground placeholder:text-secondary",
          "enabled:hover:border-accent focus-visible:border-focus aria-invalid:border-danger",
          "disabled:bg-muted disabled:text-secondary disabled:cursor-not-allowed",
          heights[size], className,
        )} />
      {hint && <span id={fieldId + "-hint"} className="text-caption text-secondary">{hint}</span>}
      {error && <span id={fieldId + "-error"} role="alert" className="text-caption text-danger">{error}</span>}
    </div>
  );
}
