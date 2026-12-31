import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const R = new THREE.WebGLRenderer({
  canvas: document.getElementById("scene"),
  antialias: true,
  alpha: true,
});
R.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.25 : 1.75));
R.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
cam.position.z = 18;
scene.environment = new THREE.PMREMGenerator(R).fromScene(
  new RoomEnvironment(),
  0.04,
).texture;
const light = (c, i, x, y, z) => {
  const l = new THREE.PointLight(c, i, 0, 1.5);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
};
light(0x8b3dff, 250, -9, 3, 5);
light(0xff5ce1, 180, 9, 4, 3);
light(0x3d7bff, 160, 0, -7, 5);
const orbit = light(0xffffff, 60, 0, 0, 4);

const P = (o) =>
  new THREE.MeshPhysicalMaterial({
    metalness: 0.85,
    roughness: 0.16,
    clearcoat: 1,
    iridescence: 0.7,
    iridescenceIOR: 1.6,
    ...o,
  });
const body = P({ color: 0x6f55e8 }),
  silver = P({ color: 0xc8c2ff }),
  dark = P({ color: 0x17112e, roughness: 0.3 });
const glass = P({
  color: 0xd9ccff,
  metalness: 0.2,
  roughness: 0.03,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
});
const glow = new THREE.MeshBasicMaterial({ color: 0xe6b8ff });
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (w, h, d, r = 0.25) => new RoundedBoxGeometry(w, h, d, 5, r);
const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 32);
const tor = (r, t) => new THREE.TorusGeometry(r, t, 16, 64);
const spin = [];

function wheel(p, x, y, z, r) {
  const w = new THREE.Group();
  w.position.set(x, y, z);
  p.add(w);
  add(w, tor(r, r * 0.28), glass);
  add(w, tor(r * 0.62, r * 0.07), silver);
  add(w, cyl(r * 0.22, r * 0.6), body).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++)
    add(w, box(r * 1.45, r * 0.09, r * 0.09, 0.02), silver).rotation.z =
      (i * Math.PI) / 6;
  spin.push([w, "z", -2.5]);
}
function rover() {
  const g = new THREE.Group();
  add(g, box(3.6, 1.5, 1.9, 0.35), body, 0, 0.2, 0);
  add(g, box(2, 0.45, 1.6, 0.2), silver, 0.5, 1.1, 0);
  add(g, box(1, 1.1, 2.05, 0.2), dark, -1.2, 0.25, 0);
  add(g, cyl(0.25, 0.9), glass, -1.2, 1.35, 0);
  add(g, cyl(0.03, 1.6), silver, -0.4, 2, 0);
  add(g, new THREE.SphereGeometry(0.1), glow, -0.4, 2.8, 0);
  add(g, box(1.7, 0.1, 0.05, 0.02), glow, 0.4, 0.35, 0.97);
  for (const x of [-1.55, 0, 1.55])
    for (const z of [-1.15, 1.15]) {
      add(g, cyl(0.09, 0.9), dark, x, -0.65, z * 0.85);
      wheel(g, x, -1.05, z, 0.55);
    }
  return g;
}
function courier() {
  const g = new THREE.Group();
  add(g, box(3, 1.9, 2.2, 0.3), body, 0, 0.15, 0);
  add(g, box(3.05, 0.35, 2.25, 0.15), dark, 0, -0.75, 0);
  add(g, box(1.9, 0.12, 1.5, 0.05), silver, 0.2, 1.4, -0.3).rotation.z = 0.3;
  for (const x of [-0.55, 0.55]) {
    add(g, tor(0.28, 0.06), silver, x, 0.3, 1.14);
    add(g, new THREE.SphereGeometry(0.17, 24, 24), glow, x, 0.3, 1.11);
  }
  for (const x of [-1.35, 1.35])
    for (const z of [-1.05, 1.05]) wheel(g, x, -1.25, z, 0.52);
  return g;
}
function drone() {
  const g = new THREE.Group();
  add(g, box(4.4, 1.6, 3, 0.7), body);
  add(g, box(3, 0.5, 2.2, 0.25), dark, -0.3, -0.9, 0);
  add(g, box(2.3, 1.9, 3.2, 0.6), glass, 1.6, 0.15, 0);
  add(g, new THREE.SphereGeometry(0.55, 48, 48), silver, 2.1, 0.1, 0);
  add(g, new THREE.SphereGeometry(0.22, 24, 24), glow, 2.6, 0.1, 0);
  for (let i = 0; i < 4; i++)
    add(g, box(0.45, 0.18, 0.06, 0.08), glow, -1.4 + i * 0.65, 0, 1.52);
  for (const x of [-1.5, 0.5])
    for (const z of [-1.2, 1.2]) {
      add(g, cyl(0.14, 0.7), silver, x, 0.95, z);
      const t = new THREE.Group();
      t.position.set(x, 1.45, z);
      g.add(t);
      add(t, tor(0.72, 0.13), glass).rotation.x = Math.PI / 2;
      add(t, tor(0.72, 0.025), glow).rotation.x = Math.PI / 2;
      add(t, cyl(0.16, 0.3), dark);
      const f = new THREE.Group();
      t.add(f);
      for (let i = 0; i < 5; i++) {
        const a = new THREE.Group();
        a.rotation.y = i * Math.PI * 0.4;
        f.add(a);
        add(a, box(0.6, 0.04, 0.2, 0.02), silver, 0.34, 0, 0).rotation.x = 0.45;
      }
      spin.push([f, "y", 14]);
    }
  for (const z of [-1, 1]) {
    add(g, cyl(0.09, 3.4), glass, 0.1, -1.6, z).rotation.z = Math.PI / 2;
    for (const x of [-1, 1.1]) add(g, cyl(0.06, 0.7), silver, x, -1.25, z);
  }
  return g;
}
const bots = [drone(), rover(), courier()].map((m, i) => {
  const h = new THREE.Group();
  h.add(m);
  scene.add(h);
  m.rotation.set(0.18, [-0.65, 0.5, -0.55][i], 0);
  return { h, m, i, flip: 0 };
});

