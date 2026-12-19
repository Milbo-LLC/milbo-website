"use client";

import { useEffect, useRef, useState } from "react";
import type { Crew } from "./groups-demo";

function printTicket(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement | null,
  crew: Crew,
) {
  const ctx = canvas.getContext("2d")!;
  const paper = "#ffe9bf",
    ink = "#27170f",
    red = "#bb4018";
  const names = crew.names;
  const stamp = Array.from(crew.group + names.join("")).reduce(
    (value, letter) => (value * 31 + letter.charCodeAt(0)) % 999999,
    17,
  );
  const serial = String(stamp).padStart(6, "0");
  ctx.clearRect(0, 0, 960, 1390);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 960, 1390);
  function text(
    value: string,
    left: number,
    top: number,
    size: number,
    font = "monospace",
    color = ink,
    width = 850,
  ) {
    ctx.fillStyle = color;
    ctx.font = "bold " + size + "px " + font;
    ctx.fillText(value, left, top, width);
  }
  text("NORTH STAR  /  MAIN STAGE", 52, 90, 34);
  text("Nº " + serial, 705, 90, 32, "monospace", red);
  ctx.fillStyle = ink;
  ctx.fillRect(52, 130, 856, 4);
  text(crew.group, 46, 269, 112, "Arial");
  if (photo) {
    const scale = Math.max(856 / photo.width, 555 / photo.height);
    ctx.drawImage(
      photo,
      (photo.width - 856 / scale) / 2,
      (photo.height - 555 / scale) / 2,
      856 / scale,
      555 / scale,
      52,
      316,
      856,
      555,
    );
  } else {
    ctx.fillStyle = ink;
    ctx.fillRect(52, 316, 856, 555);
    text("✦", 333, 706, 380, "Georgia", paper);
  }
  text("TOGETHER FOR THE ENCORE", 52, 942, 36, "monospace", red);
  const split = Math.ceil(names.length / 2);
  text(names.slice(0, split).join("  /  "), 52, 1014, 46, "Arial");
  text(names.slice(split).join("  /  "), 52, 1076, 46, "Arial");
  ctx.strokeStyle = "#85523a";
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 11]);
  ctx.beginPath();
  ctx.moveTo(0, 1136);
  ctx.lineTo(960, 1136);
  ctx.stroke();
  ctx.globalCompositeOperation = "destination-out";
  for (const edge of [0, 960]) {
    ctx.beginPath();
    ctx.arc(edge, 1136, 32, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  text(
    "YOU  +  " + crew.friend.toUpperCase(),
    52,
    1234,
    36,
    "monospace",
    ink,
    510,
  );
  text(crew.distance + " M  →  TOGETHER", 52, 1318, 33, "monospace", red);
  ctx.fillStyle = ink;
  for (let index = 0; index < 78; index++) {
    const digit = Number(serial[index % 6]);
    if ((digit + index * index) % 5 !== 0)
      ctx.fillRect(590 + index * 4, 1197, 1 + ((digit + index) % 4), 126);
  }
}

export function Keepsake({ crew }: { crew: Crew }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paper, setPaper] = useState(false);
  useEffect(() => {
    const photo = new Image();
    photo.src = "/north-star/encore.webp";
    let active = true;
    photo
      .decode()
      .then(
        () => photo,
        () => null,
      )
      .then((image) => {
        if (canvas.current && active) {
          printTicket(canvas.current, image, crew);
          setPaper(true);
        }
      });
    return () => {
      active = false;
    };
  }, [crew]);

  function save() {
    const download = document.createElement("a");
    download.download = "north-star-encore.png";
    download.href = canvas.current!.toDataURL();
    download.click();
  }
  return (
    <button
      className="encore-ticket"
      onClick={save}
      disabled={!paper}
      aria-label={`Save the ${crew.group} ticket with ${crew.names.join(", ")} as a PNG`}
    >
      <canvas ref={canvas} width={960} height={1390} aria-hidden />
      <span>{paper ? "Save your ticket ↓" : "Printing your ticket…"}</span>
    </button>
  );
}
