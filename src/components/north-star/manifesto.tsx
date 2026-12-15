"use client";

import { useEffect, useRef, useState } from "react";

const text =
  "Everyone has lost someone in a crowd. The text that never sends. The call you can't hear. The meeting spot nobody remembers. North Star is a small brass compass with one job: point to your people.";
const words = text.split(" ");

export function Manifesto() {
  const section = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(words.length);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = section.current!;
    function scroll() {
      const rect = element.getBoundingClientRect();
      const ratio = (window.innerHeight * 0.85 - rect.top) / (rect.height * 0.8);
      setLit(Math.round(Math.min(1, Math.max(0, ratio)) * words.length));
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

  return (
    <section ref={section} className="manifesto" aria-label="Why North Star">
      <p>
        {words.map((word, index) => (
          <span key={index} data-lit={index < lit || undefined}>
            {word}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
