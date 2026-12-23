import * as THREE from "three";

const mount = document.querySelector("#scene");
const loading = document.querySelector("#loading");
const replayButton = document.querySelector("#replay");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x160b16, 0.055);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 2.5, 10.5);
camera.lookAt(0, 1.25, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffd9eb, 0x241126, 2.0));
const keyLight = new THREE.DirectionalLight(0xffd5e8, 3.0);
keyLight.position.set(-4, 7, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0xff70b5, 75, 12);
rimLight.position.set(3, 3, -3);
scene.add(rimLight);
const fillLight = new THREE.PointLight(0xffc5df, 35, 10);
fillLight.position.set(-3, 1, 4);
scene.add(fillLight);

const bouquet = new THREE.Group();
scene.add(bouquet);

const pinks = [0xf5a8c6, 0xe982ad, 0xffc3d8, 0xd96f9c, 0xf7b6d0];
const petalMaterials = pinks.map(c => new THREE.MeshStandardMaterial({
  color: c, roughness: 0.48, metalness: 0.02, side: THREE.DoubleSide
}));
const leafMat = new THREE.MeshStandardMaterial({ color: 0x47764e, roughness: 0.78, side: THREE.DoubleSide });
const stemMat = new THREE.MeshStandardMaterial({ color: 0x355b3c, roughness: 0.85 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5ca75, roughness: 0.42, metalness: 0.15 });
const darkPink = new THREE.MeshStandardMaterial({ color: 0x9e416d, roughness: 0.65 });

function makeStem(x, y, z, height, lean = 0) {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(x, 0.15, z),
    new THREE.Vector3(x + lean * 0.4, height * 0.55, z),
    new THREE.Vector3(x + lean, height, z)
  );
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.027, 7, false), stemMat);
  bouquet.add(mesh);
  // leaves along stem
  for (let i = 0; i < 2; i++) {
    const t = 0.32 + i * 0.25;
    const p = curve.getPoint(t);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), leafMat);
    leaf.position.copy(p);
    leaf.position.x += i % 2 ? -0.2 : 0.2;
    leaf.rotation.z = i % 2 ? 0.55 : -0.55;
    leaf.scale.set(0.22, 0.075, 0.045);
    bouquet.add(leaf);
  }
  return new THREE.Vector3(x + lean, height, z);
}

function makeFlower(center, size, kind, index) {
  const flower = new THREE.Group();
  flower.position.copy(center);
  bouquet.add(flower);
  flower.userData.phase = index * 0.7;
  flower.userData.baseScale = 1;

  const petalCount = kind === "lily" ? 6 : 12;
  for (let layer = 0; layer < (kind === "lily" ? 1 : 2); layer++) {
    const count = layer === 0 ? petalCount : 9;
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2 + (layer ? 0.18 : 0);
      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(1, 20, 14),
        petalMaterials[(index + i + layer * 2) % petalMaterials.length]
      );
      petal.position.set(Math.cos(angle) * size * (layer ? 0.25 : 0.35),
                         layer ? 0.035 : 0,
                         Math.sin(angle) * size * (layer ? 0.25 : 0.35));
      petal.scale.set(size * (kind === "lily" ? 0.23 : layer ? 0.22 : 0.25),
                      size * (kind === "lily" ? 0.12 : 0.105),
                      size * (kind === "lily" ? 0.52 : 0.43));
      petal.rotation.y = -angle;
      petal.rotation.x = kind === "lily" ? -0.2 : -0.48;
      petal.userData.open = 1;
      flower.add(petal);
    }
  }

  const centerBall = new THREE.Mesh(
    new THREE.SphereGeometry(size * (kind === "lily" ? 0.16 : 0.19), 20, 16),
    kind === "lily" ? goldMat : darkPink
  );
  centerBall.position.y = 0.08;
  flower.add(centerBall);

  if (kind === "rose") {
    for (let i = 0; i < 5; i++) {
      const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), petalMaterials[(index + i) % petalMaterials.length]);
      const a = i * Math.PI * 2 / 5;
      inner.position.set(Math.cos(a) * size * 0.12, 0.12, Math.sin(a) * size * 0.12);
      inner.scale.set(size * 0.14, size * 0.08, size * 0.2);
      inner.rotation.y = -a;
      flower.add(inner);
    }
  }
  return flower;
}

