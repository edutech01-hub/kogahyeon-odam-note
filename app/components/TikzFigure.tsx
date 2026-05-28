"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  tikz: string;
  className?: string;
}

export default function TikzFigure({ tikz, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !tikz) return;

    el.innerHTML = "";

    const script = document.createElement("script");
    script.type = "text/tikz";
    script.dataset.tikzLibraries = "calc";
    script.textContent = tikz;
    el.appendChild(script);

    // tikzjax processes script[type="text/tikz"] automatically on load.
    // If already loaded, manually trigger processing.
    const w = window as typeof window & { tikzjax?: { process: (el: Element) => void } };
    if (w.tikzjax) {
      w.tikzjax.process(el);
    }

    setRendered(true);
  }, [tikz]);

  return (
    <div
      ref={containerRef}
      className={className ?? "flex justify-center my-4"}
      data-rendered={rendered}
    />
  );
}
