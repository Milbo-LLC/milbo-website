// A dotted, topographic night landscape drawn on a 2D canvas.
// Works without WebGL, so it also sits behind the still-image fallback.

type Camera = { x: number; y: number; z: number; pitch: number };

const keyframes: Camera[] = [
  { x: 0, y: 40, z: -44, pitch: 0.5 },
  { x: 9, y: 19, z: 16, pitch: 0.36 },
  { x: -2, y: 12, z: 28, pitch: -0.15 },
];
const friends = [
  { name: "ALEX", x: 16, z: 70 },
  { name: "SAM", x: -32, z: 56 },
  { name: "JO", x: -12, z: 112 },
  { name: "RIO", x: 40, z: 128 },
];

const ground = (x: number, z: number) =>
  6.2 * Math.sin(x * 0.075 + z * 0.048) +
  3.6 * Math.sin(x * 0.16 - z * 0.105 + 1.3) +
  2.2 * Math.sin(z * 0.2 + x * 0.034 + 0.4) -
  4;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

function cameraAt(progress: number): Camera {
  const index = Math.min(1, Math.floor(progress));
  const t = ease(Math.min(1, Math.max(0, progress - index)));
  const [a, b] = [keyframes[index], keyframes[index + 1]];
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    z: mix(a.z, b.z, t),
    pitch: mix(a.pitch, b.pitch, t),
  };
}

export function mountField(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0,
    height = 0,
    dpr = 1,
    frame = 0,
    visible = true,
    target = 0,
    shown = 0,
    pointer = 0,
    sway = 0,
    last = performance.now();

  let terrain = new Float32Array(0);
  let contour = new Uint8Array(0);
  function build() {
    const compact = width < 620;
    const columns = compact ? 92 : 156;
    const rows = compact ? 104 : 144;
    terrain = new Float32Array(columns * rows * 3);
    contour = new Uint8Array(columns * rows);
    let i = 0;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column / (columns - 1) - 0.5) * 210;
        const z = (row / (rows - 1)) * 210;
        const y = ground(x, z);
        terrain.set([x, y, z], i * 3);
        const band = (((y + 40) / 2.6) % 1 + 1) % 1;
        contour[i++] = band < 0.11 ? 1 : 0;
      }
    }
  }

  const stars = Array.from({ length: 260 }, (_, index) => {
    const seed = Math.sin(index * 91.7) * 43758.5;
    const r = seed - Math.floor(seed);
    const s = Math.sin(index * 12.9) * 9631.3;
    const q = s - Math.floor(s);
    return {
      x: (r - 0.5) * 520,
      y: 18 + q * 190,
      z: 220 + ((r * 7) % 1) * 120,
      phase: q * 6.3,
    };
  });

  function project(
    camera: Camera,
    px: number,
    py: number,
    pz: number,
    focal: number,
  ) {
    const dx = px - camera.x,
      dy = py - camera.y,
      dz = pz - camera.z;
    const sin = Math.sin(camera.pitch),
      cos = Math.cos(camera.pitch);
    const depth = -dy * sin + dz * cos;
    if (depth < 1.5) return null;
    const up = dy * cos + dz * sin;
    return {
      x: width / 2 + (dx / depth) * focal,
      y: height / 2 - (up / depth) * focal,
      depth,
    };
  }

  function draw(now: number) {
    frame = 0;
    if (!width || !height) return;
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const still = motion.matches;
    shown = still ? target : mix(shown, target, 1 - Math.exp(-elapsed * 5));
    if (!still) sway += elapsed;
    const camera = cameraAt(shown);
    camera.x += pointer * 6 + (still ? 0 : Math.sin(sway * 0.12) * 2.2);
    const focal = Math.max(width, height) * 0.52;

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, width, height);

    // Stars
    ctx!.fillStyle = "#ffe9c9";
    for (const star of stars) {
      const p = project(camera, star.x, star.y, star.z, focal);
      if (!p || p.y < -4 || p.y > height) continue;
      const twinkle = still ? 0.7 : 0.55 + 0.45 * Math.sin(sway * 1.4 + star.phase);
      ctx!.globalAlpha = 0.25 + 0.55 * twinkle;
      const size = 0.7 + 0.9 * twinkle;
      ctx!.fillRect(p.x, p.y, size, size);
    }

    // Terrain, in two passes so the contour lines read as engraved brass.
    for (const pass of [0, 1]) {
      ctx!.fillStyle = pass ? "#ffd59a" : "#c4824a";
      for (let i = 0; i < contour.length; i++) {
        if (contour[i] !== pass) continue;
        const p = project(
          camera,
          terrain[i * 3],
          terrain[i * 3 + 1],
          terrain[i * 3 + 2],
          focal,
        );
        if (!p || p.x < -2 || p.x > width + 2 || p.y < -2 || p.y > height + 2)
          continue;
        const fog = Math.max(0, 1 - p.depth / 240);
        ctx!.globalAlpha = Math.min(1, fog * (pass ? 1.25 : 0.7));
        const size = Math.min(3, Math.max(1.1, (focal * 0.045) / p.depth));
        ctx!.fillRect(p.x, p.y, size, size);
      }
    }

    // Friends
    const focus = Math.max(0, 1 - Math.abs(shown - 1) * 1.4);
    ctx!.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx!.textBaseline = "middle";
    for (const friend of friends) {
      const p = project(
        camera,
        friend.x,
        ground(friend.x, friend.z) + 0.6,
        friend.z,
        focal,
      );
      if (!p || p.x < -40 || p.x > width + 40 || p.y < 0 || p.y > height)
        continue;
      const alex = friend.name === "ALEX";
      const strength = alex ? 0.55 + 0.45 * focus : 0.55 - 0.3 * focus;
      const pulse = still ? 0.5 : (((sway * 0.55 + friend.x * 0.01) % 1) + 1) % 1;
      ctx!.globalAlpha = strength * (1 - pulse);
      ctx!.strokeStyle = alex ? "#ffca76" : "#e8b98a";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, 4 + pulse * 22, 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.globalAlpha = strength;
      ctx!.fillStyle = alex ? "#ffd79a" : "#f3cfa7";
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, alex ? 3.2 : 2.4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillRect(p.x + 8, p.y, 14, 1);
      const meters = Math.round(
        Math.hypot(friend.x - camera.x, friend.z - camera.z) * 0.73,
      );
      ctx!.fillText(`${friend.name} · ${meters} M`, p.x + 26, p.y);
    }
    ctx!.globalAlpha = 1;

    if (!still && visible) frame = requestAnimationFrame(draw);
  }

  function request() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const compactBefore = width < 620;
    width = rect.width;
    height = rect.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!terrain.length || compactBefore !== width < 620) build();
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
  motion.addEventListener("change", request, { signal });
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
    pointer(offset: number) {
      pointer = motion.matches ? 0 : offset;
      request();
    },
  };
}
