import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Custom text sizes would otherwise be treated as text colours.
const merge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "heading", "body", "label", "caption"],
      spacing: ["xs", "sm", "md", "lg", "xl", "2xl", "control"],
      container: ["page"],
      ease: ["standard"],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}
