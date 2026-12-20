"use client";

import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Layers3,
  Rotate3D,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { Layer } from "../compass-model";
import type { mountDevice } from "./device-stage";

// Each point is on a component in the original, closed assembly (mm).
type Callout = [label: string, x: number, y: number, z: number];
const parts: {
  name: Layer;
  spec: string;
  title: string;
  body: string;
  callouts: Callout[];
}[] = [
  {
    name: "Lid",
    callouts: [
      ["Dial", 0, 0, 18.8],
      ["Latch", 0, -27, 17],
    ],
    spec: "Friction hinge",
    title: "Close it and go.",
    body: "The hinge holds the lid open while you check the arrow. Snap it shut to protect the glass in your pocket.",
  },
  {
    name: "Touchscreen",
    callouts: [
      ["Friend", -7.6, 13, 16.6],
      ["Distance", 8, -13, 16.6],
    ],
    spec: "1.8″ bonded display",
    title: "One glance in a crowd.",
    body: "Pick a friend by name. Follow the arrow, then watch the distance count down as you get closer.",
  },
  {
    name: "Front shell",
    callouts: [
      ["Hinge", 0, 28, 17],
      ["Antenna", 12, -6, 13],
    ],
    spec: "Antenna & hinge",
    title: "Under the rim.",
    body: "The shell holds the screen and hinge together. A flexible antenna fits just inside the rim to connect with other compasses.",
  },
  {
    name: "Circuit board",
    callouts: [
      ["Radio", 0, 0, 11.5],
      ["USB-C", 0, -23, 11],
    ],
    spec: "ESP32-C3 · 2.4 GHz",
    title: "How the group connects.",
    body: "The radio exchanges signals with other compasses. The processor updates the arrow and handles nudges between friends.",
  },
  {
    name: "Battery",
    callouts: [["500 mAh", 0, 0, 6.8]],
    spec: "500 mAh · USB-C",
    title: "Power in your pocket.",
    body: "The rechargeable cell sits flat under the circuit board. A mounting pad holds it in place as you move. Charge it through the USB-C port.",
  },
  {
    name: "Rear tray",
    callouts: [
      ["Speaker", -19, 0, 4.3],
      ["Motor", 19, 0, 5.2],
    ],
    spec: "Haptics & sound",
    title: "A nudge you can feel.",
    body: "A friend’s nudge triggers a vibration you can feel over the music. A tiny speaker adds a chirp. The power switch slides along the edge.",
  },
];
const number = (i: number) => String(i + 1).padStart(2, "0");
const directions: Record<string, [number, number]> = {
  ArrowLeft: [-22, 0],
  ArrowRight: [22, 0],
  ArrowUp: [0, -22],
  ArrowDown: [0, 22],
};

