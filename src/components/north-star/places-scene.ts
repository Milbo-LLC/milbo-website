// One field of dots that re-forms into each place a group might gather.
// World space: x in [-0.8, 0.8], y in [-0.5, 0.5], y up.

type Dot = [x: number, y: number, alpha: number, tone: 0 | 1 | 2];
type Scene = (i: number, n: number, t: number, a: number, b: number, c: number) => Dot;

export type Person = { name: string; x: number; y: number };
export type Place = {
  accent: string;
  you: { x: number; y: number };
  friend: Person;
  others: Person[];
  metersPerUnit: number;
};

const TAU = Math.PI * 2;
const wave = (value: number) => 0.5 + 0.5 * Math.sin(value);

function sky(a: number, b: number, c: number, t: number): Dot {
  return [(a - 0.5) * 1.7, 0.12 + b * 0.4, 0.15 + 0.35 * wave(t * 1.3 + c * 9), 1];
}

const festival: Scene = (i, n, t, a, b, c) => {
  const f = i / n;
  if (f < 0.36) {
    const x = (a - 0.5) * 1.6;
    const y = -0.5 + Math.pow(b, 1.3) * 0.4 + 0.004 * Math.sin(t * 2.5 + i);
    return [x, y, 0.35 + 0.4 * (1 - b), 0];
  }
  if (f < 0.56) {
    const tent = Math.floor(a * 4);
    const cx = -0.58 + tent * 0.38 + (tent > 1 ? 0.06 : 0);
    const h = tent % 2 ? 0.2 : 0.26;
    const w = tent % 2 ? 0.24 : 0.3;
    const u = b * 3;
    const edge = Math.floor(u);
    const k = u - edge;
    const pts: [number, number][] = [
      [cx - w / 2, -0.1],
      [cx, -0.1 + h],
      [cx + w / 2, -0.1],
    ];
    const [p, q] = [pts[edge % 3], pts[(edge + 1) % 3]];
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, 0.85, 1];
  }
  if (f < 0.78) {
    const strand = Math.floor(c * 3);
    const x0 = -0.78 + strand * 0.52;
    const x = x0 + b * 0.52;
    const sag = 0.07 + strand * 0.01;
    const y = 0.33 - sag * (1 - Math.pow(b * 2 - 1, 2));
    const glow = wave(t * 2.2 + b * 30 + strand);
    return [x, y, 0.3 + 0.7 * glow, 2];
  }
  if (f < 0.86) {
    const pole = Math.floor(a * 4);
    return [-0.78 + pole * 0.52, -0.1 + b * 0.43, 0.6, 1];
  }
  return sky(a, b, c, t);
};

const concert: Scene = (i, n, t, a, b, c) => {
  const f = i / n;
  if (f < 0.46) {
    const x = (a - 0.5) * 1.55;
    const depth = Math.pow(b, 1.5);
    const jump = 0.012 * Math.max(0, Math.sin(t * 6.5 + x * 11 + c * 2)) * (1 - depth);
    return [x, -0.5 + depth * 0.36 + jump, 0.3 + 0.5 * (1 - b), 0];
  }
  if (f < 0.6) {
    const u = a * 4;
    const side = Math.floor(u);
    const k = u - side;
    const [x0, x1, y0, y1] = [-0.42, 0.42, -0.1, 0.3];
    const pts: [number, number][] = [
      [x0 + (x1 - x0) * k, y1],
      [x1, y1 - (y1 - y0) * k],
      [x0 + (x1 - x0) * k, y1 - 0.04],
      [x0, y1 - (y1 - y0) * k],
    ];
    return [...pts[side], 0.8, 1];
  }
  if (f < 0.86) {
    const beam = Math.floor(a * 6);
    const ox = -0.35 + beam * 0.14;
    const angle = Math.sin(t * 0.9 + beam * 1.7) * 0.55;
    const d = b * 0.75;
    const spread = (c - 0.5) * d * 0.16;
    const x = ox + Math.sin(angle) * d + Math.cos(angle) * spread;
    const y = 0.28 - Math.cos(angle) * d + Math.sin(angle) * spread;
    return [x, y, 0.75 * (1 - b), 2];
  }
  const side = a < 0.5 ? -1 : 1;
  return [side * (0.52 + (c - 0.5) * 0.1), -0.12 + b * 0.24, 0.45, 1];
};

