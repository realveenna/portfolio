import type { ComponentPropsWithRef, CSSProperties, ElementType } from "react";

export type ComponentStyle = CSSProperties | (CSSProperties & {
  [name: `--${string}`]: string | number | undefined;
});

export type Native<Tag extends ElementType> = ComponentPropsWithRef<Tag> & {
  style?: ComponentStyle;
};
