"use client";

import { Box, Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { mountCompass, View } from "./compass-stage";
import { mountField } from "./night-field";

type Chapter = [title: string, description: string, eyebrow: string];
const defaultChapters: Chapter[] = [
  ["North Star", "A compass for finding friends.", "01 — Find your people"],
  ["Closer.", "Follow the arrow back to Alex.", "02 — Follow the arrow"],
  ["Inside.", "Six layers, from lid to rear tray.", "03 — Built by hand"],
];
const headings = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const movement: Record<string, [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
};

export function CompassViewer({
  chapters = defaultChapters,
}: {
  chapters?: Chapter[];
}) {
  const reel = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof mountField>>(null);
  const loaded = useRef(false);
  const stage = useRef<Awaited<ReturnType<typeof mountCompass>> | null>(null);
  const drag = useRef<{ id: number; left: number; top: number } | null>(null);
  const frame = useRef(0);
  const playbackScroll = useRef<number | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inspection, setInspection] = useState<View["inspection"]>(null);
  const [boot, setBoot] = useState(0);
  const chapter = Math.min(2, Math.floor(progress + 0.59));
  const [title, description, eyebrow] = chapters[chapter];
  const titleCard = !inspection && chapter === 0;
  const meters = Math.round(
    84 - 81 * Math.min(1, Math.max(0, (progress - 0.69) / 0.55)),
  );
  const bearing = Math.round((402 - 30 * Math.min(1, progress)) % 360);

  useEffect(() => {
    const controller = new AbortController();
    field.current = mountField(sky.current!, controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    field.current?.update(progress);
  }, [progress]);

  useEffect(() => {
    loaded.current = status !== "loading";
  }, [status]);

  useEffect(() => {
    if (reducedMotion()) {
      setBoot(100);
      return;
    }
    const start = performance.now();
    let value = 0,
      raf = 0;
    function tick(now: number) {
      const goal = loaded.current || now - start > 2200 ? 100 : 92;
      value = Math.min(goal, value + Math.max(0.8, (goal - value) * 0.07));
      setBoot(Math.floor(value));
      if (value < 100) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const unavailable = () => {
      if (controller.signal.aborted) return;
      setStatus("unavailable");
      setInspection(null);
      controller.abort();
    };
    import("./compass-stage")
      .then(async ({ mountCompass }) => {
        if (!host.current || !hit.current || controller.signal.aborted) return;
        const viewer = await mountCompass(
          host.current,
          hit.current,
          controller.signal,
          unavailable,
        );
        if (!controller.signal.aborted) {
          stage.current = viewer;
          setStatus("ready");
        }
      })
      .catch(unavailable);
    return () => {
      controller.abort();
      stage.current = null;
      cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => {
    if (status === "ready") stage.current?.update({ progress, inspection });
  }, [status, progress, inspection]);

  useEffect(() => {
    const container = reel.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function scroll() {
      if (
        playbackScroll.current !== null &&
        Math.abs(window.scrollY - playbackScroll.current) < 1
      )
        return;
      playbackScroll.current = null;
      const distance =
        container.offsetHeight - container.children[0].clientHeight;
      if (distance < 50 || motion.matches) return;
      cancelAnimationFrame(frame.current);
      setInspection(null);
      setPlaying(false);
      const top =
        container.offsetTop -
        parseFloat(getComputedStyle(container).scrollMarginTop);
      setProgress(
        Math.min(2, Math.max(0, (2 * (window.scrollY - top)) / distance)),
      );
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

  function stop() {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }
  function play(target: number, duration: number) {
    stop();
    setInspection(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !duration) {
      setProgress(target);
      return;
    }
    const from = progress >= 1.999 && target === 2 ? 0 : progress;
    const start = performance.now();
    const container = reel.current!;
    const distance =
      container.offsetHeight - container.children[0].clientHeight;
    const top =
      container.offsetTop -
      parseFloat(getComputedStyle(container).scrollMarginTop);
    setPlaying(true);
    function tick(now: number) {
      const ratio = Math.min(1, Math.max(0, (now - start) / duration));
      const position = from + (target - from) * ratio;
      setProgress(position);
      if (distance > 50) {
        playbackScroll.current = Math.round(top + (distance * position) / 2);
        window.scrollTo(0, playbackScroll.current);
      }
      if (ratio < 1) frame.current = requestAnimationFrame(tick);
      else setPlaying(false);
    }
    frame.current = requestAnimationFrame(tick);
  }

  function explore() {
    stop();
    if (inspection || !stage.current) {
      setInspection(null);
      return;
    }
    const pose = stage.current.pose(progress);
    setInspection({ open: pose.lid > 0.5, spread: pose.spread });
  }

  return (
    <section id="north-star" ref={reel} aria-label="North Star">
      <div className="story">
        <div
          className={`hero ${inspection ? "inspect" : chapter === 1 ? "closeup" : ""}`}
          data-scene={chapter}
          data-status={status}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || drag.current) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const offset = (event.clientX - rect.left) / rect.width - 0.5;
            stage.current?.light(offset);
            field.current?.pointer(offset);
          }}
          onPointerLeave={() => {
            stage.current?.light(0);
            field.current?.pointer(0);
          }}
        >
          <canvas className="field" ref={sky} aria-hidden />
          <div className="hud" aria-hidden>
            <div className="scale left" />
            <div className="scale right" />
            <dl className="readout">
              <div>
                <dt>BRG</dt>
                <dd>
                  {String(bearing).padStart(3, "0")}°{" "}
                  {headings[Math.round(bearing / 45) % 8]}
                </dd>
              </div>
              <div>
                <dt>ALEX</dt>
                <dd>{meters} M</dd>
              </div>
              <div>
                <dt>SIGNAL</dt>
                <dd className="signal">
                  {[0, 1, 2, 3].map((bar) => (
                    <i key={bar} data-on={bar < 2 + Math.round(progress)} />
                  ))}
                </dd>
              </div>
              <div>
                <dt>NEARBY</dt>
                <dd>04 FRIENDS</dd>
              </div>
            </dl>
            {!inspection && progress < 0.04 && (
              <div className="cue">
                <span>+</span>Scroll to open
              </div>
            )}
          </div>
          <div
            className={`legend ${titleCard ? "title-card" : ""}`}
            key={inspection ? "inspect" : title}
          >
            {titleCard ? (
              <>
                <h1>{title}</h1>
                <div className="caption">
                  <span className="eyebrow">{eyebrow}</span>
                  <p>{description}</p>
                </div>
              </>
            ) : (
              <>
                <span className="eyebrow">
                  {inspection ? "Explore — 113 parts" : eyebrow}
                </span>
                <h1>{inspection ? "North Star" : title}</h1>
                <p>{inspection ? "Drag to rotate." : description}</p>
              </>
            )}
          </div>
          <div className="product-shadow" />
          {status !== "ready" && (
            <div
              className="poster"
              role="img"
              aria-label={
                [
                  "Brass North Star compass",
                  "Arrow showing Alex’s direction",
                  "North Star parts separated in order",
                ][chapter]
              }
            />
          )}
          <div className="hardware" ref={host} aria-hidden />
          <div
            ref={hit}
            className="drag-handle"
            role="group"
            aria-label="Rotate compass with a drag or the arrow keys"
            tabIndex={status === "ready" ? 0 : -1}
            hidden={status !== "ready"}
            onPointerDown={(event) => {
              if (event.button !== 0 || drag.current) return;
              stop();
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = {
                id: event.pointerId,
                left: event.clientX,
                top: event.clientY,
              };
            }}
            onPointerMove={(event) => {
              const pointer = drag.current;
              if (!pointer || event.pointerId !== pointer.id) return;
              stage.current?.rotate(
                event.clientX - pointer.left,
                event.clientY - pointer.top,
              );
              pointer.left = event.clientX;
              pointer.top = event.clientY;
            }}
            onLostPointerCapture={() => (drag.current = null)}
            onKeyDown={(event) => {
              const delta = movement[event.key];
              if (delta) {
                event.preventDefault();
                stop();
                stage.current?.rotate(...delta);
              }
            }}
          />
          <div
            className="boot"
            data-done={boot >= 100 || undefined}
            aria-hidden
          >
            <span>Calibrating north</span>
            <strong>{String(boot).padStart(3, "0")}</strong>
            <i style={{ transform: `scaleX(${boot / 100})` }} />
          </div>
          {inspection && (
            <div className="tools">
              <button
                className="lid"
                aria-pressed={inspection.open}
                onClick={() =>
                  setInspection({ ...inspection, open: !inspection.open })
                }
              >
                {inspection.open ? "Close lid" : "Open lid"}
              </button>
              <label>
                Explode
                <input
                  type="range"
                  value={inspection.spread * 1000}
                  min="0"
                  max="1000"
                  aria-valuetext={
                    Math.round(inspection.spread * 100) + "% separated"
                  }
                  onChange={(event) =>
                    setInspection({
                      ...inspection,
                      spread: event.currentTarget.valueAsNumber / 1000,
                    })
                  }
                />
              </label>
              <button
                aria-label="Reset view"
                title="Reset view"
                onClick={() => {
                  stage.current?.reset();
                  setInspection({ open: false, spread: 0 });
                }}
              >
                <RotateCcw />
              </button>
            </div>
          )}
          <div className="bar">
            <button
              className="play"
              onClick={() =>
                playing
                  ? stop()
                  : play(2, (progress >= 1.999 ? 2 : 2 - progress) * 3450)
              }
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Pause" : "Play story"}
            </button>
            <div className="steps" role="group" aria-label="Story chapters">
              {chapters.map(([name], index) => (
                <button
                  key={name}
                  aria-label={name}
                  aria-current={chapter === index ? "step" : undefined}
                  onClick={() => play(index, Math.abs(index - progress) * 1400)}
                >
                  <span
                    style={{
                      transform:
                        "scaleX(" +
                        Math.min(1, Math.max(0, progress - index + 1)) +
                        ")",
                    }}
                  />
                </button>
              ))}
            </div>
            {status === "unavailable" ? (
              <span>Still images</span>
            ) : (
              <button
                className="explore"
                disabled={status !== "ready"}
                onClick={explore}
                aria-expanded={!!inspection}
              >
                {inspection ? <X /> : <Box />}
                {inspection ? "Done" : "Explore in 3D"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
