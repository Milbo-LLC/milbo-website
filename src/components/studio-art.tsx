// Isometric drawings share the same projection as the product keys.
export function StudioArt({
  kind,
}: {
  kind: "Design" | "Software" | "Hardware";
}) {
  const plane = "matrix(.88 .5 -.88 .5 95 55)";
  return (
    <svg
      className="studio-art"
      aria-hidden="true"
      viewBox="0 0 190 130"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g strokeDasharray="3 5" opacity=".26">
        <path d="M4 22L180 122M186 22L10 122M4 48L136 123M186 48L54 123" />
      </g>
      {kind === "Design" ? (
        <>
          {[32, 16, 0].map((dy, i) => (
            <g key={dy} transform={`translate(0 ${dy})`}>
              <g transform={plane}>
                <rect
                  x="-39"
                  y="-39"
                  width="78"
                  height="78"
                  rx="9"
                  fill="var(--paper)"
                />
                {i === 2 && (
                  <>
                    <path d="M-38 -18H38 M-12 -17V37" />
                    <rect
                      x="-30"
                      y="-31"
                      width="7"
                      height="7"
                      fill="var(--accent)"
                      stroke="none"
                    />
                    <path
                      stroke="var(--accent)"
                      strokeWidth="4"
                      d="M0 18Q18 18 18 -1H30"
                    />
                    <circle cx="0" cy="18" r="4" />
                    <circle cx="30" cy="-1" r="4" />
                  </>
                )}
              </g>
            </g>
          ))}
        </>
      ) : kind === "Software" ? (
        <>
          {[19, 0].map((dx) => (
            <g
              key={dx}
              transform={`translate(${dx} ${-dx * 0.48}) matrix(.9 .46 0 1 31 13)`}
            >
              <rect width="118" height="61" rx="6" fill="var(--paper)" />
              <path d="M0 14H118M9 7h1m5 0h1m5 0h1" />
              <path d="M45 25 30 37 45 49 M77 25 92 37 77 49" strokeWidth="3" />
              <path d="M67 21 55 53" stroke="var(--accent)" strokeWidth="4" />
            </g>
          ))}
        </>
      ) : (
        <>
          <g transform="translate(0 12)">
            <g transform={plane}>
              <rect
                x="-44"
                y="-44"
                width="88"
                height="88"
                rx="6"
                fill="var(--paper)"
              />
              {Array.from({ length: 4 }, (_, i) => (
                <g key={i} transform={`rotate(${i * 90})`}>
                  <circle cx="-36" cy="-36" r="3" />
                  <path d="M-21 -41V-22 M-10 -41V-22 M0 -41V-22 M10 -41V-22 M21 -41V-22" />
                </g>
              ))}
              <rect
                x="-24"
                y="-24"
                width="48"
                height="48"
                rx="4"
                fill="currentColor"
              />
            </g>
          </g>
          <g transform={plane}>
            <rect
              x="-24"
              y="-24"
              width="48"
              height="48"
              rx="4"
              fill="var(--paper)"
            />
            <path fill="var(--accent)" stroke="none" d="M-10-10H10V10H-10Z" />
          </g>
        </>
      )}
    </svg>
  );
}
