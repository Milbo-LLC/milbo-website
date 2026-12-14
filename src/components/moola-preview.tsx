"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const history = [
  48220, 51010, 50220, 54430, 52210, 56850, 58420, 57210, 62400, 64030, 62920,
  68000, 70110, 74820,
];
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
function point(progress: number) {
  const offset = progress * (history.length - 1);
  const index = Math.min(Math.floor(offset), history.length - 2);
  const value =
    history[index] + (history[index + 1] - history[index]) * (offset - index);
  return { value, x: progress * 600, y: 148 - (value - history[0]) * 0.005 };
}
const points = history.map((_, index) => point(index / (history.length - 1)));

export function MoolaPreview() {
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const current = point(progress);
  const path = points
    .filter((sample) => sample.x < current.x)
    .concat(current)
    .map(({ x, y }, index) => (index ? "L" : "M") + x + " " + y)
    .join(" ");
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function stop() {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }
  function play() {
    if (playing) {
      stop();
      return;
    }
    const start = performance.now();
    const from = progress === 1 ? 0 : progress;
    setPlaying(true);
    function tick(now: number) {
      const value = Math.min(1, from + Math.max(0, now - start) / 4200);
      setProgress(value);
      if (value < 1) frame.current = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame.current = requestAnimationFrame(tick);
  }
  return (
    <section id="moola" aria-labelledby="moola-title">
      <div className="hero">
        <div className="legend">
          <span className="eyebrow">Also from Milbo — Net worth</span>
          <h2 id="moola-title">Moola</h2>
          <p>Your net worth over time.</p>
        </div>
        <div className="money">
          <div className="eyebrow">Net worth · Sample data</div>
          <strong>{money.format(current.value)}</strong>
          <div className="chart">
            <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity=".38" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={path + "V160H0Z"} fill="url(#fade)" />
              <path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={"M" + current.x + " " + current.y + "V160"}
                stroke="currentColor"
                strokeDasharray="3 4"
              />
              <circle cx={current.x} cy={current.y} r="6" fill="currentColor" />
            </svg>
            <input
              aria-label="Explore net worth history"
              aria-valuetext={money.format(current.value)}
              type="range"
              min="0"
              max="1000"
              value={progress * 1000}
              onChange={(event) => {
                stop();
                setProgress(event.currentTarget.valueAsNumber / 1000);
              }}
            />
          </div>
          <div className="dates">
            <span>July</span>
            <span>January</span>
            <span>June</span>
          </div>
        </div>
        <div className="bar">
          <button className="play" onClick={play}>
            {playing ? <Pause /> : <Play />}
            {playing ? "Pause" : "Play year"}
          </button>
          <span>Drag across the chart</span>
        </div>
      </div>
    </section>
  );
}
