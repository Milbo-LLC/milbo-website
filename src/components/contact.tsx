"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";

const inbox = "noah@milbo.co";

export function ContactForm() {
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  function draft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const subject = String(data.get("subject")).trim();
    const message = String(data.get("message")).trim();
    if (!subject || !message) {
      setNotice("please add a subject and a message.");
      return;
    }
    const body = (message + (name ? "\n\n" + name : "")).replace(
      /\r?\n/g,
      "\r\n",
    );
    const url =
      "mailto:" +
      inbox +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    if (url.length > 2000) {
      setNotice(
        "this draft is too long for some email apps. copy your message and email it to " +
          inbox +
          ".",
      );
      return;
    }
    setNotice(
      "review and send the draft in your email app. if it didn’t open, email " +
        inbox +
        ".",
    );
    window.location.href = url;
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(inbox);
      setCopied(true);
    } catch {
      setNotice("our email address is " + inbox);
    }
  }

  return (
    <form
      className="contact-form"
      onSubmit={draft}
      onInput={() => setNotice("")}
      action={"mailto:" + inbox}
      encType="text/plain"
      method="post"
    >
      <div className="contact-fields">
        <label>
          your name <span>(optional)</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            maxLength={70}
            placeholder="your name"
          />
        </label>
        <label>
          subject
          <input
            name="subject"
            type="text"
            maxLength={100}
            required
            placeholder="what’s this about?"
          />
        </label>
      </div>
      <label>
        message
        <textarea
          name="message"
          rows={5}
          placeholder="write your note here…"
          required
        />
      </label>
      <div className="contact-actions">
        <button type="button" className="copy" onClick={copy}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span aria-live="polite">
            {copied ? "address copied" : "copy email address"}
          </span>
        </button>
        <button type="submit" className="pill">
          open email draft <ArrowUpRight size={17} aria-hidden />
        </button>
      </div>
      <p className="contact-notice" role="status">
        {notice}
      </p>
    </form>
  );
}
