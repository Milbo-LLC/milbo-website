"use client";

import { useEffect, useRef, useState } from "react";
import { mountPlaces, places } from "./places-scene";

const copy = [
  {
    tab: "Festivals",
    title: "Three stages. One group.",
    body: "Split up for different sets and meet back at the tents. Everyone in your group stays one glance away.",
  },
  {
    tab: "Concerts",
    title: "Lost them in the pit?",
    body: "When the crowd surges and the lights go down, the arrow keeps pointing to Theo.",
  },
  {
    tab: "Theme parks",
    title: "Ride what you want.",
    body: "Split up for the coaster and the wheel. North Star shows the way back to whoever's waiting in line.",
  },
  {
    tab: "Game day",
    title: "Section 112. Or was it 121?",
    body: "Find your seats, the snack run, and the friend who went the wrong way at halftime.",
  },
  {
    tab: "Just because",
    title: "No plan required.",
    body: "Night hikes, beach days, the long way home. Wherever your people wander, you'll know which way they went.",
  },
];

function reading(index: number) {
  const place = places[index];
  const dx = place.friend.x - place.you.x;
  const dy = place.friend.y - place.you.y;
  return {
    bearing: ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360,
    meters: Math.round(Math.hypot(dx, dy) * place.metersPerUnit),
  };
}

export function Places() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountPlaces>>(null);
  const [progress, setProgress] = useState(0);
  const active = Math.min(copy.length - 1, Math.round(progress));
  const place = places[active];
  const { bearing, meters } = reading(active);

  useEffect(() => {
    const controller = new AbortController();
    scene.current = mountPlaces(canvas.current!, controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    scene.current?.update(progress);
  }, [progress]);

  useEffect(() => {
    const element = section.current!;
    function scroll() {
      const distance = element.offsetHeight - window.innerHeight;
      if (distance < 50) return;
      const ratio = (window.scrollY - element.offsetTop) / distance;
      setProgress(Math.min(1, Math.max(0, ratio)) * (copy.length - 1));
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);

  function jump(index: number) {
    const element = section.current!;
    const distance = element.offsetHeight - window.innerHeight;
    if (distance < 50) {
      setProgress(index);
      return;
    }
    window.scrollTo({
      top: element.offsetTop + (distance * index) / (copy.length - 1),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  return (
    <section
      id="places"
      ref={section}
      className="places"
      aria-labelledby="places-title"
      style={{ "--accent": place.accent } as React.CSSProperties}
    >
      <div className="places-stage">
        <canvas ref={canvas} className="places-field" aria-hidden />
        <h2 id="places-title" className="sr-only">
          Wherever you gather
        </h2>
        <div className="places-copy" key={active}>
          <span className="eyebrow">
            {String(active + 1).padStart(2, "0")} / 05 — Wherever you gather
          </span>
          <h3>{copy[active].title}</h3>
          <p>{copy[active].body}</p>
        </div>
        <div className="places-compass" aria-hidden>
          <svg viewBox="-60 -60 120 120">
            <circle r="56" className="rim" />
            {Array.from({ length: 36 }, (_, tick) => (
              <line
                key={tick}
                y1={-50}
                y2={tick % 3 ? -46 : -42}
                transform={`rotate(${tick * 10})`}
              />
            ))}
            <g
              className="needle"
              style={{ transform: `rotate(${bearing}deg)` }}
            >
              <path d="M0 -34 L14 14 L0 6 L-14 14 Z" />
            </g>
          </svg>
          <dl>
            <div>
              <dt>FOLLOWING</dt>
              <dd>{place.friend.name}</dd>
            </div>
            <div>
              <dt>DISTANCE</dt>
              <dd>{meters} M</dd>
            </div>
            <div>
              <dt>BEARING</dt>
              <dd>{String(Math.round(bearing)).padStart(3, "0")}°</dd>
            </div>
          </dl>
        </div>
        <div className="places-tabs" role="group" aria-label="Places">
          {copy.map(({ tab }, index) => (
            <button
              key={tab}
              aria-current={index === active ? "step" : undefined}
              onClick={() => jump(index)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
