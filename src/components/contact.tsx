"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, X, Copy, Check } from "lucide-react";

const inbox = "noah@milbo.co";

export function ContactOptions() {
  const [topic, setTopic] = useState("General inquiry");
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(inbox);
      setCopied(true);
    } catch {
      setBlocked(true);
    }
  }
  return (
    <div className="contact-options">
      <label>
        What’s this about?
        <select
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        >
          {[
            "General inquiry",
            "Press",
            "Product feedback",
            "Security report",
            "Website privacy",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <a
        className="pill"
        href={`mailto:${inbox}?subject=${encodeURIComponent("Milbo • " + topic)}`}
      >
        Open email app <ArrowUpRight size={16} aria-hidden />
      </a>
      <button type="button" className="copy" onClick={copy}>
        {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
        {copied ? "Address copied" : "Copy email address"}
      </button>
      {blocked && <p role="status">Copy the address manually — {inbox}</p>}
      <p>
        Need help with an app? <a href="/support">Get product support</a>
      </p>
    </div>
  );
}

export function Contact() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <a
        href="/contact"
        className="pill"
        onClick={(event) => {
          if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            !ref.current?.showModal
          )
            return;
          event.preventDefault();
          ref.current.showModal();
        }}
      >
        Get in touch <ArrowUpRight size={17} aria-hidden />
      </a>
      <dialog
        aria-labelledby="reach"
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="dialog-content">
          <button
            type="button"
            className="close"
            aria-label="Close"
            onClick={() => ref.current?.close()}
          >
            <X size={20} />
          </button>
          <h2 id="reach">
            Contact Milbo<span>.</span>
          </h2>
          <ContactOptions />
        </div>
      </dialog>
    </>
  );
}
