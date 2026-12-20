import * as THREE from "three";
import parts from "./north-star-parts.json";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const layers = {
  Lid: 80,
  Touchscreen: 42,
  "Front shell": 0,
  "Circuit board": -25,
  Battery: -49,
  "Rear tray": -73,
};
export type Layer = keyof typeof layers;

// The concert and device explorer use the same read-only geometry.
let assembly: ArrayBuffer | undefined;
export async function loadAssembly(signal: AbortSignal) {
  if (assembly) return assembly;
  const response = await fetch("/north-star/rev1.bin", { signal });
  if (!response.ok || !response.body)
    throw new Error("North Star model unavailable");
  assembly = await new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  return assembly;
}

type Engraving = { group: string; names: string[] };
export type Reading = {
  name: string;
  meters: number;
  radians: number;
  engraving?: Engraving;
};

// One star per friend. The same names always trace the same constellation.
function makeInscription({ group, names }: Engraving) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(512, 512);
  ctx.strokeStyle = ctx.fillStyle = "#4c250f";
  ctx.shadowColor = "#ffdc9c";
  ctx.shadowOffsetY = 3;
  ctx.lineWidth = 5;
  for (const radius of [469, 486]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.stroke();
  }
  const stars = names.map((name, i) => {
    const seed = Array.from(name).reduce(
      (value, char) => (value * 31 + char.charCodeAt(0)) % 191,
      0,
    );
    return {
      x:
        (i - (names.length - 1) / 2) *
        Math.min(174, 568 / Math.max(1, names.length - 1)),
      y: -206 + seed,
    };
  });
  ctx.beginPath();
  for (const { x, y } of stars) ctx.lineTo(x, y);
  ctx.stroke();
  for (const { x, y } of stars) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fill(
      new Path2D("M0 -66 Q5 -6 49 0 Q5 6 0 66 Q-5 6 -49 0 Q-5 -6 0 -66"),
    );
    ctx.restore();
  }
  ctx.textAlign = "center";
  ctx.font = "italic bold 93px Georgia,serif";
  ctx.fillText(group, 0, 150, 740);
  ctx.font = "bold 33px monospace";
  ctx.fillText("N O R T H   S T A R", 0, 262);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const plaque = new THREE.Mesh(
    new THREE.CircleGeometry(22.7, 128),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  // The inside face of the hinged cover is at z=16.92 mm.
  plaque.rotation.x = Math.PI;
  return plaque;
}
function drawScreen(texture: THREE.CanvasTexture, reading: Reading) {
  const ctx = texture.image.getContext("2d")!;
  ctx.setTransform(1, 0, 0, 1, 256, 256);
  ctx.scale(0.5, 0.5);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#071318";
  ctx.fillRect(-512, -512, 1024, 1024);
  for (let index = 0; index < 120; index++) {
    ctx.fillStyle = index % 5 ? "#b9894b" : "#ffca76";
    ctx.fillRect(-2, -470, 4, index % 5 ? 16 : 41);
    ctx.rotate(Math.PI / 60);
  }
  ctx.fillStyle = "#ffeecc";
  ctx.font = "600 48px monospace";
  ctx.fillText(Array.from(reading.name.toUpperCase()).join(" "), 0, -292, 570);
  ctx.font = "600 100px Arial";
  ctx.fillText(reading.meters + " m", 0, 285);
  ctx.rotate(reading.radians);
  ctx.fillStyle = "#ffca76";
  ctx.shadowBlur = 21;
  ctx.shadowColor = "#ff9a3e66";
  ctx.fill(new Path2D("M0 -203 L144 165 L0 98 L-144 165 Z"));
  ctx.shadowBlur = 0;
  texture.needsUpdate = true;
}

function layerFor(name: string): Layer {
  if (name.startsWith("Hinged lid")) return "Lid";
  if (name.startsWith("Bonded capacitive touchscreen")) return "Touchscreen";
  if (name.startsWith("North-Star-PCB")) return "Circuit board";
  if (/Protected 500 mAh cell|Battery plug envelope/.test(name))
    return "Battery";
  if (
    /Rear tray|Captive power slider|Removable feedback modules|M2 x 10 nylon screws/.test(
      name,
    )
  )
    return "Rear tray";
  return "Front shell";
}

