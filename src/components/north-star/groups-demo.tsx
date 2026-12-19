"use client";

import { ArrowUpRight, Plus, Vibrate, X } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";

type Member = { name: string; radius: number; angle: number; seed: number };

const starters: Member[] = [
  { name: "Maya", radius: 46, angle: 38, seed: 1.2 },
  { name: "Theo", radius: 88, angle: 152, seed: 2.9 },
  { name: "Priya", radius: 24, angle: 276, seed: 4.1 },
  { name: "Sam", radius: 71, angle: 318, seed: 5.7 },
];
const extras = ["Jo", "Alex", "Rio", "Nina", "Kai", "Lena"];
const RANGE = 110;

function locate(member: Member, time: number) {
  const radius = member.radius + 9 * Math.sin(time * 0.35 + member.seed);
  const angle = member.angle + 14 * Math.sin(time * 0.18 + member.seed * 2);
  return { radius: Math.max(6, radius), angle };
}

export type Crew = {
  group: string;
  names: string[];
  friend: string;
  distance: number;
  bearing: number;
};
export const initialCrew: Crew = {
  group: "Saturday crew",
  names: starters.map((member) => member.name),
  friend: starters[0].name,
  distance: starters[0].radius,
  bearing: (starters[0].angle * Math.PI) / 180,
};

