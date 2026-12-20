import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Device } from "@/components/north-star/device";
import { Concert } from "@/components/north-star/concert";
import { Places } from "@/components/north-star/places";
import "./north-star.css";
import "./concert.css";
import "./device.css";

const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-normal.woff2", weight: "550", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--ns-display",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});

const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  weight: "100 900",
  variable: "--ns-sans",
  fallback: ["Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: "North Star — A compass that points to your friends",
  description:
    "North Star is a pocket compass that points to your friends. Make a group, pick a friend, and follow the arrow, at festivals, concerts, theme parks, game day, or anywhere your people wander.",
};

export default function NorthStarPage() {
  return (
    <div className={`ns ${fraunces.variable} ${hanken.variable}`}>
      <header className="masthead">
        <div className="content-width">
          <a
            href="#concert"
            className="north-mark"
            aria-label="North Star, back to the concert"
          >
            <svg viewBox="-24 -24 48 48" width="40" height="40" aria-hidden>
              <circle r="16" fill="none" stroke="currentColor" opacity=".55" />
              <path
                fill="currentColor"
                d="M0 -24 4 -4 21 0 4 4 0 22 -4 4 -21 0 -4 -4Z"
              />
              <path
                fill="var(--brass)"
                d="M0 -24V0L4 -4ZM21 0H0L4 4ZM0 22V0L-4 4ZM-21 0H0L-4 -4Z"
              />
              <circle r="2.8" fill="#241511" />
            </svg>
            <span>
              North <em>Star</em>
            </span>
          </a>
          <nav aria-label="North Star">
            <a href="#groups">Groups</a>
            <a href="#places">Places</a>
            <a href="#device">Device</a>
            <a href="#updates" className="cta">
              Get updates <ArrowUpRight size={16} aria-hidden />
            </a>
          </nav>
        </div>
      </header>
      <main>
        <Concert />
        <Places />
        <Device />
        <section id="updates" className="finale" aria-labelledby="finale-title">
          <span className="eyebrow">North Star · Coming soon</span>
          <h2 id="finale-title">
            See you in the <em>crowd.</em>
          </h2>
          <p>
            We&apos;re building North Star in Salem, Massachusetts. Tell us
            where you&apos;d use it and we&apos;ll keep you posted.
          </p>
          <a
            className="ns-action ns-primary cta-button"
            href="mailto:hello@milbo.co?subject=North%20Star%20updates"
          >
            Get updates <ArrowUpRight aria-hidden />
          </a>
        </section>
      </main>
      <footer className="content-width">
        <Link href="/" className="wordmark" aria-label="Milbo home">
          <Image src="/logo.svg" width={32} height={25} alt="" />
          <span>milbo</span>
        </Link>
        <span>© {new Date().getFullYear()} Milbo LLC</span>
        <a href="mailto:hello@milbo.co">
          hello@milbo.co <ArrowUpRight size={16} aria-hidden />
        </a>
      </footer>
    </div>
  );
}
