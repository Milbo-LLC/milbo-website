"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Volume2, VolumeX } from "lucide-react";

function reflect(event: PointerEvent<Element>) {
  if (
    event.pointerType !== "mouse" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const link = event.currentTarget;
  const matrix = link.querySelector<SVGGElement>(".cap")?.getScreenCTM();
  const gradient = link.parentElement?.querySelector("radialGradient");
  if (!matrix || !gradient) return;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  gradient.setAttribute("cx", String(point.x));
  gradient.setAttribute("cy", String(point.y));
}

// A short percussive burst, enabled only by an explicit user gesture.
function clickSound(context: AudioContext) {
  const length = Math.floor(context.sampleRate * 0.04);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++)
    samples[i] = (Math.random() - 0.5) * 0.24 * Math.exp((-i * 7) / length);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.frequency.value = 1900;
  source.connect(filter).connect(context.destination);
  source.start();
}

function pressKey(event: MouseEvent<Element>) {
  // Fall back to the native link for modified clicks and reduced motion.
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  const link = event.currentTarget;
  const href = link.getAttribute("href");
  const cap = link.querySelector(".cap");
  if (!href || !cap?.animate) return;

  event.preventDefault();
  if (link.hasAttribute("data-pressing")) return;
  link.setAttribute("data-pressing", "");
  const press = cap.animate(
    [
      { transform: getComputedStyle(cap).transform, easing: "ease-out" },
      { transform: "translateY(16px)", offset: 0.28, easing: "ease-in" },
      {
        transform: "translateY(16px)",
        offset: 0.38,
        easing: "cubic-bezier(.18,.85,.32,1.32)",
      },
      { transform: "translateY(0)" },
    ],
    230,
  );

  const follow = () => {
    link.removeAttribute("data-pressing");
    if (link.isConnected) window.open(href, "_blank", "noopener,noreferrer");
  };
  press.finished.then(follow, follow);
}

const colors = {
  moola: ["#507a60", "#234e3c", "#133d30", "#37624c", "#0d3128", "#163e31"],
  chimebar: ["#393d4a", "#141723", "#12141d", "#454855", "#10111b", "#242731"],
};

function Keycap({
  id,
  x,
  y,
}: {
  id: keyof typeof colors;
  x: number;
  y: number;
}) {
  const [light, dark, side, edge, base, shade] = colors[id];
  const transform = "matrix(.9 .52 -.9 .52 0 0)";
  const shape = "#" + id + "-shape";
  const domain = id === "moola" ? "moola.so" : "chimebar.com";
  const labelWidth = id === "moola" ? 144 : 198;
  const name = id === "moola" ? "Moola" : "Chimebar";
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={id + "-top"} x2="1" y2="0.9">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient
          id={id + "-glint"}
          gradientUnits="userSpaceOnUse"
          r="110"
        >
          <stop stopColor="white" stopOpacity=".2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-wall"}>
          <stop stopColor={edge} />
          <stop offset=".14" stopColor={side} />
          <stop offset=".43" stopColor={side} />
          <stop offset=".51" stopColor={edge} />
          <stop offset=".62" stopColor={base} />
          <stop offset=".92" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <g id={id + "-shape"}>
          <rect
            x="-91"
            y="-91"
            width="182"
            height="182"
            rx="43"
            transform={transform}
          />
        </g>
      </defs>
      <use
        href={shape}
        y="64"
        x="5"
        filter="url(#soft)"
        opacity=".26"
        fill={base}
      />
      <use href={shape} y="50" filter="url(#near)" opacity=".38" fill={base} />
      <a
        className="product-key"
        data-action="key"
        data-product={id}
        href={`https://${domain}/`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${name} at ${domain} (opens in a new tab)`}
        onPointerMove={reflect}
        onClick={pressKey}
      >
        <g className="key-body">
          <use className="key-ring" href={shape} y="44" />
          <use href={shape} y="43" fill={base} />
          <use href={shape} y="40" fill={edge} />
          <use href={shape} y="38" fill={base} />
          <g fill={`url(#${id}-wall)`}>
            <use href={shape} y="34" />
            <path d="M-141.13 16H141.13V34H-141.13Z" />
          </g>
          <g className="cap">
            <g fill={`url(#${id}-wall)`}>
              <use href={shape} y="22" />
              <path d="M-141.13 0H141.13V22H-141.13Z" />
            </g>
            <use href={shape} y="2" fill={shade} />
            <use
              href={shape}
              fill={`url(#${id}-top)`}
              stroke="#fff"
              strokeOpacity=".39"
              strokeWidth="1.35"
            />
            <use className="glint" href={shape} fill={`url(#${id}-glint)`} />
            <g transform={transform}>
              {id === "moola" ? (
                <image
                  href="/squirrel.svg"
                  x="-50"
                  y="-59"
                  width="100"
                  height="118"
                />
              ) : (
                <image
                  href="/chimebar.svg"
                  x="-64"
                  y="-64"
                  width="128"
                  height="128"
                />
              )}
            </g>
          </g>
        </g>
        {/* Keep the resting footprint clickable as the whole key lifts. */}
        <use href={shape} fill="transparent" />
        <use href={shape} y="43" fill="transparent" />
        <g
          className="key-hint"
          transform={
            id === "moola" ? "translate(-21 172)" : "translate(10 -121)"
          }
        >
          <rect
            x={-labelWidth / 2}
            y="-25"
            width={labelWidth}
            height="38"
            rx="19"
            fill="var(--paper)"
          />
          <text x="-10" textAnchor="middle">
            {domain}
          </text>
          <path
            d="M0 0 12 -12 M1 -12H12V-1"
            transform={`translate(${labelWidth / 2 - 29} -1)`}
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        </g>
      </a>
    </g>
  );
}