export const GroupsDemo = memo(function GroupsDemo({
  onFind,
}: {
  onFind: (crew: Crew) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [group, setGroup] = useState(initialCrew.group);
  const [members, setMembers] = useState(starters);
  const [following, setFollowing] = useState("Maya");
  const [draft, setDraft] = useState("");
  const [time, setTime] = useState(0);
  const [nudged, setNudged] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0,
      visible = false,
      last = performance.now();
    const tick = (now: number) => {
      setTime((value) => value + Math.min(0.1, (now - last) / 1000));
      last = now;
      if (visible) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    observer.observe(host.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const target = members.find((member) => member.name === following);
  const reading = target ? locate(target, time) : null;
  const meters = reading ? Math.round(reading.radius) : 0;

  function add(name: string) {
    const clean = name.trim().slice(0, 12);
    if (!clean || members.length >= 6) return;
    if (members.some((m) => m.name.toLowerCase() === clean.toLowerCase()))
      return;
    const index = members.length;
    setMembers([
      ...members,
      {
        name: clean,
        radius: 30 + ((index * 37) % 70),
        angle: (index * 97) % 360,
        seed: index * 1.9,
      },
    ]);
    setFollowing(clean);
    setDraft("");
  }

  function remove(name: string) {
    const rest = members.filter((member) => member.name !== name);
    setMembers(rest);
    if (following === name) setFollowing(rest[0]?.name ?? "");
  }

  const suggestion = extras.find(
    (name) => !members.some((member) => member.name === name),
  );

  return (
    <section id="groups" className="groups" aria-labelledby="groups-title">
      <div className="groups-inner">
        <div className="groups-copy">
          <span className="eyebrow">Try it with your group</span>
          <h2 id="groups-title">Who’s in your crowd?</h2>
          <ol>
            <li>
              <strong>Start a group</strong>
              <span>
                Give your group a name. Add up to six friends to this demo.
              </span>
            </li>
            <li>
              <strong>Pick who to follow</strong>
              <span>
                Tap a name to turn the arrow. Each friend gets a star inside the
                lid.
              </span>
            </li>
            <li>
              <strong>Close the gap</strong>
              <span>
                Try a nudge, then follow the arrow back through the crowd. Your
                group stays in this browser.
              </span>
            </li>
          </ol>
        </div>

        <div className="groups-demo" ref={host}>
          <div className="group-card">
            <label className="group-name">
              <span className="eyebrow">Your group</span>
              <input
                value={group}
                maxLength={24}
                onChange={(event) => setGroup(event.currentTarget.value)}
                aria-label="Group name"
              />
            </label>
            <ul className="chips" aria-label="Group members">
              {members.map((member) => (
                <li key={member.name}>
                  <button
                    className="chip"
                    aria-pressed={member.name === following}
                    onClick={() => setFollowing(member.name)}
                  >
                    {member.name}
                  </button>
                  <button
                    className="chip-remove"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => remove(member.name)}
                  >
                    <X />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="add"
              onSubmit={(event) => {
                event.preventDefault();
                add(draft || suggestion || "");
              }}
            >
              <input
                value={draft}
                placeholder={
                  members.length >= 6
                    ? "Group is full in this demo"
                    : `Add a friend${suggestion ? ` (try ${suggestion})` : ""}`
                }
                maxLength={12}
                disabled={members.length >= 6}
                onChange={(event) => setDraft(event.currentTarget.value)}
                aria-label="Friend's name"
              />
              <button disabled={members.length >= 6} aria-label="Add friend">
                <Plus />
              </button>
            </form>
          </div>

          <div className="radar" aria-hidden>
            <svg viewBox="-130 -130 260 260">
              {[0.33, 0.66, 1].map((ring) => (
                <circle key={ring} r={ring * 118} className="ring" />
              ))}
              <line x1="-118" x2="118" className="ring" />
              <line y1="-118" y2="118" className="ring" />
              <text y="-122" className="north">
                N
              </text>
              {members.map((member) => {
                const { radius, angle } = locate(member, time);
                const r = (Math.min(radius, RANGE) / RANGE) * 118;
                const x = Math.sin((angle * Math.PI) / 180) * r;
                const y = -Math.cos((angle * Math.PI) / 180) * r;
                const active = member.name === following;
                return (
                  <g
                    key={member.name}
                    className={active ? "dot active" : "dot"}
                    transform={`translate(${x} ${y})`}
                    onClick={() => setFollowing(member.name)}
                  >
                    {active && (
                      <circle
                        r="14"
                        className="halo"
                        key={nudged}
                        data-nudged={nudged > 0 || undefined}
                      />
                    )}
                    <circle r={active ? 5 : 3.6} />
                    <text
                      x={x < 0 ? -9 : 9}
                      textAnchor={x < 0 ? "end" : "start"}
                      y="3.5"
                      textLength={member.name.length > 6 ? 46 : undefined}
                      lengthAdjust="spacingAndGlyphs"
                    >
                      {member.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}
              {reading && (
                <line
                  className="link"
                  x2={
                    Math.sin((reading.angle * Math.PI) / 180) *
                    (Math.min(reading.radius, RANGE) / RANGE) *
                    118
                  }
                  y2={
                    -Math.cos((reading.angle * Math.PI) / 180) *
                    (Math.min(reading.radius, RANGE) / RANGE) *
                    118
                  }
                />
              )}
              <circle r="5" className="you" />
              <text x="9" y="3.5" className="you-label">
                YOU
              </text>
            </svg>
          </div>

          <div
            className="device-screen"
            key={`buzz-${nudged}`}
            data-nudged={nudged > 0 || undefined}
          >
            <svg
              viewBox="-100 -100 200 200"
              role="img"
              aria-label={
                target
                  ? `Compass pointing to ${target.name}, ${meters} meters away`
                  : "Compass with no one selected"
              }
            >
              <circle r="98" className="bezel" />
              <circle r="88" className="face" />
              {Array.from({ length: 60 }, (_, tick) => (
                <line
                  key={tick}
                  y1={-84}
                  y2={tick % 5 ? -80 : -74}
                  transform={`rotate(${tick * 6})`}
                />
              ))}
              {target ? (
                <>
                  <text
                    y="-50"
                    className="name"
                    textLength={target.name.length > 6 ? 112 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {Array.from(target.name.toUpperCase()).join(" ")}
                  </text>
                  <g
                    className="needle"
                    style={{ transform: `rotate(${reading!.angle}deg)` }}
                  >
                    <path d="M0 -40 L28 30 L0 16 L-28 30 Z" />
                  </g>
                  <text y="62" className="distance">
                    {meters} m
                  </text>
                </>
              ) : (
                <text y="6" className="name">
                  ADD A FRIEND
                </text>
              )}
            </svg>
            <span className="group-tag">{group || "Untitled group"}</span>
          </div>
          <button
            className="ns-action nudge"
            disabled={!target}
            onClick={() => setNudged((value) => value + 1)}
          >
            <Vibrate size={18} aria-hidden /> Nudge {target?.name ?? ""}
          </button>
          <button
            className="ns-action ns-primary reunion-launch"
            disabled={!target}
            onClick={() => {
              if (target && reading)
                onFind({
                  group: group.trim() || "Saturday crew",
                  names: members.map((person) => person.name),
                  friend: target.name,
                  distance: meters,
                  bearing:
                    ((((reading.angle + 180) % 360) - 180) * Math.PI) / 180,
                });
            }}
          >
            {target
              ? "Find " + target.name + " at the concert"
              : "Add a friend to play"}{" "}
            <ArrowUpRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
});
