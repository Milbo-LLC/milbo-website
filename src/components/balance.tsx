"use client";

import { useState } from "react";

const history = [
  259100, 268950, 266420, 279350, 276420, 283140, 292340, 285980, 298730,
  301890, 296400, 307800, 301900, 299820, 307190, 311440, 310100, 320600,
  314300, 323970, 319080, 328000, 330180, 326940, 339700, 336200, 346550,
];
const periods = { "3M": 7, "6M": 14, "1Y": 27 };
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function Balance() {
  const [period, setPeriod] = useState<keyof typeof periods>("1Y");
  const [exploring, setExploring] = useState(false);
  const values = history.slice(-periods[period]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const [sample, setSample] = useState<number | null>(null);
  function scrub(index: number) {
    setExploring(false);
    setSample(index);
  }
  const last = values.length - 1;
  const index = sample ?? last;
  const amount = values[index];
  const change = amount - values[0];
  const pointX = (index / last) * 360;
  const pointY = 101 - ((amount - low) / (high - low)) * 90;
  const label = index === last ? "Latest" : (last - index) * 2 + " weeks ago";
  const path = values
    .map((val, i) => {
      const x = (i / (values.length - 1)) * 360;
      const y = 101 - ((val - low) / (high - low)) * 90;
      return (i ? "L" : "M") + x + " " + y;
    })
    .join(" ");

  return (
    <div className="balance preview">
      <div className="balance-top">
        <span>
          Net worth <small>Sample</small>
        </span>
        <div role="group" aria-label="Sample net worth period">
          {(Object.keys(periods) as Array<keyof typeof periods>).map((key) => (
            <button
              key={key}
              type="button"
              data-action="period"
              aria-pressed={key === period}
              onClick={() => {
                setExploring(true);
                setPeriod(key);
                setSample(null);
              }}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
      <strong>{dollars.format(amount)}</strong>
      <p>
        {change > 0 ? "+" : ""}
        {dollars.format(change)} <span> · {label}</span>
      </p>
      <div className="chart">
        <svg viewBox="-6 0 372 116" aria-hidden="true">
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="#41a474" stopOpacity=".29" />
              <stop offset="1" stopColor="#41a474" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 20H360M0 56H360M0 92H360"
            stroke="#e3e9e5"
            strokeDasharray="3 4"
          />
          <g key={period} className={exploring ? "plot" : undefined}>
            <path d={path + " V116H0Z"} fill="url(#fill)" />
            <path
              d={path}
              stroke="currentColor"
              fill="none"
              strokeWidth="3"
              strokeLinejoin="round"
              pathLength="1"
            />
          </g>
          <path
            d={`M${pointX} ${pointY}V116`}
            stroke="currentColor"
            opacity=".4"
            strokeDasharray="3 3"
          />
          {exploring && (
            <circle
              key={"ping-" + period}
              className="chart-ping"
              cx={pointX}
              cy={pointY}
              r="5"
              fill="none"
              stroke="currentColor"
            />
          )}
          <circle cx={pointX} cy={pointY} r="5" fill="currentColor" />
        </svg>
        <input
          type="range"
          aria-label="Explore sample net worth"
          aria-valuetext={label + ", " + dollars.format(amount)}
          min={0}
          max={last}
          value={index}
          onChange={(e) => scrub(e.target.valueAsNumber)}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || e.buttons) return;
            const rect = e.currentTarget.getBoundingClientRect();
            scrub(
              Math.round(
                Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) *
                  last,
              ),
            );
          }}
          onPointerLeave={(e) => {
            if (
              e.pointerType === "mouse" &&
              !e.currentTarget.matches(":focus-visible")
            )
              setSample(null);
          }}
        />
      </div>
    </div>
  );
}