const rings = new THREE.Group();
scene.add(rings);
[3.6, 4.4, 5.3].forEach((r, i) => {
  const g = new THREE.Group();
  g.rotation.set(1.15 + i * 0.18, i * 0.25, 0);
  rings.add(g);
  const s = new THREE.Group();
  g.add(s);
  add(
    s,
    tor(r, 0.012),
    new THREE.MeshBasicMaterial({
      color: 0xcdb6ff,
      transparent: true,
      opacity: 0.45,
    }),
  );
  add(s, new THREE.SphereGeometry(0.11), glow, r, 0, 0);
  add(s, new THREE.SphereGeometry(0.06), glow, -r, 0, 0);
  spin.push([s, "z", 0.5 - i * 0.22]);
});
const small = innerWidth < 760;
const N = small ? 350 : 900,
  pos = new Float32Array(N * 3);
for (let i = 0; i < N; i++)
  pos.set(
    [
      (Math.random() - 0.5) * 36,
      (Math.random() - 0.5) * 24,
      (Math.random() - 0.7) * 20,
    ],
    i * 3,
  );
const pg = new THREE.BufferGeometry();
pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
scene.add(
  new THREE.Points(
    pg,
    new THREE.PointsMaterial({
      size: 0.06,
      color: 0xd9c7ff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  ),
);

let W = 0,
  H = 0,
  vh,
  vw,
  mobile,
  marks = [];
const sections = [...document.querySelectorAll("main>section")];
function measure() {
  marks = sections.map((s) => ({
    id: s.id,
    y: Math.max(
      0,
      s.offsetTop + Math.min(s.offsetHeight, innerHeight) / 2 - innerHeight / 2,
    ),
  }));
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  if (w !== W || Math.abs(h - H) > 120) {
    W = w;
    H = h;
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    vh = 2 * 18 * Math.tan(THREE.MathUtils.degToRad(17.5));
    vw = vh * cam.aspect;
    mobile = cam.aspect < 0.85;
  }
  measure();
}
addEventListener("resize", resize);
new ResizeObserver(measure).observe(document.body);
resize();

/* لكل قسم: [x, y, الحجم] للدرون ثم العربية ثم روبوت التوصيل. x,y كنسبة من الشاشة */
const POSE = {
  home: [
    [0, -0.42, 0.68],
    [-0.38, -0.08, 1],
    [0.38, -0.05, 1],
  ],
  about: [
    [0.34, -0.18, 0.6],
    [-0.4, 0.24, 0.8],
    [0.42, 0.3, 0.6],
  ],
  who: [
    [0, 0.4, 0.35],
    [-0.41, -0.3, 0.9],
    [0.41, -0.3, 0.9],
  ],
  journey: [
    [-0.4, 0.22, 0.5],
    [0.42, -0.3, 0.8],
    [0.42, 0.3, 0.7],
  ],
  hands: [
    [0.4, 0.32, 0.45],
    [-0.42, -0.34, 0.9],
    [0.43, -0.32, 0.6],
  ],
  comp: [
    [0, 0.33, 0.5],
    [-0.39, -0.2, 1.25],
    [0.39, -0.2, 1.25],
  ],
  prizes: [
    [-0.39, 0.2, 0.55],
    [-0.41, -0.3, 0.7],
    [0.4, 0.1, 1],
  ],
  register: [
    [0, -0.34, 0.7],
    [-0.23, -0.32, 0.9],
    [0.23, -0.32, 0.9],
  ],
  faq: [
    [0.41, -0.3, 0.45],
    [-0.42, 0.25, 0.6],
    [0.43, 0.3, 0.55],
    
  ],

    gallery: [[0,.42,.3],[-.46,-.4,.6],[.46,-.4,.6]],
};
const mouse = new THREE.Vector2(),
  ray = new THREE.Raycaster();
let warp = 0;
addEventListener("pointermove", (e) =>
  mouse.set((e.clientX / W) * 2 - 1, -((e.clientY / H) * 2 - 1)),
);
addEventListener("click", (e) => {
  if (e.target.closest("a,button,summary,.panel,header")) return;
  ray.setFromCamera(
    new THREE.Vector2((e.clientX / W) * 2 - 1, -((e.clientY / H) * 2 - 1)),
    cam,
  );
  const hit = ray.intersectObjects(
    bots.map((b) => b.h),
    true,
  )[0];
  if (!hit) return;
  const b = bots.find((b) => {
    let p = hit.object;
    while (p && p !== b.h) p = p.parent;
    return p;
  });
  b.flip += Math.PI * 2;
  warp = 1;
});

const calmQ = matchMedia("(prefers-reduced-motion:reduce)");
const lerp = THREE.MathUtils.lerp,
  clock = new THREE.Clock();
let t = 0,
  sy = scrollY,
  energy = 0,
  first = true;
const lights = scene.children.filter((o) => o.isPointLight),
  purple = new THREE.Color(0x8b3dff),
  hot = new THREE.Color(0xff2e88);
R.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05),
    move = calmQ.matches ? 0 : 1;
  t += dt * move;
  sy = move ? lerp(sy, scrollY, Math.min(dt * 5, 1)) : scrollY;
  let k = 0;
  while (k < marks.length - 1 && sy >= marks[k + 1].y) k++;
  const A = marks[k],
    B = marks[k + 1] || A;
  let f = B === A ? 0 : THREE.MathUtils.clamp((sy - A.y) / (B.y - A.y), 0, 1);
  f = f * f * (3 - 2 * f);
  const comp =
    (A.id === "comp" ? 1 - f : 0) + (B.id === "comp" && B !== A ? f : 0);
  energy = lerp(energy, comp, 0.06);
  const intro = move ? 1 - Math.pow(1 - Math.min(t / 2.4, 1), 4) : 1,
    unit = Math.min(vw / 28, 1);
  for (const b of bots) {
    const i = b.i,
      a = POSE[A.id][i],
      c = POSE[B.id][i];
    let x = lerp(a[0], c[0], f),
      y = lerp(a[1], c[1], f),
      s = lerp(a[2], c[2], f);
    let sc = i === 0 ? Math.min(vw / 21, vh / 9.5) * s : unit * 1.05 * s;
    if (mobile) {
      x *= 0.85;
      sc = (i === 0 ? vw / 10 : vw / 17) * s;
      const hero = k === 0 ? 1 - f : 0;
      if (i) y = lerp(y, -0.35, hero);
    }
    const from = [
      [0, -vh, 8],
      [-vw, 3, 0],
      [vw, 4, 0],
    ][i];
    b.h.position.set(
      lerp(from[0], x * vw, intro),
      lerp(from[1], y * vh, intro) +
        Math.sin(t * (1.3 + energy * 2.5) + i * 2) * (0.28 + energy * 0.2),
      lerp(from[2], 0, intro),
    );
    b.h.scale.setScalar(sc);
    const step = b.flip * Math.min(dt * 4, 1);
    b.flip -= step;
    b.m.rotation.y += step;
    const turn = (sy / H) * (i ? 0.9 : 1.4) * move;
    b.h.rotation.set(
      -mouse.y * 0.18 * move + Math.sin(t + i) * 0.04,
      mouse.x * 0.35 * move + Math.sin(turn) * (i === 2 ? -1 : 1) * 1.1,
      Math.sin(t * (0.8 + energy) + i) * (0.05 + energy * 0.08),
    );
  }
  for (const [o, a, v] of spin)
    o.rotation[a] += v * dt * move * (1 + warp * 3 + energy * 2);
  rings.position.copy(bots[0].h.position);
  rings.scale.setScalar(bots[0].h.scale.x * 0.9 * intro);
  const p = pg.attributes.position.array;
  for (let i = 0; i < N; i++) {
    p[i * 3 + 1] += dt * move * (0.25 + warp * 12 + energy * 2.5);
    if (p[i * 3 + 1] > 12) p[i * 3 + 1] = -12;
  }
  pg.attributes.position.needsUpdate = true;
  warp *= 0.95;
  lights[0].color.copy(purple).lerp(hot, energy);
  orbit.position.set(
    Math.cos(t * (1 + energy * 3)) * 6,
    Math.sin(t * 0.7) * 3,
    4,
  );
  orbit.intensity = 60 + energy * 140;
  cam.position.x = lerp(cam.position.x, mouse.x * 1.1 * move, 0.04);
  cam.position.y = lerp(cam.position.y, mouse.y * 0.6 * move, 0.04);
  cam.lookAt(0, 0, 0);
  R.render(scene, cam);
  if (first) {
    first = false;
    document.documentElement.classList.add("three-ready");
  }
});
