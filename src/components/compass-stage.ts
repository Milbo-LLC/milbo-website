import * as THREE from "three";
import { createCompass, loadAssembly, type Reading } from "./compass-model";

export type View = {
  concert?: Reading;
  progress: number;
  inspection: { open: boolean; spread: number } | null;
};

const clamp = (value: number) => THREE.MathUtils.clamp(value, 0, 1);
const smooth = (value: number) => THREE.MathUtils.smoothstep(value, 0, 1);
const poses = [
  { tilt: -0.94, yaw: -0.32, angle: 0.19, roll: -0.24, spread: 0, lid: 0 },
  { tilt: -0.54, yaw: -0.15, angle: -0.21, roll: -0.19, spread: 0, lid: 1 },
  { tilt: -1.14, yaw: 0.03, angle: -0.32, roll: -1.09, spread: 1, lid: 0 },
];

export function storyPose(progress: number) {
  const chapter = Math.min(1, Math.floor(progress));
  const amount = smooth((progress - chapter - 0.07) / 0.77);
  const blend = (key: keyof (typeof poses)[number]) =>
    THREE.MathUtils.lerp(poses[chapter][key], poses[chapter + 1][key], amount);
  return {
    tilt: blend("tilt"),
    yaw: blend("yaw"),
    angle: blend("angle") + Math.sin(Math.PI * amount) * 0.62,
    roll: blend("roll"),
    spread: blend("spread"),
    lid: blend("lid"),
  };
}

