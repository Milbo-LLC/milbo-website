import * as THREE from "three";
import type { Layer } from "../compass-model";
import { createStage } from "../compass-stage";

// Centre planes and separation distances in CAD millimetres. The cutaway
// leaves extra space around the shell for its two callouts.
const layers: Record<Layer, number> = {
  Lid: 74,
  Touchscreen: 46,
  "Front shell": 12,
  "Circuit board": -27,
  Battery: -55,
  "Rear tray": -84,
};
const planes: Record<Layer, number> = {
  Lid: 17,
  Touchscreen: 15,
  "Front shell": 9,
  "Circuit board": 9,
  Battery: 4,
  "Rear tray": 4,
};
const ease = (value: number) => THREE.MathUtils.smoothstep(value, 0, 1);

export async function mountDevice(
  host: HTMLDivElement,
  signal: AbortSignal,
  unavailable: () => void,
) {
  const { renderer, camera, model } = await createStage(
    host,
    signal,
    unavailable,
  );
  signal.throwIfAborted();
  // Supersample the fine edges of the PCB even on standard-density displays.
  renderer.setPixelRatio(2);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const names = Object.keys(layers) as Layer[];
  const parts = names.map((name) => ({
    name,
    objects: model.layerMeshes(name),
  }));
  const targets = parts.flatMap((part) => part.objects);
  const ray = new THREE.Raycaster();
  const rotation = new THREE.Quaternion(),
    aim = new THREE.Quaternion();
  const center = new THREE.Vector3(),
    point = new THREE.Vector3();
  const normal = new THREE.Vector3(0, 0, 1);
  const roll = new THREE.Quaternion();
  const annotations = host.querySelector<SVGSVGElement>(".device-annotations")!;
  const pins = host.querySelectorAll<HTMLElement>("[data-pin]");
  model.setReading({ name: "Maya", meters: 26, radians: 0.62 });
  model.rim.position.set(9, 3, -4);
  model.key.position.set(-3, 4, 4);
  model.strip.position.set(4, -2, 1);
  let width = 0,
    height = 0,
    frame = 0,
    last = 0;
  let current: Layer | null = null,
    goal: Layer | null = null;
  let focus = 0,
    opened = 0,
    visible = false;

  function request() {
    if (!frame && visible && !signal.aborted)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!width || !height) return;
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Retract to the assembly before moving to a different part.
    if (motion.matches) {
      current = goal;
      focus = goal ? 1 : 0;
      opened = 1;
    }
    if (focus === 0) current = goal;
    const entering = current === goal && current !== null;
    focus = THREE.MathUtils.clamp(
      focus + delta * (entering ? 1.75 : -2.4),
      0,
      1,
    );
    opened = Math.min(1, opened + delta * 1.25);
    const t = ease(focus);
    const base = 0.18 + ease(opened) * 0.9;
    const spread = base + t * 4.2;
    rotation.slerp(aim, motion.matches ? 1 : 1 - Math.exp(-delta * 17));
    host.toggleAttribute(
      "data-assembled",
      opened === 1 && !current && !goal && rotation.angleTo(aim) < 0.001,
    );
    const tilt =
      current === "Front shell" || current === "Rear tray" ? -0.83 : -0.49;
    model.body.quaternion
      .setFromEuler(
        new THREE.Euler(THREE.MathUtils.lerp(-1.15, tilt, t), -0.08, -0.1),
      )
      .premultiply(
        roll.setFromAxisAngle(normal, THREE.MathUtils.lerp(-0.73, -0.2, t)),
      )
      .premultiply(rotation);
    const bounds = model.pose(spread, 0, layers);
    const size = bounds.getSize(point);
    const overviewScale = Math.min(
      (width * 0.85) / size.x,
      (height * 0.92) / size.y,
    );
    const closeScale =
      Math.min(width * 0.8, height * 0.79) / (current === "Battery" ? 42 : 58);
    const scale = THREE.MathUtils.lerp(overviewScale, closeScale, t);
    bounds.getCenter(center);
    function layerCenter(name: Layer) {
      return point
        .set(0, 0, planes[name] + layers[name] * spread)
        .applyMatrix4(model.body.matrixWorld);
    }
    // Cancel the added separation for the chosen part so it moves toward
    // the centre while the remaining layers slide out of frame.
    if (current)
      center.lerp(layerCenter(current), 1 - ((1 - t) * base) / spread);
    camera.position.set(center.x, center.y, 500);
    camera.right = width / (2 * scale);
    camera.left = -camera.right;
    camera.top = height / (2 * scale);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    for (const [i, { name, objects }] of parts.entries()) {
      for (const object of objects)
        object.visible = t < 0.72 || name === current;
      if (!current && pins[i]) {
        const pos = layerCenter(name);
        const x = width / 2 + (pos.x - center.x) * scale;
        const y = height / 2 - (pos.y - center.y) * scale;
        pins[i].style.left = x + "px";
        pins[i].style.top = y + "px";
        pins[i].style.setProperty(
          "--offset",
          Math.min(scale * 43, width * 0.35) + "px",
        );
      }
    }
    // Label only the rest pose. Hide the callouts while the user orbits.
    const settled =
      focus === 1 && current === goal && rotation.angleTo(aim) < 0.001;
    annotations.style.opacity = settled ? "1" : "0";
    if (settled && current) {
      const zOffset = layers[current] * spread;
      for (const line of annotations.querySelectorAll("line")) {
        const [x, y, z] = line.dataset.point!.split(",").map(Number);
        point.set(x, y, z + zOffset).applyMatrix4(model.body.matrixWorld);
        line.setAttribute(
          "x2",
          String(width / 2 + (point.x - center.x) * scale),
        );
        line.setAttribute(
          "y2",
          String(height / 2 - (point.y - center.y) * scale),
        );
      }
    }
    renderer.render(model.scene, camera);
    if (
      opened < 1 ||
      current !== goal ||
      focus !== (goal ? 1 : 0) ||
      rotation.angleTo(aim) > 0.001
    )
      request();
  }
  const resize = new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (width && height) renderer.setSize(width, height, false);
    request();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  });
  observer.observe(host);
  resize.observe(host);
  signal.addEventListener(
    "abort",
    () => {
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
  return {
    select(layer: Layer | null) {
      annotations.style.opacity = "0";
      goal = layer;
      aim.identity();
      request();
    },
    rotate(dx: number, dy: number) {
      const axis = new THREE.Vector3(dy, dx, 0).normalize();
      aim
        .premultiply(
          new THREE.Quaternion().setFromAxisAngle(
            axis,
            Math.hypot(dx, dy) * 0.009,
          ),
        )
        .normalize();
      request();
    },
    pick(x: number, y: number) {
      if (current || goal) return null;
      const rect = host.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(
          ((x - rect.left) / rect.width) * 2 - 1,
          1 - ((y - rect.top) / rect.height) * 2,
        ),
        camera,
      );
      const hit = ray.intersectObjects(targets, false)[0];
      return hit
        ? parts.find((part) => part.objects.some((o) => o === hit.object))?.name
        : null;
    },
  };
}
