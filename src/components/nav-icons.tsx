import { Bell, LifeBuoy } from "lucide-react";

export function ProductsIcon() {
  return (
    <svg
      aria-hidden="true"
      className="tiles"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <rect x="2" y="2" width="9" height="9" rx="2.5" />
      <rect x="13" y="2" width="9" height="9" rx="2.5" />
      <rect x="2" y="13" width="9" height="9" rx="2.5" />
      <rect x="13" y="13" width="9" height="9" rx="2.5" />
    </svg>
  );
}

export function AboutIcon() {
  return (
    <svg
      aria-hidden="true"
      className="hello"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.5 8.5 9 10.5m6-2-.5 2" strokeWidth="2.6" />
      <path d="M8 14q4 5 8 0" />
    </svg>
  );
}

export function UpdatesIcon() {
  return <Bell aria-hidden="true" className="bell" />;
}

export function SupportIcon() {
  return <LifeBuoy aria-hidden="true" className="buoy" />;
}

export function LetterIcon() {
  return (
    <svg
      aria-hidden="true"
      className="letter"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path className="flap" fill="none" d="M2 7 12 0 22 7" />
      <g className="note" stroke="none">
        <rect x="4" y="6" width="16" height="13" rx="3" fill="#ff602e" />
        <path
          d="M10.5 9 10 11.5M15 9l-.5 2.5"
          stroke="#161616"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
      <path
        fill="var(--key-face)"
        d="M2 7 12 14 22 7V18Q22 20 20 20H4Q2 20 2 18Z"
      />
      <path className="seam" d="M2 7H22" />
    </svg>
  );
}
