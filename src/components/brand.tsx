"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import "./brand.css";

const open =
  "M28.157 19.5C32.318 19.5 33.226 25.59 31.25 34 29.274 42.41 25.503 48.5 21.343 48.5 17.183 48.5 16.274 42.41 18.25 34 20.226 25.59 23.997 19.5 28.157 19.5Z";
const closed =
  "M24.25 37.3C28.25 37.3 31.45 33.8 32.45 35.7 33.55 37.8 29.15 41.7 24.25 41.7 19.35 41.7 14.95 37.8 16.05 35.7 17.05 33.8 20.25 37.3 24.25 37.3Z";
const motions = ["blink", "hop", "wink"] as const;

function Eye({ right = false }: { right?: boolean }) {
  return (
    <path d={open} transform={right ? "translate(22.5 0)" : undefined}>
      <animate
        className="blink"
        attributeName="d"
        begin="indefinite"
        dur="800ms"
        values={[
          open,
          closed,
          closed,
          open,
          open,
          closed,
          closed,
          open,
          open,
        ].join(";")}
        keyTimes="0;0.115;0.185;0.37;0.535;0.635;0.7;0.92;1"
        calcMode="spline"
        keySplines=".42 0 .78 .65;0 0 1 1;.18 .64 .3 1;0 0 1 1;.4 0 .73 .65;0 0 1 1;.15 .58 .27 1;0 0 1 1"
      />
      {right && (
        <animate
          className="wink"
          attributeName="d"
          begin="indefinite"
          dur="540ms"
          values={[open, open, closed, closed, open].join(";")}
          keyTimes="0;0.15;0.34;0.59;1"
        />
      )}
    </path>
  );
}

function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Brand() {
  const maskId = useId();
  const gaze = useRef<SVGGElement>(null);
  const next = useRef(0);
  const busyUntil = useRef(0);

  function greet(link: HTMLAnchorElement) {
    const now = performance.now();
    if (!motionAllowed() || now < busyUntil.current) return;
    const motion = motions[next.current];
    next.current = (next.current + 1) % motions.length;
    busyUntil.current = now + (motion === "blink" ? 800 : 650);
    link.dataset.motion = motion;
    for (const animation of link.querySelectorAll<SVGAnimateElement>(
      "animate." + motion,
    )) {
      animation.beginElement?.();
    }
  }

  return (
    <Link
      className="brand"
      href="/#top"
      aria-label="Milbo home"
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") greet(e.currentTarget);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") greet(e.currentTarget);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) greet(e.currentTarget);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" || !motionAllowed() || !gaze.current)
          return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
        gaze.current.style.translate = x + "px " + y + "px";
      }}
      onPointerLeave={() => gaze.current?.style.removeProperty("translate")}
    >
      <svg aria-hidden="true" viewBox="0 0 320 99" fill="currentColor">
        <path d="M0 87V41A11 11 0 0 1 21 36C29 27 46 26 55 38C68 22 103 26 103 56V87A11 11 0 0 1 81 87V59C81 45 62.5 45 62.5 59V87A11 11 0 0 1 40.5 87V59C40.5 45 22 45 22 59V87A11 11 0 0 1 0 87Z" />
        <rect x="111" y="30" width="22" height="68" rx="11" />
        <path d="M125.42 0C132.14 0 134.484 5.04 132.5 12 130.516 18.96 125.3 24 118.58 24 111.86 24 109.516 18.96 111.5 12 113.484 5.04 118.7 0 125.42 0Z" />
        <rect x="141" y="0" width="22" height="98" rx="11" />
        <path
          fillRule="evenodd"
          d="M171 11A11 11 0 0 1 193 11V36C198 31 204 29 212 29C230 29 242 44 242 63C242 84 228 99 207 99C185 99 171 85 171 64ZM208.66 48C217.62 48 221.753 54.72 220.5 64 219.247 73.28 213.3 80 204.34 80 195.38 80 191.247 73.28 192.5 64 193.753 54.72 199.7 48 208.66 48Z"
        />
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="-1"
            y="-1"
            width="74"
            height="72"
          >
            <rect x="-1" y="-1" width="74" height="72" fill="white" />
            <g ref={gaze} className="brand-gaze" fill="black">
              <Eye />
              <Eye right />
            </g>
          </mask>
        </defs>
        <g transform="translate(248 29)">
          <g className="brand-face">
            <path
              d="M0 35C0 14 14 0 36 0C58 0 72 14 72 35S58 70 36 70S0 56 0 35Z"
              mask={`url(#${maskId})`}
            />
          </g>
        </g>
      </svg>
    </Link>
  );
}