// Flower positions are arranged in a rounded, layered bouquet.
const flowerSpecs = [
  [-1.65, 2.75, 0.15, 0.60, "lily"],
  [-0.85, 3.55, 0.35, 0.58, "rose"],
  [0.05, 3.85, -0.15, 0.65, "lily"],
  [0.95, 3.45, 0.25, 0.62, "rose"],
  [1.65, 2.75, 0.1, 0.57, "lily"],
  [-1.25, 2.35, 0.65, 0.55, "rose"],
  [-0.35, 2.65, 0.7, 0.63, "lily"],
  [0.65, 2.55, 0.65, 0.60, "rose"],
  [1.35, 2.2, 0.5, 0.49, "rose"],
  [-1.8, 1.95, 0.0, 0.46, "rose"]
];

const flowers = [];
flowerSpecs.forEach(([x, y, z, size, kind], i) => {
  const stemTop = makeStem(x * 0.55, y, z, y, x * 0.13);
  const f = makeFlower(stemTop, size, kind, i);
  f.scale.setScalar(0.001);
  flowers.push(f);
});

// Tiny filler buds
for (let i = 0; i < 18; i++) {
  const a = i * 2.399;
  const x = Math.cos(a) * (0.7 + (i % 4) * 0.2);
  const y = 1.7 + (i % 5) * 0.43;
  const z = 0.3 + Math.sin(a) * 0.55;
  const bud = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), petalMaterials[i % petalMaterials.length]);
  bud.position.set(x, y, z);
  bouquet.add(bud);
}

// Cone-shaped pink wrapping, open at top.
const wrapperMat = new THREE.MeshStandardMaterial({
  color: 0xd98cac, roughness: 0.56, metalness: 0.02,
  side: THREE.DoubleSide
});
const wrapper = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.8, 64, 1, true), wrapperMat);
wrapper.position.set(0, 1.15, 0);
wrapper.rotation.x = Math.PI;
bouquet.add(wrapper);

// Front folded paper panels
for (const side of [-1, 1]) {
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 2.0),
    new THREE.MeshStandardMaterial({ color: side < 0 ? 0xf0b4ca : 0xc9769a, roughness: 0.65, side: THREE.DoubleSide })
  );
  panel.position.set(side * 0.42, 0.85, 0.78);
  panel.rotation.y = side * -0.28;
  panel.rotation.x = -0.12;
  bouquet.add(panel);
}

// Ribbon band around wrapper
const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xffe4ef, roughness: 0.35, side: THREE.DoubleSide });
const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.075, 10, 64), ribbonMat);
ribbon.position.set(0, 0.9, 0);
ribbon.rotation.x = Math.PI / 2;
ribbon.scale.set(1, 0.55, 1);
bouquet.add(ribbon);

// Bow loops and tails
function makeBowLoop(x, y, z, rotation) {
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 32), ribbonMat);
  loop.position.set(x, y, z);
  loop.rotation.set(0.3, rotation, 0.4);
  loop.scale.set(1.1, 0.7, 0.7);
  bouquet.add(loop);
}
makeBowLoop(-0.22, 1.12, 0.88, -0.5);
makeBowLoop(0.22, 1.12, 0.88, 0.5);
const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), ribbonMat);
knot.position.set(0, 1.1, 0.95);
bouquet.add(knot);
for (const side of [-1, 1]) {
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.65), ribbonMat);
  tail.position.set(side * 0.16, 0.72, 0.91);
  tail.rotation.z = side * -0.3;
  bouquet.add(tail);
}

// Butterfly with separate wings that flap.
const butterfly = new THREE.Group();
scene.add(butterfly);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8),
  new THREE.MeshStandardMaterial({ color: 0x5b354c, roughness: 0.5 }));
body.rotation.x = Math.PI / 2;
butterfly.add(body);

const wingMat = new THREE.MeshStandardMaterial({
  color: 0xff9fca, emissive: 0x6e214a, emissiveIntensity: 0.25,
  side: THREE.DoubleSide, roughness: 0.38
});
const leftWing = new THREE.Group();
const rightWing = new THREE.Group();
butterfly.add(leftWing, rightWing);
function addWing(group, mirror) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(mirror * 0.05, 0.48, mirror * 0.55, 0.55, mirror * 0.48, 0.16);
  shape.bezierCurveTo(mirror * 0.43, -0.08, mirror * 0.15, -0.12, 0, 0);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 20), wingMat);
  group.add(mesh);
}
addWing(leftWing, -1);
addWing(rightWing, 1);
leftWing.position.x = -0.025;
rightWing.position.x = 0.025;

