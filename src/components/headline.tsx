"use client";

import { useState } from "react";

export function Headline() {
  const [plays, setPlays] = useState(0);
  return (
    <h1 id="headline">
      <button
        type="button"
        className="headline"
        aria-label="push our buttons. play the headline animation"
        onClick={() => setPlays((count) => count + 1)}
      >
        <span key={plays} className={plays ? "wave" : undefined}>
          <span>push</span> <span>our</span> <span>buttons</span>
          <span className="stop">.</span>
        </span>
      </button>
    </h1>
  );
}