export function Device() {
  const marker = useId();
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<Awaited<ReturnType<typeof mountDevice>> | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const [loaded, setLoaded] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const [index, setIndex] = useState(-1);
  const [hover, setHover] = useState(-1);
  const [rotated, setRotated] = useState(false);
  const part = parts[index];
  const back = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const previous = useRef(-1);

  useEffect(() => {
    const root = host.current!;
    const controller = new AbortController();
    const { signal } = controller;
    function fallback() {
      if (signal.aborted) return;
      controller.abort();
      stage.current = null;
      setRotated(false);
      setLoaded("fallback");
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./device-stage")
          .then(async ({ mountDevice }) => {
            if (signal.aborted) return;
            const scene = await mountDevice(root, signal, fallback);
            if (signal.aborted) return;
            stage.current = scene;
            setLoaded("ready");
          })
          .catch(fallback);
      },
      { rootMargin: "450px" },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      controller.abort();
      stage.current = null;
    };
  }, []);
  useEffect(() => {
    stage.current?.select(part?.name ?? null);
  }, [part, loaded]);
  useEffect(() => {
    if (index < 0)
      list.current
        ?.querySelectorAll("button")
        [previous.current]?.focus({ preventScroll: true });
    else if (previous.current < 0) back.current?.focus({ preventScroll: true });
    previous.current = index;
  }, [index]);

  function select(next: number) {
    const section = host.current?.closest("section");
    if (section && section.getBoundingClientRect().top < -12)
      section.scrollIntoView({ block: "start" });
    setHover(-1);
    setRotated(false);
    setIndex(next);
  }
  function rotate(dx: number, dy: number) {
    setRotated(true);
    stage.current?.rotate(dx, dy);
  }
  return (
    <section className="device" id="device" aria-label="Inside North Star">
      <div className="device-inner">
        <div className="device-head" aria-live="polite" aria-atomic="true">
          <span className="eyebrow">
            {part
              ? number(index) + " / 06   ·   " + part.name
              : "The device   /   113 parts"}
          </span>
          <h2>
            {part ? (
              part.title
            ) : (
              <>
                Inside North <em>Star.</em>
              </>
            )}
          </h2>
        </div>
        <div className="workbench">
          <div className="blueprint" aria-hidden />
          <div
            className="device-model"
            ref={host}
            data-ready={loaded === "ready"}
          >
            {loaded !== "ready" && (
              <Image
                className="device-poster"
                src={`/north-star/parts/${index + 1}.webp`}
                fill
                unoptimized
                alt={part?.name ?? "Six layers of the North Star compass"}
              />
            )}
            {loaded === "ready" && (
              <div
                role="group"
                tabIndex={0}
                aria-label={
                  (part?.name ?? "Exploded compass") +
                  ". Drag or use arrow keys to rotate."
                }
                className="device-orbit"
                onPointerDown={(e) => {
                  if (e.button !== 0 || drag.current) return;
                  drag.current = {
                    id: e.pointerId,
                    x: e.clientX,
                    y: e.clientY,
                    moved: false,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const start = drag.current;
                  if (!start || e.pointerId !== start.id) return;
                  const x = e.clientX - start.x,
                    y = e.clientY - start.y;
                  if (!start.moved && Math.hypot(x, y) < 5) return;
                  start.moved = true;
                  rotate(x, y);
                  start.x = e.clientX;
                  start.y = e.clientY;
                }}
                onPointerUp={(e) => {
                  const start = drag.current;
                  if (!start || e.pointerId !== start.id) return;
                  drag.current = null;
                  if (!start.moved && !part) {
                    const hit = stage.current?.pick(e.clientX, e.clientY);
                    if (hit)
                      select(parts.findIndex((item) => item.name === hit));
                  }
                }}
                onLostPointerCapture={() => (drag.current = null)}
                onKeyDown={(e) => {
                  const delta = directions[e.key];
                  if (delta) {
                    e.preventDefault();
                    rotate(...delta);
                  }
                }}
              />
            )}
            <svg
              className="device-annotations"
              aria-hidden
              style={{
                display:
                  !part || rotated || loaded !== "ready" ? "none" : undefined,
              }}
            >
              <defs>
                <marker
                  id={marker}
                  markerWidth="12"
                  markerHeight="12"
                  refX="6"
                  refY="6"
                  markerUnits="userSpaceOnUse"
                >
                  <circle
                    cx="6"
                    cy="6"
                    r="4"
                    fill="#ffe0a2"
                    stroke="#321f12"
                    strokeWidth="2"
                  />
                </marker>
              </defs>
              {part?.callouts.map(([label, ...xyz], i) => {
                const x = i ? "81%" : "19%",
                  y = i ? "88%" : "12%";
                return (
                  <g key={label}>
                    <line
                      x1={x}
                      y1={y}
                      data-point={xyz.join(",")}
                      stroke="#ffd38d"
                      strokeWidth="1.25"
                      markerEnd={"url(#" + marker + ")"}
                    />
                    <svg x={x} y={y} overflow="visible" width="1" height="1">
                      <rect
                        x="-43"
                        y="-13"
                        width="86"
                        height="26"
                        fill="#1c120d"
                        stroke="#be904e"
                        rx="13"
                      />
                      <text textAnchor="middle" y="4">
                        {label}
                      </text>
                    </svg>
                  </g>
                );
              })}
            </svg>
            {parts.map(({ name }, i) => (
              <button
                key={name}
                data-pin=""
                data-active={hover === i || undefined}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(-1)}
                hidden={loaded !== "ready" || !!part || rotated}
                className={i < 3 ? "pin-left" : "pin-right"}
                onClick={() => select(i)}
                tabIndex={-1}
                aria-label={"Inspect " + name}
              >
                {number(i)}
              </button>
            ))}
          </div>
          {loaded === "ready" && (
            <div className="orbit-hint">
              <Rotate3D size={18} aria-hidden />
              Drag to rotate
              <button
                aria-label="Reset angle"
                onClick={() => {
                  setRotated(false);
                  stage.current?.select(part?.name ?? null);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          )}
        </div>
        <div className="device-details">
          {part ? (
            <div className="part-focus">
              <div key={part.name} aria-live="polite">
                <h3>{part.spec}</h3>
                <p>{part.body}</p>
              </div>
              <div className="part-controls">
                <button
                  className="ns-action"
                  ref={back}
                  onClick={() => select(-1)}
                >
                  <Layers3 size={17} />
                  All layers
                </button>
                <button
                  className="ns-action"
                  aria-label="Previous layer"
                  onClick={() =>
                    select((index + parts.length - 1) % parts.length)
                  }
                >
                  <ArrowLeft size={19} />
                </button>
                <button
                  className="ns-action ns-primary"
                  aria-label="Next layer"
                  onClick={() => select((index + 1) % parts.length)}
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <p>
                {loaded === "ready"
                  ? "Select a part on the compass or in the list."
                  : "Choose a layer to explore it up close."}
              </p>
              <div className="part-list" ref={list}>
                {parts.map((item, i) => (
                  <button
                    key={item.name}
                    data-active={hover === i || undefined}
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(-1)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(-1)}
                    onClick={() => select(i)}
                  >
                    <span>{number(i)}</span>
                    {item.name}
                    <small>{item.spec}</small>
                    <ChevronRight size={16} aria-hidden />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