const park: Scene = (i, n, t, a, b, c) => {
  const f = i / n;
  if (f < 0.3) {
    const x = (a - 0.5) * 1.6;
    return [x, -0.5 + b * 0.28 + 0.003 * Math.sin(t * 2 + i), 0.3 + 0.4 * (1 - b), 0];
  }
  const [cx, cy, r] = [0.36, 0.04, 0.24];
  if (f < 0.46) {
    const angle = a * TAU;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 0.85, 1];
  }
  if (f < 0.56) {
    const spoke = Math.floor(c * 10);
    const angle = (spoke / 10) * TAU + t * 0.22;
    return [cx + Math.cos(angle) * r * b, cy + Math.sin(angle) * r * b, 0.55, 1];
  }
  if (f < 0.64) {
    const cabin = Math.floor(a * 10);
    const angle = (cabin / 10) * TAU + t * 0.22;
    const x = cx + Math.cos(angle) * r + (b - 0.5) * 0.03;
    const y = cy + Math.sin(angle) * r - 0.02 + (c - 0.5) * 0.025;
    return [x, y, 0.9 * wave(t * 3 + cabin), 2];
  }
  if (f < 0.7) {
    const leg = a < 0.5 ? -1 : 1;
    return [cx + leg * 0.12 * b, cy - b * (cy + 0.1), 0.6, 1];
  }
  if (f < 0.9) {
    const x = -0.8 + a * 0.86;
    const track = 0.02 + 0.13 * Math.sin(x * 7.5) * (0.6 + 0.4 * Math.cos(x * 3));
    const rail = b < 0.5 ? 0 : -0.025;
    const head = ((t * 0.08) % 1) * 0.86 - 0.8;
    const near = Math.abs(x - head) < 0.06;
    return [x, track + rail, near ? 1 : 0.5, near ? 2 : 1];
  }
  return sky(a, b, c, t);
};

const stadium: Scene = (i, n, t, a, b, c) => {
  const f = i / n;
  const cy = -0.1;
  if (f < 0.62) {
    const angle = a * TAU;
    const radius = 0.46 + b * 0.33;
    const x = Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius * 0.42 + (radius - 0.46) * 0.32;
    const crest = (((angle - t * 0.9) % TAU) + TAU) % TAU;
    const lifted = crest < 0.5;
    return [x, y + (lifted ? 0.014 : 0), lifted ? 1 : 0.5 + 0.35 * c, lifted ? 2 : 0];
  }
  if (f < 0.8) {
    const u = a * 4;
    const side = Math.floor(u);
    const k = u - side;
    const [w, h] = [0.3, 0.12];
    if (c < 0.2) {
      const angle = b * TAU;
      return [Math.cos(angle) * 0.05, cy + Math.sin(angle) * 0.025, 0.7, 1];
    }
    const pts: [number, number][] = [
      [-w + 2 * w * k, cy + h],
      [w, cy + h - 2 * h * k],
      [-w + 2 * w * k, cy - h],
      [-w, cy + h - 2 * h * k],
    ];
    if (c < 0.3) return [(b - 0.5) * 0.002, cy + h - 2 * h * k, 0.7, 1];
    return [...pts[side], 0.75, 1];
  }
  if (f < 0.9) {
    const tower = Math.floor(a * 4);
    const x = [-0.72, -0.3, 0.3, 0.72][tower];
    if (c < 0.3) return [x + (b - 0.5) * 0.08, 0.36 + (c - 0.15) * 0.1, 0.95, 1];
    return [x, 0.05 + b * 0.3, 0.45, 0];
  }
  return sky(a, b, c, t);
};

const night: Scene = (i, n, t, a, b, c) => {
  const f = i / n;
  if (f < 0.24) {
    const x = (a - 0.5) * 1.6;
    const ridge = -0.02 + 0.07 * Math.sin(x * 4 + 1) + 0.03 * Math.sin(x * 11);
    return [x, ridge - b * b * 0.08, 0.7 - b * 0.4, b < 0.15 ? 1 : 0];
  }
  if (f < 0.46) {
    const y = -0.12 - b * 0.36;
    const x = 0.02 + a * 0.78 + 0.02 * Math.sin(t * 0.8 + y * 40);
    return [x, y, 0.25 + 0.5 * wave(t * 1.5 + y * 50 + a * 6), 2];
  }
  if (f < 0.62) {
    const tree = Math.floor(c * 5);
    const tx = [-0.72, -0.6, -0.48, 0.62, 0.74][tree];
    const base = -0.08 + (tree % 2) * 0.02;
    const height = 0.26 + (tree % 3) * 0.05;
    const y = base + b * height;
    const half = (1 - b) * 0.07;
    return [tx + (a - 0.5) * 2 * half, y, 0.5, 0];
  }
  if (f < 0.78) {
    if (c < 0.45) {
      // The fire itself: a flickering mound of embers.
      const angle = a * Math.PI;
      const radius = Math.sqrt(b) * 0.05;
      const flicker = 0.6 + 0.4 * wave(t * 9 + a * 20);
      return [-0.22 + Math.cos(angle) * radius, -0.36 + Math.sin(angle) * radius * 0.9 * flicker, flicker, 2];
    }
    const rise = (b + t * 0.25) % 1;
    const x = -0.22 + (c - 0.72) * 0.16 * rise + 0.025 * Math.sin(t * 2 + a * 9) * rise;
    return [x, -0.33 + rise * 0.2, (1 - rise) * 0.85, 2];
  }
  if (f < 0.86) {
    const x = -0.34 + a * 0.24;
    return [x, -0.37 + (b - 0.5) * 0.02, 0.6, 1];
  }
  if (f < 0.93) {
    const x = (a - 0.5) * 1.4 + 0.03 * Math.sin(t * 0.5 + c * 20);
    const y = -0.3 + b * 0.35 + 0.02 * Math.cos(t * 0.6 + a * 20);
    return [x, y, wave(t * 2 + c * 30) * 0.9, 2];
  }
  return sky(a, b, c, t);
};

