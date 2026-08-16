import { useEffect, useRef, useState } from "react";

/**
 * Measures a container so SVG charts can be drawn at real pixel size
 * (keeps strokes and circles from stretching the way viewBox scaling does).
 */
export default function useElementWidth(fallback = 320) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect?.width;
      if (next) setWidth(next);
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