export function createCompass(
  buffer: ArrayBuffer,
  renderer: THREE.WebGLRenderer,
  engraving: HTMLImageElement,
) {
  const scene = new THREE.Scene();
  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, 0.04, 0.1, 100, {
    size: 128,
  });
  studio.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.37;
  const body = new THREE.Group();
  const lid = new THREE.Group();
  const hinge = new THREE.Vector3(0, 28, 17.25);
  scene.add(body);
  body.add(lid);
  const key = new THREE.DirectionalLight(0xffe9ce, 2.8);
  key.position.set(-4, 7, 4);
  const rim = new THREE.DirectionalLight(0xffb665, 9);
  rim.position.set(2, 3, -3);
  const strip = new THREE.DirectionalLight(0xffe0ad, 3.1);
  scene.add(
    key,
    rim,
    strip,
    new THREE.HemisphereLight(0xfff6ef, 0xd5bcaa, 0.3),
  );

  let offset = 0;
  const meshes = parts.map(({ vertices, indices, color, name }) => {
    const positions = Float32Array.from(
      new Int16Array(buffer, offset, vertices),
      (value) => value / 500,
    );
    offset += vertices * 2;
    const triangles = new Uint16Array(buffer, offset, indices);
    offset += indices * 2;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setIndex(new THREE.BufferAttribute(triangles, 1));
    geometry.computeVertexNormals();
    const layer = layerFor(name);
    const enamel =
      name.startsWith("Printed enclosure") || name.includes("Satin lid");
    const glass = name.includes("Integrated cover glass");
    const routing =
      /routing allowance|harness allowances|Cell and NTC bundle|Antenna coax|Two-wire lid harness/i.test(
        name,
      );
    const trim = /power slider|hinge pin|latch|ring_part/.test(name);
    const tint = enamel
      ? 0x96613b
      : trim
        ? 0xe5b27c
        : glass
          ? 0x33605c
          : new THREE.Color().fromArray(color);
    const material = new THREE.MeshStandardMaterial({
      color: tint,
      metalness: enamel ? 0.94 : trim ? 0.7 : 0.32,
      roughness: glass ? 0.16 : enamel ? 0.24 : 0.32,
      side: THREE.DoubleSide,
      transparent: routing || color[3] < 1,
      opacity: color[3],
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    if (layer === "Lid") {
      mesh.position.copy(hinge).negate();
      lid.add(mesh);
    } else body.add(mesh);
    return { mesh, layer, routing };
  });

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const displayTexture = new THREE.CanvasTexture(canvas);
  let previousReading = "";
  function addDial(display: boolean) {
    const map = display ? displayTexture : new THREE.Texture(engraving);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    const material = display
      ? new THREE.MeshBasicMaterial({ map, toneMapped: false })
      : new THREE.MeshStandardMaterial({
          map,
          roughness: 0.32,
          metalness: 0.54,
        });
    const dial = new THREE.Mesh(
      new THREE.CircleGeometry(display ? 22.8 : 24, 128),
      material,
    );
    dial.position.z = display ? 16.59 : 18.815;
    if (display) body.add(dial);
    else {
      dial.position.sub(hinge);
      lid.add(dial);
    }
    return dial;
  }

  let plaque: ReturnType<typeof makeInscription> | undefined;
  let inscription: Engraving | undefined;
  function clearInscription() {
    if (!plaque) return;
    lid.remove(plaque);
    plaque.geometry.dispose();
    plaque.material.map?.dispose();
    plaque.material.dispose();
    plaque = undefined;
  }
  const cover = addDial(false);
  const screen = addDial(true);
  const bounds = new THREE.Box3();
  const sample = new THREE.Vector3();

  return {
    scene,
    rim,
    body,
    key,
    strip,
    screen,
    layerMeshes(layer: Layer): THREE.Mesh[] {
      const group: THREE.Mesh[] = meshes
        .filter((part) => part.layer === layer && !part.routing)
        .map((part) => part.mesh);
      if (layer === "Lid") group.push(cover);
      if (layer === "Touchscreen") group.push(screen);
      return group;
    },
    setReading(reading: Reading) {
      if (reading.engraving !== inscription) {
        clearInscription();
        inscription = reading.engraving;
        if (inscription) {
          plaque = makeInscription(inscription);
          plaque.position.set(0, 0, 16.9).sub(hinge);
          lid.add(plaque);
        }
      }
      const key = [
        reading.name,
        reading.meters,
        reading.radians.toFixed(2),
      ].join("|");
      if (key === previousReading) return;
      previousReading = key;
      drawScreen(displayTexture, reading);
    },
    pose(spread: number, opening: number, offsets = layers) {
      lid.rotation.x = -opening * THREE.MathUtils.degToRad(112);
      lid.position.copy(hinge);
      lid.position.z += offsets.Lid * spread;
      screen.position.z = 16.59 + offsets.Touchscreen * spread;
      bounds.makeEmpty();
      for (const { mesh, layer, routing } of meshes) {
        if (layer !== "Lid") mesh.position.z = offsets[layer] * spread;
        if (routing) {
          mesh.visible = spread < 0.1;
          mesh.material.opacity = Math.max(0, 1 - spread * 10);
        }
      }
      body.updateMatrixWorld(true);
      for (let index = 0; index < 32; index++) {
        const angle = (index * Math.PI) / 16;
        const horizontal = 29 * Math.cos(angle);
        const vertical = 29 * Math.sin(angle);
        bounds.expandByPoint(
          sample
            .set(horizontal, vertical, offsets["Rear tray"] * spread)
            .applyMatrix4(body.matrixWorld),
        );
        bounds.expandByPoint(
          sample
            .set(horizontal, vertical, screen.position.z)
            .applyMatrix4(body.matrixWorld),
        );
        bounds.expandByPoint(
          sample
            .set(horizontal, vertical - 28, 1.55)
            .applyMatrix4(lid.matrixWorld),
        );
      }
      return bounds;
    },
    dispose() {
      clearInscription();
      environment.dispose();
      for (const { mesh } of meshes) {
        mesh.material.dispose();
        mesh.geometry.dispose();
      }
      for (const dial of [cover, screen]) {
        dial.geometry.dispose();
        dial.material.map?.dispose();
        dial.material.dispose();
      }
    },
  };
}
