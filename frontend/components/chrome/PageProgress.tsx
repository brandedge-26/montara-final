"use client";

import { useEffect, useRef } from "react";

export function PageProgress() {
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max ? window.scrollY / max : 0;
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${ratio})`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="page-progress" aria-hidden="true">
      <span id="page-progress-fill" ref={fillRef} />
    </div>
  );
}