export const scenes: Scene[] = [festival, concert, park, stadium, night];

export const places: Place[] = [
  {
    accent: "#ffb45e",
    you: { x: -0.18, y: -0.4 },
    friend: { name: "MAYA", x: 0.42, y: -0.17 },
    others: [
      { name: "THEO", x: -0.52, y: -0.24 },
      { name: "PRIYA", x: 0.12, y: -0.3 },
    ],
    metersPerUnit: 320,
  },
  {
    accent: "#ff7d6b",
    you: { x: 0.3, y: -0.44 },
    friend: { name: "THEO", x: -0.16, y: -0.19 },
    others: [
      { name: "MAYA", x: 0.58, y: -0.3 },
      { name: "SAM", x: -0.5, y: -0.36 },
    ],
    metersPerUnit: 120,
  },
  {
    accent: "#7fd6c8",
    you: { x: -0.5, y: -0.42 },
    friend: { name: "PRIYA", x: 0.32, y: -0.2 },
    others: [
      { name: "THEO", x: -0.22, y: -0.28 },
      { name: "MAYA", x: 0.62, y: -0.38 },
    ],
    metersPerUnit: 400,
  },
  {
    accent: "#c7e86f",
    you: { x: 0.08, y: -0.33 },
    friend: { name: "SAM", x: -0.6, y: 0.02 },
    others: [
      { name: "PRIYA", x: 0.62, y: -0.12 },
      { name: "THEO", x: 0.2, y: 0.12 },
    ],
    metersPerUnit: 260,
  },
  {
    accent: "#8fb8ff",
    you: { x: -0.3, y: -0.42 },
    friend: { name: "JO", x: 0.5, y: -0.06 },
    others: [
      { name: "MAYA", x: -0.12, y: -0.3 },
      { name: "SAM", x: -0.5, y: -0.28 },
    ],
    metersPerUnit: 300,
  },
];

const tones = ["#b97a45", "#ffe1b0"];

