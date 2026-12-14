"use client";
import { useEffect, useState } from "react";

export function ProductNav() {
  const [moola, setMoola] = useState(false);
  useEffect(() => {
    const section = document.getElementById("moola")!;
    const observer = new IntersectionObserver(
      ([entry]) => setMoola(entry.intersectionRatio >= 0.5),
      { threshold: [0.5] },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  return (
    <nav aria-label="Products">
      <a href="#north-star" aria-current={moola ? undefined : "location"}>
        North Star
      </a>
      <a href="#moola" aria-current={moola ? "location" : undefined}>
        Moola
      </a>
    </nav>
  );
}