// Antennae
const antennaMat = new THREE.MeshStandardMaterial({ color: 0xf4c5da });
for (const s of [-1, 1]) {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(s * 0.015, 0.12, 0),
    new THREE.Vector3(s * 0.11, 0.28, 0),
    new THREE.Vector3(s * 0.2, 0.23, 0)
  );
  butterfly.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.008, 5, false), antennaMat));
}

// Ambient floating dust/sparkles
const sparkleGeometry = new THREE.BufferGeometry();
const sparklePositions = [];
for (let i = 0; i < 100; i++) {
  sparklePositions.push((Math.random() - 0.5) * 6, Math.random() * 5.5, (Math.random() - 0.5) * 3);
}
sparkleGeometry.setAttribute("position", new THREE.Float32BufferAttribute(sparklePositions, 3));
const sparklePoints = new THREE.Points(sparkleGeometry, new THREE.PointsMaterial({
  color: 0xffc5df, size: 0.035, transparent: true, opacity: 0.8
}));
scene.add(sparklePoints);

// Soft ground shadow
const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(1.65, 48),
  new THREE.MeshBasicMaterial({ color: 0x09050b, transparent: true, opacity: 0.55 })
);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = -0.05;
shadow.scale.set(1.2, 0.45, 1);
scene.add(shadow);

// Responsive sizing
function resize() {
  const w = mount.clientWidth;
  const h = mount.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = w < 500 ? 12.2 : 10.5;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(mount);
resize();

// Drag to rotate; automatic rotation resumes when released.
let dragging = false;
let previousX = 0;
let velocity = 0;
renderer.domElement.addEventListener("pointerdown", e => {
  dragging = true;
  previousX = e.clientX;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener("pointermove", e => {
  if (!dragging) return;
  const dx = e.clientX - previousX;
  bouquet.rotation.y += dx * 0.009;
  velocity = dx * 0.0007;
  previousX = e.clientX;
});
function stopDrag() { dragging = false; }
renderer.domElement.addEventListener("pointerup", stopDrag);
renderer.domElement.addEventListener("pointercancel", stopDrag);

// Replay bloom
let bloomStart = performance.now();
replayButton.addEventListener("click", () => {
  bloomStart = performance.now();
  flowers.forEach(f => f.scale.setScalar(0.001));
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const elapsed = clock.getElapsedTime();
  const delta = Math.min(clock.getDelta(), 0.04);

  const bloomProgress = Math.min(1, (performance.now() - bloomStart) / 2600);
  flowers.forEach((f, i) => {
    const delay = i * 0.075;
    const p = THREE.MathUtils.clamp((bloomProgress - delay) / 0.65, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    f.scale.setScalar(Math.max(0.001, eased));
    f.rotation.z = Math.sin(elapsed * 1.15 + f.userData.phase) * 0.035;
    f.rotation.x = Math.sin(elapsed * 0.8 + f.userData.phase) * 0.025;
  });

  if (!dragging) {
    bouquet.rotation.y += 0.0018 + velocity;
    velocity *= 0.94;
  }
  bouquet.rotation.x = Math.sin(elapsed * 0.45) * 0.035;
  bouquet.position.y = Math.sin(elapsed * 0.8) * 0.055;

  // Butterfly loops around and slightly above the bouquet.
  const t = elapsed * 0.72;
  butterfly.position.set(
    Math.sin(t) * 2.05,
    2.6 + Math.sin(t * 1.8) * 0.85,
    1.1 + Math.cos(t) * 0.85
  );
  butterfly.rotation.y = Math.cos(t) * 0.65;
  butterfly.rotation.z = Math.sin(t * 1.8) * 0.18;
  const flap = Math.sin(elapsed * 17) * 0.85;
  leftWing.rotation.y = flap;
  rightWing.rotation.y = -flap;

  sparklePoints.rotation.y = elapsed * 0.025;
  sparklePoints.material.opacity = 0.55 + Math.sin(elapsed * 2) * 0.2;

  renderer.render(scene, camera);
});

setTimeout(() => loading.classList.add("hidden"), 900);
