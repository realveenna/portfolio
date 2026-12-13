"use client";

import { useLayoutEffect, useRef } from "react";
import { chamferPath } from "../utilities/chamfer";

export function SignatureBorder() {
  const perimeter = useRef<SVGSVGElement>(null);
  const measure = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const svg = perimeter.current!;
    const probe = measure.current!;
    const paths = svg.querySelectorAll("path");

    function update() {
      // Resolved CSS sizes stay in the path's coordinate space even inside a scaled parent.
      const box = getComputedStyle(svg);
      const tokens = getComputedStyle(probe);
      const d = chamferPath(
        parseFloat(box.width), parseFloat(box.height), parseFloat(tokens.width), parseFloat(tokens.height)
      );
      if (d && d !== paths[0].getAttribute("d")) paths.forEach(path => path.setAttribute("d", d));
    }

    // Observe resolved token lengths too, even when the label stays the same size.
    const observer = new ResizeObserver(update);
    observer.observe(svg);
    observer.observe(probe);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span ref={measure} data-measure="" aria-hidden="true" />
      <svg ref={perimeter} data-perimeter="" aria-hidden="true" focusable="false">
        <path data-border="" pathLength="100" />
        <path data-signal="" pathLength="100" />
      </svg>
    </>
  );
}