export async function createStage(
  host: HTMLDivElement,
  signal: AbortSignal,
  unavailable: () => void,
) {
  const engraving = new Image();
  engraving.src = "/north-star/dial.webp";
  const [buffer] = await Promise.all([
    loadAssembly(signal),
    engraving.decode(),
  ]);
  signal.throwIfAborted();
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  camera.position.z = 500;
  let model: ReturnType<typeof createCompass>;
  try {
    model = createCompass(buffer, renderer, engraving);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const canvas = renderer.domElement;
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", unavailable, { signal });
  signal.addEventListener(
    "abort",
    () => {
      canvas.remove();
      model.dispose();
      renderer.dispose();
    },
    { once: true },
  );
  return { renderer, camera, model };
}

export async function mountCompass(
  host: HTMLDivElement,
  hit: HTMLDivElement,
  signal: AbortSignal,
  unavailable: () => void,
) {
  const { renderer, camera, model } = await createStage(
    host,
    signal,
    unavailable,
  );
  signal.throwIfAborted();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const aim = new THREE.Quaternion(),
    rotation = new THREE.Quaternion(),
    roll = new THREE.Quaternion();
  const forward = new THREE.Vector3(0, 0, 1);
  const center = new THREE.Vector3();
  let width = 0,
    height = 0,
    frame = 0,
    last = 0,
    pointer = 0,
    highlight = 0,
    lid = 0;
  let current: View = { progress: 0, inspection: null };
  const start = performance.now();

  function request() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = 0;
    if (!height || !width) return;
    const elapsed = Math.min(0.09, (now - last) / 1000);
    last = now;
    const { progress, inspection } = current;
    const concert = current.concert;
    const compact = width <= 620;
    const pose = storyPose(progress);
    const intro =
      motion.matches || inspection || progress > 0
        ? 0
        : smooth(1 - (now - start) / 1350);
    const spread = inspection?.spread ?? pose.spread;
    const target = inspection ? Number(inspection.open) : pose.lid;
    const ease = (speed: number) =>
      motion.matches ? 1 : 1 - Math.exp(-elapsed * speed);
    lid = inspection ? THREE.MathUtils.lerp(lid, target, ease(9)) : target;
    if (Math.abs(lid - target) < 0.001) lid = target;
    highlight = THREE.MathUtils.lerp(highlight, pointer, ease(8));
    rotation.slerp(aim, ease(17));
    if (
      intro > 0 ||
      lid !== target ||
      rotation.angleTo(aim) > 0.001 ||
      Math.abs(highlight - pointer) > 0.002
    )
      request();

    const tilt = inspection ? -0.86 - 0.27 * spread : pose.tilt;
    const spin = inspection ? -0.24 - 0.72 * spread : pose.roll;
    model.body.quaternion
      .setFromEuler(
        new THREE.Euler(
          tilt - intro * 0.28,
          pose.yaw,
          pose.angle + intro * 0.42,
        ),
      )
      .premultiply(roll.setFromAxisAngle(forward, spin - intro * 0.11))
      .premultiply(rotation);
    const { min, max } = model.pose(spread, lid);
    const zoom =
      inspection || compact || concert
        ? 0
        : smooth((progress - 0.61) / 0.31) * smooth((1.37 - progress) / 0.28);
    const maxHeight = concert
      ? 0.92
      : (compact ? 0.46 : 0.566) * (inspection ? 0.82 : 1);
    const maxWidth = concert
      ? 0.91
      : compact
        ? 0.81
        : 0.52 + (inspection ? 0.2 : 0.1) * spread;
    const shift =
      concert || compact || inspection
        ? 0
        : 0.14 * smooth((progress - 0.3) / 0.6);
    const scale =
      THREE.MathUtils.lerp(
        Math.min(
          (width * maxWidth) / (max.x - min.x),
          (height * maxHeight) / (max.y - min.y),
        ),
        Math.min(width * 0.502, height * 0.76) / 55,
        zoom,
      ) *
      (1 + intro * 0.09);
    const vertical = concert
      ? 0.5
      : (compact ? 0.56 : 0.593) - (inspection ? 0.047 : 0);
    camera.right = width / (2 * scale);
    camera.top = height / (2 * scale);
    camera.left = -camera.right;
    camera.bottom = -camera.top;
    camera.position.x = (min.x + max.x) / 2 - (shift * width) / scale;
    camera.position.y =
      (min.y + max.y) / 2 + ((vertical - 0.5) * height) / scale;
    if (zoom > 0) {
      model.screen.getWorldPosition(center);
      camera.position.x = THREE.MathUtils.lerp(
        camera.position.x,
        center.x - (0.208 * width) / scale,
        zoom,
      );
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        center.y + (0.013 * height) / scale,
        zoom,
      );
    }
    camera.updateProjectionMatrix();
    Object.assign(hit.style, {
      left: width / 2 + (min.x - camera.position.x) * scale + "px",
      top: height / 2 - (max.y - camera.position.y) * scale + "px",
      width: (max.x - min.x) * scale + "px",
      height: (max.y - min.y) * scale + "px",
    });
    const approach = inspection ? 0.42 : clamp((progress - 0.69) / 0.55);
    model.setReading(
      concert ?? {
        name: "Alex",
        meters: Math.round(84 - 81 * approach),
        radians: 0.75 * (1 - approach) + Math.sin(approach * 6) * 0.31,
      },
    );
    model.key.position.set(
      -4 + Math.sin(progress * 3) * 4 + highlight * 5 + intro * 10,
      5,
      3.5,
    );
    model.strip.position.set(
      4 * Math.cos(progress * 2) + highlight * 6 - intro * 10,
      -2,
      1.2,
    );
    // Move the rim light clear of the exposed board as the layers fan out.
    if (concert) model.rim.position.x = 2 + 8 * spread;
    renderer.render(model.scene, camera);
  }

  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (width && height) renderer.setSize(width, height, false);
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );

  return {
    update(view: View) {
      if (
        view.progress !== current.progress ||
        (!view.inspection && current.inspection)
      )
        aim.identity();
      current = view;
      request();
    },
    pose: storyPose,
    reset() {
      aim.identity();
      request();
    },
    light(offset: number) {
      pointer = motion.matches ? 0 : offset;
      request();
    },
    rotate(horizontal: number, vertical: number) {
      const distance = Math.hypot(horizontal, vertical);
      if (!distance) return;
      const axis = new THREE.Vector3(vertical, horizontal, 0).normalize();
      aim
        .premultiply(
          new THREE.Quaternion().setFromAxisAngle(axis, distance * 0.009),
        )
        .normalize();
      request();
    },
  };
}