export function mountPlaces(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0,
    height = 0,
    dpr = 1,
    scale = 1,
    centerY = 0,
    frame = 0,
    visible = false,
    target = 0,
    shown = 0,
    clock = 0,
    last = performance.now();
  let count = 0;
  let seeds = new Float32Array(0);

  function seed(compact: boolean) {
    count = compact ? 1700 : 3000;
    seeds = new Float32Array(count * 3);
    for (let i = 0; i < seeds.length; i++) {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      seeds[i] = s - Math.floor(s);
    }
  }

  const toScreen = (x: number, y: number) =>
    [width / 2 + x * scale, centerY - y * scale] as const;

  function morph(index: number, local: number) {
    // Hold each place, then re-form during the middle of the scroll between them.
    return Math.min(1, Math.max(0, (local - 0.32) / 0.36)) * (index < scenes.length - 1 ? 1 : 0);
  }

  function draw(now: number) {
    frame = 0;
    if (!width || !height) return;
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const still = motion.matches;
    shown = still ? target : shown + (target - shown) * (1 - Math.exp(-elapsed * 6));
    if (!still) clock += elapsed;
    const t = clock;
    const index = Math.min(scenes.length - 1, Math.floor(shown));
    const raw = morph(index, shown - index);
    const k = raw * raw * (3 - 2 * raw);
    const from = scenes[index];
    const to = scenes[Math.min(scenes.length - 1, index + 1)];
    const accent = k > 0.5 ? places[index + 1].accent : places[index].accent;

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, width, height);
    const buckets: number[][] = [[], [], []];
    for (let i = 0; i < count; i++) {
      const a = seeds[i * 3],
        b = seeds[i * 3 + 1],
        c = seeds[i * 3 + 2];
      const p = from(i, count, t, a, b, c);
      let [x, y, alpha] = p;
      let tone = p[3];
      if (k > 0) {
        const q = to(i, count, t, a, b, c);
        // Each dot takes its own path, so the field swirls rather than slides.
        const swirl = Math.sin(k * Math.PI) * 0.08;
        x = x + (q[0] - x) * k + Math.cos(c * TAU) * swirl;
        y = y + (q[1] - y) * k + Math.sin(c * TAU) * swirl;
        alpha = alpha + (q[2] - alpha) * k;
        tone = k > 0.5 ? q[3] : tone;
      }
      const [sx, sy] = toScreen(x, y);
      if (sx < -3 || sx > width + 3 || sy < -3 || sy > height + 3) continue;
      buckets[tone].push(sx, sy, alpha);
    }
    const size = Math.max(1.3, Math.min(2.4, scale / 420));
    buckets.forEach((list, tone) => {
      ctx!.fillStyle = tone === 2 ? accent : tones[tone];
      for (let j = 0; j < list.length; j += 3) {
        ctx!.globalAlpha = Math.max(0, Math.min(1, list[j + 2]));
        ctx!.fillRect(list[j], list[j + 1], size, size);
      }
    });

    // People: only once the field has settled on a place.
    const settle = 1 - Math.sin(k * Math.PI);
    const place = places[k > 0.5 ? index + 1 : index];
    const drift = (name: string, value: number) =>
      still ? value : value + 0.012 * Math.sin(t * 0.4 + name.length * 1.7);
    const you = toScreen(place.you.x, place.you.y);
    const friend = toScreen(drift(place.friend.name, place.friend.x), drift(place.friend.name + "-", place.friend.y));
    ctx!.globalAlpha = settle;
    ctx!.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx!.textBaseline = "middle";
    ctx!.strokeStyle = place.accent;
    ctx!.lineWidth = 1.2;
    ctx!.setLineDash([4, 6]);
    ctx!.lineDashOffset = -t * 18;
    ctx!.beginPath();
    ctx!.moveTo(you[0], you[1]);
    ctx!.lineTo(friend[0], friend[1]);
    ctx!.stroke();
    ctx!.setLineDash([]);

    for (const other of place.others) {
      const [x, y] = toScreen(drift(other.name, other.x), drift(other.name + "-", other.y));
      ctx!.globalAlpha = settle * 0.75;
      ctx!.fillStyle = "#ffe1b0";
      ctx!.beginPath();
      ctx!.arc(x, y, 3, 0, TAU);
      ctx!.fill();
      ctx!.textAlign = x > width - 54 ? "right" : "left";
      ctx!.fillText(other.name, x + (x > width - 54 ? -9 : 9), y);
    }
    const pulse = still ? 0.4 : (t * 0.7) % 1;
    for (const [[x, y], label, strong] of [
      [you, "YOU", false],
      [friend, place.friend.name, true],
    ] as const) {
      ctx!.globalAlpha = settle * (1 - pulse);
      ctx!.strokeStyle = strong ? place.accent : "#ffe1b0";
      ctx!.beginPath();
      ctx!.arc(x, y, 5 + pulse * 24, 0, TAU);
      ctx!.stroke();
      ctx!.globalAlpha = settle;
      ctx!.fillStyle = strong ? place.accent : "#fff3df";
      ctx!.beginPath();
      ctx!.arc(x, y, strong ? 5 : 4, 0, TAU);
      ctx!.fill();
      ctx!.textAlign = x > width - 54 ? "right" : "left";
      ctx!.fillText(label, x + (x > width - 54 ? -12 : 12), y);
    }
    ctx!.globalAlpha = 1;
    if (!still && visible) frame = requestAnimationFrame(draw);
  }

  function request() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const compact = width < 620;
    scale = compact ? Math.min(width / 1.42, height / 2.7) : Math.min(width / 1.45, height / 1.05);
    centerY = compact ? height * 0.58 : height * 0.56;
    if (!count || (count === 1700) !== compact) seed(compact);
    request();
  }

  const sizer = new ResizeObserver(resize);
  sizer.observe(canvas);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      last = performance.now();
      request();
    }
  });
  viewport.observe(canvas);
  resize();
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(frame);
      sizer.disconnect();
      viewport.disconnect();
    },
    { once: true },
  );

  return {
    update(progress: number) {
      target = progress;
      request();
    },
  };
}
