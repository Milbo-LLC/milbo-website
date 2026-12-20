"use client";

import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Pause,
  Play,
  Rotate3D,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { mountCompass, View } from "../compass-stage";
import { GroupsDemo, initialCrew, type Crew } from "./groups-demo";
import { Keepsake } from "./keepsake";
import { startEncore } from "./encore-audio";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const searchStart = 0.2,
  encoreStart = 0.92;
const chapters = [
  { name: "The crowd", start: 0, end: searchStart, stop: 0 },
  { name: "The search", start: searchStart, end: encoreStart, stop: 0.54 },
  { name: "The encore", start: encoreStart, end: 1, stop: 1 },
];
const directions: Record<string, [number, number]> = {
  ArrowLeft: [-22, 0],
  ArrowRight: [22, 0],
  ArrowUp: [0, -22],
  ArrowDown: [0, 22],
};

export function Concert() {
  const section = useRef<HTMLElement>(null),
    host = useRef<HTMLDivElement>(null),
    hit = useRef<HTMLDivElement>(null);
  const viewer = useRef<Awaited<ReturnType<typeof mountCompass>> | null>(null);
  const audio = useRef<ReturnType<typeof startEncore> | null>(null);
  const frame = useRef(0),
    scrollTarget = useRef<number | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const [sound, setSound] = useState(false);
  const [crew, setCrew] = useState(initialCrew);
  const [loaded, setLoaded] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [inspection, setInspection] = useState<View["inspection"]>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hasRotated, setHasRotated] = useState(false);

  const act = inspection
    ? 0
    : progress < searchStart
      ? 0
      : progress < encoreStart
        ? 1
        : 2;
  const closing = clamp((progress - 0.24) / (encoreStart - 0.24));
  const meters = Math.max(1, Math.round(crew.distance * (1 - closing)));
  const bearing =
    crew.bearing * (1 - closing) + 0.35 * Math.sin(closing * Math.PI * 2);
  const opening = clamp((progress - 0.04) / 0.31);

  useEffect(() => {
    const controller = new AbortController();
    function unavailable() {
      if (controller.signal.aborted) return;
      controller.abort();
      setLoaded("failed");
      setInspection(null);
    }
    import("../compass-stage")
      .then(async ({ mountCompass }) => {
        if (!host.current || !hit.current || controller.signal.aborted) return;
        const stage = await mountCompass(
          host.current,
          hit.current,
          controller.signal,
          unavailable,
        );
        if (!controller.signal.aborted) {
          viewer.current = stage;
          setLoaded("ready");
        }
      })
      .catch(unavailable);
    return () => {
      controller.abort();
      viewer.current = null;
    };
  }, []);

  useEffect(() => {
    if (loaded !== "ready") return;
    viewer.current?.update({
      progress: inspection ? 0 : opening,
      inspection,
      concert: {
        name: crew.friend,
        meters,
        radians: bearing,
        engraving: crew,
      },
    });
  }, [bearing, crew, inspection, loaded, meters, opening]);

  useEffect(() => {
    const root = section.current!;
    function scroll() {
      const top = window.scrollY;
      if (
        scrollTarget.current !== null &&
        Math.abs(scrollTarget.current - top) < 1
      )
        return;
      scrollTarget.current = null;
      const range = root.offsetHeight - root.firstElementChild!.clientHeight;
      interrupt();
      if (range < 10 || reduced()) return;
      setInspection(null);
      setProgress(clamp((top - root.offsetTop) / range));
    }
    function interrupt() {
      cancelAnimationFrame(frame.current);
      setPlaying(false);
    }
    function silence() {
      audio.current?.stop();
      audio.current = null;
      setSound(false);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) silence();
    });
    observer.observe(root);
    function visibility() {
      if (document.hidden) {
        silence();
        interrupt();
      }
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchmove", interrupt, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    const initial = requestAnimationFrame(scroll);
    return () => {
      cancelAnimationFrame(initial);
      cancelAnimationFrame(frame.current);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchmove", interrupt);
      observer.disconnect();
      audio.current?.stop();
    };
  }, []);

  useEffect(() => {
    audio.current?.move(inspection ? 0 : progress);
  }, [progress, inspection]);

  const pause = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }, []);
  const position = useCallback((value: number) => {
    const root = section.current!;
    const distance = root.offsetHeight - root.firstElementChild!.clientHeight;
    scrollTarget.current = Math.round(
      root.offsetTop + Math.max(0, distance) * value,
    );
    window.scrollTo({ top: scrollTarget.current, behavior: "instant" });
    setProgress(value);
  }, []);
  const play = useCallback(
    (from: number, to = 1, duration = 8500) => {
      pause();
      setInspection(null);
      if (reduced() || !duration) {
        position(to);
        return;
      }
      const start = performance.now();
      setPlaying(true);
      function tick(now: number) {
        const elapsed = clamp((now - start) / duration);
        position(from + (to - from) * elapsed);
        if (elapsed < 1) frame.current = requestAnimationFrame(tick);
        else setPlaying(false);
      }
      frame.current = requestAnimationFrame(tick);
    },
    [pause, position],
  );
  const find = useCallback(
    (next: Crew) => {
      setCrew(next);
      viewer.current?.reset();
      position(0);
      section.current?.focus({ preventScroll: true });
      play(0, reduced() ? chapters[1].stop : 1);
    },
    [position, play],
  );
  function inspect() {
    pause();
    viewer.current?.reset();
    setInspection(inspection ? null : { open: act === 1, spread: 0 });
  }
  function toggleSound() {
    if (audio.current) {
      audio.current.stop();
      audio.current = null;
      setSound(false);
    } else if (typeof AudioContext !== "undefined") {
      audio.current = startEncore();
      audio.current.move(progress);
      setSound(true);
    }
  }

  return (
    <>
      <section
        className="concert"
        id="concert"
        ref={section}
        tabIndex={-1}
        aria-label="North Star concert story"
      >
        <div
          className="concert-frame"
          data-act={act}
          data-inspect={!!inspection}
          data-playing={playing}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" && !pointer.current)
              viewer.current?.light(event.clientX / window.innerWidth - 0.5);
          }}
          onPointerLeave={() => viewer.current?.light(0)}
        >
          <div
            className="audience"
            style={{ transform: "scale(" + (1 + 0.21 * progress) + ")" }}
          />
          <div className="encore-light" />
          <div className="dust" aria-hidden>
            {Array.from({ length: 38 }, (_, index) => (
              <i
                key={index}
                style={{
                  left: ((index * 67.19) % 100) + "%",
                  top: 12 + ((index * 31.33) % 85) + "%",
                  animationDelay: -index * 0.56 + "s",
                  animationDuration: 6 + (index % 7) + "s",
                }}
              />
            ))}
          </div>
          <span className="sr-only" aria-live="polite">
            {inspection
              ? "Explore North Star"
              : act === 0
                ? "The crowd"
                : act === 1
                  ? "Following " + crew.friend
                  : "You found " + crew.friend + ". Save your concert ticket."}
          </span>
          <div className="program">
            <div className="verse" key={inspection ? "inspect" : act}>
              <span className="concert-label">
                <i />
                {inspection
                  ? "113 parts  /  06 layers"
                  : act === 0
                    ? "Main stage  /  9:41 PM"
                    : act === 1
                      ? "Following  /  " + crew.friend
                      : "Main stage  /  9:44 PM"}
              </span>
              {inspection ? (
                <>
                  <h1>
                    Inside <br />
                    North Star.
                  </h1>
                  <p>Drag to rotate. Slide the layers apart.</p>
                </>
              ) : act === 0 ? (
                <>
                  <h1>
                    North <span>Star</span>
                  </h1>
                  <p>A compass that points to your friends.</p>
                </>
              ) : act === 1 ? (
                <>
                  <h1>
                    <span>{meters}</span> m
                  </h1>
                  <p>One song left. Follow the arrow to {crew.friend}.</p>
                </>
              ) : (
                <>
                  <h1>
                    There <br />
                    you are.
                  </h1>
                  <p>You found {crew.friend} in time for the encore.</p>
                </>
              )}
            </div>
            {inspection ? (
              <div className="concert-tools">
                <button
                  className="ns-action ns-primary"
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
                    aria-label="Explode"
                    type="range"
                    min="0"
                    max="1000"
                    value={inspection.spread * 1000}
                    aria-valuetext={
                      Math.round(inspection.spread * 100) + "% separated"
                    }
                    onChange={(event) =>
                      setInspection({
                        ...inspection,
                        spread: event.target.valueAsNumber / 1000,
                      })
                    }
                  />
                </label>
                <button
                  className="ns-action"
                  aria-label="Reset view"
                  onClick={() => {
                    viewer.current?.reset();
                    setInspection({ spread: 0, open: false });
                  }}
                >
                  <RotateCcw />
                </button>
              </div>
            ) : (
              <div className="concert-actions">
                {act === 2 ? (
                  <>
                    <button
                      className="ns-action ns-primary follow"
                      onClick={() => play(0, reduced() ? 0 : 1)}
                    >
                      <RotateCcw /> Replay
                    </button>
                    <a className="ns-action" href="#groups">
                      Try your group <ArrowDown />
                    </a>
                  </>
                ) : (
                  <>
                    <button
                      className="ns-action ns-primary follow"
                      onClick={() => {
                        if (playing) {
                          pause();
                          return;
                        }
                        play(
                          progress,
                          reduced() && act === 0 ? chapters[1].stop : 1,
                          8500 * (1 - progress),
                        );
                      }}
                    >
                      {playing ? <Pause /> : <Play />}
                      {playing
                        ? "Pause"
                        : act === 0
                          ? "Find " + crew.friend
                          : "Keep going"}
                    </button>
                    {loaded !== "failed" && (
                      <button
                        className="ns-action inspect-toggle"
                        disabled={loaded === "loading"}
                        onClick={inspect}
                      >
                        <Box />
                        Explore in 3D
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
            {inspection && (
              <button className="exit-inspect" onClick={inspect}>
                <X /> Back to the show
              </button>
            )}
          </div>
          <div className="stage-device" aria-hidden={act === 2}>
            <div ref={host} className="stage-canvas" aria-hidden />
            {loaded !== "ready" && (
              <div
                className="stage-poster"
                role="img"
                aria-label={
                  act === 1
                    ? `Following ${crew.friend}, ${meters} meters`
                    : "North Star pocket compass"
                }
              >
                {act === 1 && (
                  <div className="standby-face">
                    <span>{crew.friend}</span>
                    <b style={{ transform: `rotate(${bearing}rad)` }}>➤</b>
                    <span>{meters} m</span>
                  </div>
                )}
              </div>
            )}
            <div
              ref={hit}
              role="group"
              aria-label={`Rotate North Star with a drag or arrow keys. Inside the lid, ${crew.group} has one star for each friend.`}
              className="stage-handle"
              tabIndex={act === 2 ? -1 : 0}
              hidden={loaded !== "ready"}
              onPointerDown={(event) => {
                if (event.button !== 0 || pointer.current) return;
                pause();
                event.currentTarget.setPointerCapture(event.pointerId);
                pointer.current = {
                  id: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                };
              }}
              onPointerMove={(event) => {
                const from = pointer.current;
                if (!from || event.pointerId !== from.id) return;
                setHasRotated(true);
                viewer.current?.rotate(
                  event.clientX - from.x,
                  event.clientY - from.y,
                );
                from.x = event.clientX;
                from.y = event.clientY;
              }}
              onLostPointerCapture={() => (pointer.current = null)}
              onKeyDown={(event) => {
                const delta = directions[event.key];
                if (delta) {
                  event.preventDefault();
                  setHasRotated(true);
                  pause();
                  viewer.current?.rotate(...delta);
                }
              }}
            />
            {loaded === "ready" &&
              !hasRotated &&
              !inspection &&
              act === 0 &&
              !playing && (
                <span aria-hidden className="rotate-cue">
                  <Rotate3D size={17} /> Drag to rotate
                </span>
              )}
          </div>
          {act === 2 && <Keepsake crew={crew} />}
          {!inspection && act === 0 && (
            <button
              className="spot"
              onClick={() => find(crew)}
              aria-label={"Follow " + crew.friend}
            >
              <span>
                {crew.friend} · {crew.distance} m
              </span>
              <i />
            </button>
          )}
          <div className="concert-foot">
            <button
              aria-pressed={sound}
              className="sound"
              onClick={toggleSound}
            >
              {sound ? <Volume2 /> : <VolumeX />} Sound {sound ? "on" : "off"}
            </button>
            <div
              className="timeline"
              role="group"
              aria-label="Concert chapters"
            >
              {chapters.map(({ name, start, end, stop }, index) => (
                <button
                  key={name}
                  aria-label={name}
                  aria-current={
                    !inspection && act === index ? "step" : undefined
                  }
                  onClick={() =>
                    play(progress, stop, Math.abs(progress - stop) * 1800)
                  }
                >
                  <i
                    style={{
                      transform:
                        "scaleX(" +
                        clamp((progress - start) / (end - start)) +
                        ")",
                    }}
                  />
                  {name}
                </button>
              ))}
            </div>
            <a href="#groups" className="jump">
              Groups <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
      <GroupsDemo onFind={find} />
    </>
  );
}
