import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BatteryCharging,
  Hand,
  Layers,
  PenLine,
  Power,
  Radio,
  Smartphone,
  Vibrate,
} from "lucide-react";
import { CompassViewer } from "@/components/compass-viewer";
import { GroupsDemo } from "@/components/north-star/groups-demo";
import { Manifesto } from "@/components/north-star/manifesto";
import { Places } from "@/components/north-star/places";
import "./north-star.css";

export const metadata: Metadata = {
  title: "North Star — A compass that points to your friends",
  description:
    "North Star is a small brass compass from Milbo. Make a group, pick a friend, and follow the arrow, at festivals, concerts, theme parks, game day, or anywhere your people wander.",
};

const features = [
  {
    icon: Smartphone,
    spec: "1.8″ touchscreen",
    title: "One glance, one arrow.",
    body: "A bonded glass touchscreen shows who you're following, which way they are and how far.",
  },
  {
    icon: Hand,
    spec: "Hinged lid",
    title: "Open it to find them.",
    body: "A friction hinge and a snap latch give it the feel of a real pocket compass.",
  },
  {
    icon: Vibrate,
    spec: "Haptics + speaker",
    title: "Feel the way.",
    body: "A vibration motor and a tiny piezo speaker let a nudge reach someone's hand.",
  },
  {
    icon: Radio,
    spec: "2.4 GHz radio",
    title: "Built to connect.",
    body: "An ESP32‑C3 and a dedicated antenna keep every compass in your group talking.",
  },
  {
    icon: BatteryCharging,
    spec: "500 mAh · USB‑C",
    title: "Charge it like everything else.",
    body: "A protected rechargeable cell that tops up from the same cable as your phone.",
  },
  {
    icon: Power,
    spec: "Power slider",
    title: "Off means off.",
    body: "A curved thumb slider with an internal shutter, so it never wakes in your bag.",
  },
  {
    icon: PenLine,
    spec: "Engraving area",
    title: "Make it theirs.",
    body: "A satin lid with room for a name, a date, or a place you'll meet again.",
  },
  {
    icon: Layers,
    spec: "113 parts",
    title: "Six layers deep.",
    body: "Lid, touchscreen, shell, circuit board, battery and rear tray, held by four nylon screws.",
  },
];

export default function NorthStarPage() {
  return (
    <div className="ns">
      <header className="masthead">
        <div className="content-width">
          <Link href="/" className="wordmark" aria-label="Milbo home">
            <Image src="/logo.svg" width={40} height={40} alt="" />
            <span>milbo</span>
          </Link>
          <nav aria-label="North Star">
            <a href="#groups">Groups</a>
            <a href="#places">Places</a>
            <a href="#device">Device</a>
            <a href="#updates" className="cta">
              Get updates
            </a>
          </nav>
        </div>
      </header>
      <main>
        <CompassViewer
          chapters={[
            [
              "North Star",
              "A compass that points to your friends.",
              "01 — Find your people",
            ],
            [
              "Follow the arrow.",
              "Pick a friend. The arrow points to them and counts down the distance.",
              "02 — Always pointing to them",
            ],
            [
              "Inside.",
              "113 parts in six layers, made to be held.",
              "03 — Made to be held",
            ],
          ]}
        />
        <Manifesto />
        <GroupsDemo />
        <Places />
        <section id="device" className="device" aria-labelledby="device-title">
          <div className="device-head">
            <span className="eyebrow">The device</span>
            <h2 id="device-title">Small enough to forget. Built to be found.</h2>
          </div>
          <div className="device-visual">
            <Image
              src="/north-star/scene-2.webp"
              alt="North Star separated into its six layers, from lid to rear tray"
              width={950}
              height={650}
              sizes="(max-width: 760px) 92vw, 60vw"
            />
            <ol className="layers" aria-label="Layers, top to bottom">
              {[
                "Lid",
                "Touchscreen",
                "Front shell",
                "Circuit board",
                "Battery",
                "Rear tray",
              ].map((layer, index) => (
                <li key={layer}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {layer}
                </li>
              ))}
            </ol>
          </div>
          <ul className="features">
            {features.map(({ icon: Icon, spec, title, body }) => (
              <li key={spec}>
                <Icon aria-hidden />
                <span className="eyebrow">{spec}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="updates" className="finale" aria-labelledby="finale-title">
          <span className="eyebrow">North Star · Coming soon</span>
          <h2 id="finale-title">Bring everyone home.</h2>
          <p>
            We&apos;re building North Star in Salem, Massachusetts. Tell us
            where you&apos;d use it and we&apos;ll keep you posted.
          </p>
          <a
            className="cta-button"
            href="mailto:hello@milbo.co?subject=North%20Star%20updates"
          >
            Get updates <ArrowUpRight aria-hidden />
          </a>
        </section>
      </main>
      <footer className="content-width">
        <span className="signature">
          <Image src="/logo.svg" width={28} height={28} alt="" />©{" "}
          {new Date().getFullYear()} Milbo LLC
        </span>
        <Link href="/">Milbo home</Link>
        <a href="mailto:hello@milbo.co">
          hello@milbo.co <ArrowUpRight size={16} aria-hidden />
        </a>
      </footer>
    </div>
  );
}