const moolaTrace = "M126 176.8 36 228.8Q0 249.6 36 270.4L72 291.2";
const chimebarTrace = "M522 239.2 594 197.6";

export function Keys() {
  const audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  function toggleSound() {
    if (!sound) {
      if (!window.AudioContext) return;
      audio.current ??= new AudioContext();
      void audio.current.resume();
      clickSound(audio.current);
    }
    setSound(!sound);
  }
  return (
    <div className="key-scene">
      <svg
        onClick={(e) => {
          if (
            sound &&
            audio.current &&
            (e.target as Element).closest(".product-key")
          )
            clickSound(audio.current);
        }}
        className="keys"
        viewBox="0 0 620 420"
        role="group"
        aria-label="Product websites"
      >
        <defs>
          <pattern
            id="grid"
            width="72"
            height="41.6"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0 72 41.6M72 0 0 41.6"
              fill="none"
              stroke="#827968"
              strokeWidth=".72"
              opacity=".31"
            />
          </pattern>
          <filter id="soft" x="-60%" y="-90%" width="220%" height="280%">
            <feGaussianBlur stdDeviation="17" />
          </filter>
          <filter id="near" x="-30%" y="-40%" width="160%" height="190%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <radialGradient id="fade">
            <stop offset=".49" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="mask">
            <ellipse cx="310" cy="210" rx="346" ry="220" fill="url(#fade)" />
          </mask>
          <path
            id="cross"
            d="M-5 0H5M0-5V5"
            stroke="#786f63"
            strokeWidth="1.25"
          />
          <g id="port">
            <ellipse rx="12" ry="7" stroke="#e95425" fill="#faf8f4" />
            <ellipse rx="6" ry="3.6" fill="#e95425" />
          </g>
        </defs>
        <rect width="620" height="420" fill="url(#grid)" mask="url(#mask)" />
        <g
          className="wire"
          stroke="#e95425"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path
            d="M72 291.2 144 332.8Q180 353.6 216 332.8L468 187.2Q504 166.4 468 145.6L396 104Q360 83.2 324 104L216 166.4"
            strokeDasharray="5 7"
          />
          <path d="M216 166.4 432 291.2" />
          <path d={moolaTrace} />
          <path d={chimebarTrace} />
        </g>
        <use href="#cross" x="108" y="62.4" />
        <use href="#cross" x="504" y="83.2" />
        <use href="#cross" x="288" y="374.4" />
        <use href="#cross" x="540" y="353.6" />
        <use href="#port" x="72" y="291.2" />
        <use href="#port" x="594" y="197.6" />
        {/* Only the exposed ends of the two existing traces carry a pulse. */}
        <g aria-hidden="true" className="traces" fill="none" stroke="#ed5024">
          <g className="trace-moola">
            <path pathLength="1" d={moolaTrace} />
            <ellipse cx="72" cy="291.2" rx="12" ry="7" />
          </g>
          <g className="trace-chimebar">
            <path pathLength="1" d={chimebarTrace} />
            <ellipse cx="594" cy="197.6" rx="12" ry="7" />
          </g>
        </g>
        <Keycap x={189} y={115} id="moola" />
        <Keycap x={425} y={245} id="chimebar" />
      </svg>
      <button
        className="sound"
        type="button"
        aria-label="Key sounds"
        title="Key sounds"
        aria-pressed={sound}
        onClick={toggleSound}
      >
        {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
    </div>
  );
}
