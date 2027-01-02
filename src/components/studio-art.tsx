"use client";

import { useEffect, useRef, useState } from "react";
import "./studio-art.css";

// Isometric drawings share the same projection as the product keys.
export function StudioArt({
  kind,
}: {
  kind: "Design" | "Software" | "Hardware";
}) {
  const plane = "matrix(.88 .5 -.88 .5 95 55)";
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className="studio-art"
      aria-label={`Animate ${kind.toLowerCase()} illustration`}
      data-active={hovered || playing}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onClick={(e) => {
        // Replay the detail even if the pointer is already resting on the drawing.
        for (const motion of e.currentTarget.getAnimations({ subtree: true })) {
          if (motion instanceof CSSAnimation) {
            motion.currentTime = 0;
            motion.play();
          }
        }
        if (hovered) return;
        setPlaying(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setPlaying(false), 1250);
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 190 130"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g strokeDasharray="3 5" opacity=".26">
          <path d="M4 22L180 122M186 22L10 122M4 48L136 123M186 48L54 123" />
        </g>
        {kind === "Design" ? (
          <>
            {[32, 16, 0].map((dy, i) => (
              <g
                className={
                  i === 2 ? "sheet-top" : i === 0 ? "sheet-base" : undefined
                }
                key={dy}
                transform={`translate(0 ${dy})`}
              >
                <g transform={plane}>
                  <rect
                    x="-39"
                    y="-39"
                    width="78"
                    height="78"
                    rx="9"
                    fill="var(--paper)"
                  />
                  {i === 2 && (
                    <>
                      <path d="M-38 -18H38 M-12 -17V37" />
                      <rect
                        x="-30"
                        y="-31"
                        width="7"
                        height="7"
                        fill="var(--accent)"
                        stroke="none"
                      />
                      <path
                        stroke="var(--accent)"
                        strokeWidth="4"
                        className="ink-line"
                        pathLength="1"
                        d="M0 18Q18 18 18 -1H30"
                      />
                      <circle cx="0" cy="18" r="4" />
                      <circle className="node" cx="30" cy="-1" r="4" />
                    </>
                  )}
                </g>
              </g>
            ))}
          </>
        ) : kind === "Software" ? (
          <>
            {[19, 0].map((dx) => (
              <g
                key={dx}
                className={dx ? "window-back" : "window-front"}
                transform={`translate(${dx} ${-dx * 0.48}) matrix(.9 .46 0 1 31 13)`}
              >
                <rect width="118" height="61" rx="6" fill="var(--paper)" />
                <path d="M0 14H118M9 7h1m5 0h1m5 0h1" />
                <path
                  className="bracket-left"
                  d="M45 25 30 37 45 49"
                  strokeWidth="3"
                />
                <path
                  className="bracket-right"
                  d="M77 25 92 37 77 49"
                  strokeWidth="3"
                />
                <path
                  className="ink-line"
                  pathLength="1"
                  d="M67 21 55 53"
                  stroke="var(--accent)"
                  strokeWidth="4"
                />
              </g>
            ))}
          </>
        ) : (
          <>
            <g transform="translate(0 12)">
              <g transform={plane}>
                <rect
                  x="-44"
                  y="-44"
                  width="88"
                  height="88"
                  rx="6"
                  fill="var(--paper)"
                />
                {Array.from({ length: 4 }, (_, i) => (
                  <g key={i} transform={`rotate(${i * 90})`}>
                    <circle className="node" cx="-36" cy="-36" r="3" />
                    <path
                      className="pins"
                      d="M-21 -41V-22 M-10 -41V-22 M0 -41V-22 M10 -41V-22 M21 -41V-22"
                    />
                  </g>
                ))}
                <rect
                  x="-24"
                  y="-24"
                  width="48"
                  height="48"
                  rx="4"
                  fill="currentColor"
                />
              </g>
            </g>
            <g className="chip" transform={plane}>
              <rect
                x="-24"
                y="-24"
                width="48"
                height="48"
                rx="4"
                fill="var(--paper)"
              />
              <path
                className="core"
                fill="var(--accent)"
                stroke="none"
                d="M-10-10H10V10H-10Z"
              />
              <rect
                className="signal"
                x="-10"
                y="-10"
                width="20"
                height="20"
                stroke="var(--accent)"
                strokeWidth="2"
                rx="1"
              />
            </g>
          </>
        )}
      </svg>
    </button>
  );
}
