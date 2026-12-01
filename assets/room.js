// 3D room: Tarun, a nerdy dev, coding in a cozy room at dusk. Three.js r170.
// Click him and he rolls back, swivels round and waves.
// EDIT ME: colours of the room and your character live in COLORS below.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buildOffice } from "./office.js";

const COLORS = {
  wall: "#f4e4d6",
  wallDark: "#eedac9",
  trim: "#fbf5ee",
  floor: "#b98257",
  rug: "#f6eee4",
  rugLine: "#d9a48f",
  oak: "#ddb284",
  white: "#f8f2ea",
  metal: "#3a302b",
  hoodie: "#c8553d",   // terracotta hoodie
  pants: "#3c4250",
  skin: "#f5c09a",
  hair: "#2a1d17",
  frames: "#1f1d2b",   // glasses
  phones: "#2b2d42",   // headphones
  glow: "#ffad6b",     // LED strip
  shoe: "#f7f5f2",
  leaf: "#5f9a63",
  leaf2: "#4b8452",
  pot: "#d4795a",
  books: ["#c8553d", "#6b8f71", "#d9962b", "#3f4a5e", "#e8b8a3", "#f2ede4", "#9cb7a1"],
};

export function mountRoom(canvas, opts = {}) {
  const { anchor, onReady, onKey, onTurn, onWave, onState, interactive = true, photo = null, character = null, office = null } = opts;
  // office: { screens: { ultrawide, vertical } } — draw the white office (assets/office.js) instead of the old room
  // photo: () => { iw, ih, f, deskY, floorY, cx, scale } — the room is a photo; draw only the chair + Tarun, with a camera matched to it
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !!photo, powerPreference: "high-performance" });
  if (photo) renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.wallDark);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const camHome = new THREE.Vector3(0, 1.48, 3.55);
  const camFar = new THREE.Vector3(0, 1.9, 5.6);
  const camClose = new THREE.Vector3(0, 1.36, 2.7);
  const lookHome = new THREE.Vector3(0, 1.18, -1.2);
  const lookClose = new THREE.Vector3(0, 1.05, -0.6);
  camera.position.copy(camFar);

  // ---------- helpers ----------
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
  const glowMat = (color, k = 3) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); m.color.multiplyScalar(k); return m; };
  const shade = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
  const rbox = (w, h, d, r, material, x = 0, y = 0, z = 0, parent = scene) => {
    const m = shade(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2)), material));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const cyl = (rt, rb, h, material, x, y, z, parent = scene, seg = 32) => {
    const m = shade(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const ball = (r, material, x, y, z, parent = scene, sx = 1, sy = 1, sz = 1) => {
    const m = shade(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), material));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
  };
  const Y = new THREE.Vector3(0, 1, 0);
  const limb = (a, b, r, material, parent) => {
    const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    const m = shade(new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(len - 0.001, 0.001), 8, 20), material));
    m.position.copy(a).addScaledVector(dir, 0.5); m.quaternion.setFromUnitVectors(Y, dir.normalize());
    parent.add(m); return m;
  };
  const canvasTex = (w, h, draw, repeat) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  };
  const softTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

  // ---------- room shell (narrower, so the room fills the frame) ----------
  const W = 2.2; // half width
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = COLORS.floor; g.fillRect(0, 0, w, h);
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = (r * h) / rows; let x = -((r * 397) % 600);
      while (x < w) {
        const len = 380 + ((r * 131 + x) % 260);
        const tone = 0.88 + (((r * 7 + Math.floor(x)) % 13) / 13) * 0.2;
        g.fillStyle = `rgb(${Math.round(176 * tone)},${Math.round(122 * tone)},${Math.round(82 * tone)})`;
        g.fillRect(x + 2, y + 2, len - 4, h / rows - 4);
        g.globalAlpha = 0.08; g.strokeStyle = "#4a2c16";
        for (let k = 0; k < 6; k++) { g.beginPath(); const yy = y + 10 + k * (h / rows - 20) / 6; g.moveTo(x + 6, yy); g.bezierCurveTo(x + len * 0.3, yy + 4, x + len * 0.6, yy - 4, x + len - 6, yy + 2); g.stroke(); }
        g.globalAlpha = 1; x += len;
      }
      g.fillStyle = "rgba(70,40,20,.4)"; g.fillRect(0, y, w, 2);
    }
  }, [2.4, 2.4]);
  const floor = shade(new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 7), mat("#fff", { map: floorTex, roughness: 0.55 })), false, true);
  floor.rotation.x = -Math.PI / 2; floor.position.z = 1.4; scene.add(floor);

  const wallMat = mat(COLORS.wall, { roughness: 0.95 });
  const sideMat = mat(COLORS.wallDark, { roughness: 0.95 });
  const back = shade(new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 4), wallMat), false, true);
  back.position.set(0, 2, -2.05); scene.add(back);
  const left = shade(new THREE.Mesh(new THREE.PlaneGeometry(7, 4), sideMat), false, true);
  left.rotation.y = Math.PI / 2; left.position.set(-W, 2, 1.45); scene.add(left);
  const right = shade(new THREE.Mesh(new THREE.PlaneGeometry(7, 4), sideMat), false, true);
  right.rotation.y = -Math.PI / 2; right.position.set(W, 2, 1.45); scene.add(right);
  const trimMat = mat(COLORS.trim, { roughness: 0.5 });
  rbox(W * 2, 0.12, 0.03, 0.01, trimMat, 0, 0.06, -2.03).castShadow = false;
  rbox(0.03, 0.12, 7, 0.01, trimMat, -W + 0.015, 0.06, 1.45).castShadow = false;
  rbox(0.03, 0.12, 7, 0.01, trimMat, W - 0.015, 0.06, 1.45).castShadow = false;

  // ---------- window with a dusk city view ----------
  const winX = 1.5, winY = 1.55, winW = 0.98, winH = 1.24;
  const skyTex = canvasTex(512, 640, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, "#9cc3dd"); s.addColorStop(0.45, "#f3d2b0"); s.addColorStop(0.78, "#f6b183"); s.addColorStop(1, "#ee9a72");
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    const m = g.createRadialGradient(330, 330, 10, 330, 330, 150); m.addColorStop(0, "rgba(255,248,225,1)"); m.addColorStop(0.25, "rgba(255,240,205,.95)"); m.addColorStop(0.27, "rgba(255,225,180,.45)"); m.addColorStop(1, "rgba(255,215,170,0)");
    g.fillStyle = m; g.fillRect(150, 150, 360, 360);
    g.fillStyle = "rgba(255,255,255,.55)";
    [[90, 120, 70], [180, 100, 50], [380, 80, 60], [440, 110, 40]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 0.32, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + r * 0.4, y - r * 0.15, r * 0.6, r * 0.3, 0, 0, 7); g.fill(); });
    const city = (base, col, lit) => {
      let x = -10; while (x < w) {
        const bw = 30 + Math.random() * 50, bh = base + Math.random() * 160;
        g.fillStyle = col; g.fillRect(x, h - bh, bw, bh);
        if (lit) for (let yy = h - bh + 10; yy < h - 8; yy += 14) for (let xx = x + 6; xx < x + bw - 6; xx += 10) if (Math.random() > 0.62) { g.fillStyle = Math.random() > 0.3 ? "#ffd58a" : "#9fd6ff"; g.fillRect(xx, yy, 4, 6); }
        x += bw + 4;
      }
    };
    city(90, "#d99a80", false); city(40, "#b9745f", false);
  });
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false }); skyMat.color.setScalar(0.95);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), skyMat);
  pane.position.set(winX, winY, -2.04); scene.add(pane);
  const frameMat = mat(COLORS.trim, { roughness: 0.45 });
  [[0, winH / 2 + 0.03, winW + 0.1, 0.06], [0, -winH / 2 - 0.03, winW + 0.1, 0.06], [-winW / 2 - 0.02, 0, 0.06, winH + 0.08], [winW / 2 + 0.02, 0, 0.06, winH + 0.08], [0, 0, 0.035, winH], [0, 0.1, winW, 0.035]]
    .forEach(([x, y, w, h]) => { const f = rbox(w, h, 0.07, 0.012, frameMat, winX + x, winY + y, -2.0); f.castShadow = false; });
  rbox(winW + 0.2, 0.04, 0.17, 0.015, frameMat, winX, winY - winH / 2 - 0.07, -1.96);
  // cactus on the sill
  cyl(0.055, 0.045, 0.09, mat(COLORS.pot), winX - 0.28, winY - winH / 2 - 0.005, -1.95);
  ball(0.04, mat(COLORS.leaf2, { roughness: 0.6 }), winX - 0.28, winY - winH / 2 + 0.09, -1.95, scene, 0.85, 1.5, 0.85);
  // curtains
  const curtainMat = new THREE.MeshStandardMaterial({ color: "#fbf3ea", side: THREE.DoubleSide, roughness: 1 });
  const curtains = [];
  [-1, 1].forEach((s) => {
    const geo = new THREE.PlaneGeometry(0.26, 1.75, 20, 1);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 52) * 0.022);
    geo.computeVertexNormals();
    const c = shade(new THREE.Mesh(geo, curtainMat), true, true); c.position.set(winX + s * (winW / 2 + 0.16), winY - 0.12, -1.94); scene.add(c); curtains.push(c);
  });
  cyl(0.012, 0.012, winW + 0.75, mat(COLORS.metal), winX, winY + winH / 2 + 0.16, -1.93, scene, 10).rotation.z = Math.PI / 2;
  // fairy lights above the window
  const bulbs = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, x = winX - 0.62 + t * 1.24, y = winY + winH / 2 + 0.24 - Math.sin(t * Math.PI) * 0.13;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), glowMat(i % 3 ? "#ffcf7a" : "#ff9fd0", 4)); b.position.set(x, y, -1.98); scene.add(b); bulbs.push(b);
  }

  // ---------- rug ----------
  const rugTex = canvasTex(512, 512, (g, w) => {
    g.fillStyle = COLORS.rug; g.fillRect(0, 0, w, w); g.strokeStyle = COLORS.rugLine; g.lineWidth = 12;
    [0.46, 0.36].forEach((r) => { g.beginPath(); g.arc(w / 2, w / 2, w * r, 0, Math.PI * 2); g.stroke(); });
    g.fillStyle = COLORS.rugLine; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.41, w / 2 + Math.sin(a) * w * 0.41, 7, 0, 7); g.fill(); }
  });
  const rug = shade(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.015, 64), [mat(COLORS.rugLine), mat("#fff", { map: rugTex, roughness: 1 }), mat(COLORS.rug)]), false, true);
  rug.position.set(0, 0.008, -0.55); scene.add(rug);

  // ---------- desk ----------
  const oak = mat(COLORS.oak, { roughness: 0.5 });
  const white = mat(COLORS.white, { roughness: 0.5 });
  const metal = mat(COLORS.metal, { roughness: 0.4, metalness: 0.3 });
  const deskZ = -1.6;
  rbox(2.2, 0.06, 0.8, 0.02, oak, 0, 0.76, deskZ);
  [-0.8, 0.8].forEach((x) => {
    rbox(0.56, 0.72, 0.74, 0.02, white, x, 0.37, deskZ);
    [0.55, 0.2].forEach((y, i) => {
      rbox(0.5, i ? 0.32 : 0.28, 0.02, 0.012, white, x, y - (i ? 0.02 : 0), deskZ + 0.375);
      rbox(0.15, 0.025, 0.03, 0.012, oak, x, y + (i ? 0.08 : 0.07), deskZ + 0.395);
    });
  });
  // LED strip on the wall behind the desk
  rbox(1.5, 0.02, 0.02, 0.008, glowMat(COLORS.glow, 3.2), 0.05, 0.84, -2.03).castShadow = false;
  const ledLight = new THREE.PointLight(COLORS.glow, 2.2, 2.2, 1.6); ledLight.position.set(0.05, 1.05, -1.9); scene.add(ledLight);

  // monitor with a code editor
  rbox(0.3, 0.02, 0.2, 0.01, metal, 0.05, 0.8, -1.82);
  rbox(0.05, 0.36, 0.03, 0.012, metal, 0.05, 0.98, -1.86);
  rbox(1.0, 0.6, 0.035, 0.015, metal, 0.05, 1.2, -1.83);
  const screenTex = canvasTex(1000, 600, (g, w, h) => {
    g.fillStyle = "#1e2030"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#161826"; g.fillRect(0, 0, w, 34); g.fillRect(0, 34, 120, h);
    ["#ff6b5f", "#ffbd2e", "#28c840"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 22, 17, 7, 0, 7); g.fill(); });
    for (let i = 0; i < 10; i++) { g.fillStyle = i === 2 ? "#ffad6b" : "#363a52"; g.fillRect(16, 56 + i * 30, 70 + ((i * 23) % 30), 10); }
    const tok = ["#c792ea", "#82aaff", "#c3e88d", "#f78c6c", "#89ddff", "#ffcb6b", "#a6accd"];
    for (let l = 0; l < 16; l++) {
      let x = 150 + (l % 5 === 0 ? 0 : (l % 3) * 26); const y = 58 + l * 32;
      g.fillStyle = "#363a52"; g.fillRect(132, y, 10, 10);
      const n = 2 + ((l * 7) % 4);
      for (let t = 0; t < n; t++) { const len = 30 + ((l * 31 + t * 17) % 90); g.fillStyle = tok[(l + t * 3) % tok.length]; g.fillRect(x, y, len, 11); x += len + 10; }
    }
    g.fillStyle = "#f6f4fb"; g.fillRect(640, 50, 330, 520);
    g.fillStyle = "#c8553d"; g.fillRect(660, 70, 290, 120);
    g.fillStyle = "#1c1b2b"; g.fillRect(660, 210, 200, 18); g.fillRect(660, 240, 150, 12);
    ["#dff5ec", "#e6e2ff"].forEach((c, i) => { g.fillStyle = c; g.fillRect(660 + i * 150, 280, 140, 130); });
    g.fillStyle = "#1c1b2b"; g.fillRect(660, 430, 110, 34);
  });
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }); screenMat.color.setScalar(1.05);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.54), screenMat);
  screen.position.set(0.05, 1.2, -1.81); scene.add(screen);
  const screenLight = new THREE.PointLight("#cfdcff", 1.0, 2.2, 1.8); screenLight.position.set(0.05, 1.2, -1.55); scene.add(screenLight);

  // keyboard with RGB edge, mouse, mug, desk plant, books
  rbox(0.48, 0.022, 0.15, 0.008, mat("#2a2a38", { roughness: 0.5 }), 0.03, 0.8, -1.3);
  const kbGlow = rbox(0.47, 0.006, 0.145, 0.003, glowMat("#ffad6b", 1.4), 0.03, 0.789, -1.3); kbGlow.castShadow = false;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { const k = rbox(0.028, 0.012, 0.026, 0.004, mat("#f0eefa", { roughness: 0.6 }), -0.18 + c * 0.0345, 0.815, -1.35 + r * 0.033); k.castShadow = false; }
  rbox(0.065, 0.025, 0.105, 0.03, mat("#2a2a38"), 0.36, 0.805, -1.32);
  cyl(0.045, 0.04, 0.1, mat("#f4ece2", { roughness: 0.35 }), 0.62, 0.84, -1.42);
  const handle = shade(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 10, 20), mat("#f4ece2", { roughness: 0.35 }))); handle.position.set(0.668, 0.84, -1.42); scene.add(handle);
  const bookMats = COLORS.books.map((c) => mat(c, { roughness: 0.7 }));
  [[0.24, 0.035, 0.17], [0.22, 0.03, 0.16], [0.2, 0.04, 0.15]].forEach(([w, h, d], i) => { const b = rbox(w, h, d, 0.006, bookMats[i + 1], -0.48, 0.81 + i * 0.037 + h / 2 - 0.015, -1.7); b.rotation.y = (i - 1) * 0.15; });

  // desk lamp (a real warm light)
  const lampMat = mat("#2d2b3a", { roughness: 0.35, metalness: 0.4 });
  cyl(0.09, 0.1, 0.025, lampMat, -0.85, 0.802, -1.75);
  limb(new THREE.Vector3(-0.85, 0.81, -1.75), new THREE.Vector3(-0.9, 1.18, -1.83), 0.012, lampMat, scene);
  limb(new THREE.Vector3(-0.9, 1.18, -1.83), new THREE.Vector3(-0.72, 1.32, -1.62), 0.012, lampMat, scene);
  const shadeM = shade(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#2d2b3a", roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })));
  shadeM.position.set(-0.68, 1.3, -1.57); shadeM.rotation.set(0.5, 0, -0.5); scene.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), glowMat("#ffd9a0", 5)); bulb.position.set(-0.665, 1.265, -1.555); scene.add(bulb);
  const lamp = new THREE.SpotLight("#ffbf7a", 6, 4, 0.95, 0.65, 1.5);
  lamp.position.set(-0.665, 1.265, -1.555); lamp.target.position.set(-0.35, 0.78, -1.35);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0005; lamp.shadow.normalBias = 0.02; lamp.shadow.camera.near = 0.05;
  scene.add(lamp, lamp.target);

  // ---------- plants ----------
  const leafGeo = new THREE.SphereGeometry(1, 20, 12);
  const swaying = [];
  const plant = (x, y, z, { n = 14, h = 0.5, spread = 0.25, size = 0.07, pot = 0.12, potH = 0.2, potColor = COLORS.pot } = {}) => {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    cyl(pot, pot * 0.78, potH, mat(potColor, { roughness: 0.55 }), 0, potH / 2, 0, g);
    cyl(pot * 0.92, pot * 0.92, 0.01, mat("#3a2a20", { roughness: 1 }), 0, potH - 0.01, 0, g);
    const leaves = new THREE.Group(); leaves.position.y = potH; g.add(leaves);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, t = i / n, stemLen = h * (0.45 + 0.55 * ((i * 37) % 11) / 11);
      const tip = new THREE.Vector3(Math.cos(a) * spread * (0.4 + t * 0.6), stemLen, Math.sin(a) * spread * (0.4 + t * 0.6));
      limb(new THREE.Vector3(0, 0, 0), tip, 0.005, mat("#4f7a46"), leaves);
      const lf = shade(new THREE.Mesh(leafGeo, mat(i % 2 ? COLORS.leaf : COLORS.leaf2, { roughness: 0.6, side: THREE.DoubleSide })));
      lf.scale.set(size * 0.55, size * 0.16, size * 1.25); lf.position.copy(tip);
      lf.lookAt(tip.clone().multiplyScalar(2).setY(tip.y * 1.4)); leaves.add(lf);
    }
    swaying.push({ g: leaves, p: x * 3 + z }); return g;
  };
  plant(-1.82, 0, -1.55, { n: 26, h: 1.1, spread: 0.42, size: 0.15, pot: 0.2, potH: 0.4, potColor: COLORS.white });
  plant(1.88, 0, -1.5, { n: 18, h: 0.7, spread: 0.3, size: 0.12, pot: 0.16, potH: 0.32 });
  plant(0.9, 0.79, -1.78, { n: 12, h: 0.26, spread: 0.13, size: 0.06, pot: 0.07, potH: 0.11, potColor: COLORS.white });

  // ---------- wall shelf with nerdy bits ----------
  rbox(1.9, 0.045, 0.26, 0.012, oak, -0.05, 1.98, -1.92);
  [-0.8, 0.7].forEach((x) => rbox(0.03, 0.14, 0.2, 0.01, white, x, 1.9, -1.95));
  let bx = -0.95;
  [[0.05, 0.3], [0.04, 0.26], [0.06, 0.32], [0.035, 0.24], [0.05, 0.28], [0.045, 0.3]].forEach(([w, h], i) => { rbox(w, h, 0.18, 0.006, bookMats[i % bookMats.length], bx + w / 2, 2.0 + h / 2, -1.92); bx += w + 0.006; });
  rbox(0.04, 0.22, 0.17, 0.006, bookMats[6], bx + 0.04, 2.1, -1.92).rotation.z = -0.3;
  // rubik's cube
  const cubeTex = canvasTex(96, 96, (g) => { const cs = ["#ff5d5d", "#ffd23f", "#3ec1ff", "#5be37b", "#ffffff", "#ff9f40"]; g.fillStyle = "#151515"; g.fillRect(0, 0, 96, 96); for (let i = 0; i < 9; i++) { g.fillStyle = cs[(i * 5) % 6]; g.fillRect(4 + (i % 3) * 31, 4 + Math.floor(i / 3) * 31, 26, 26); } });
  const cube = shade(new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.075, 0.075, 2, 0.006), mat("#fff", { map: cubeTex, roughness: 0.4 }))); cube.position.set(-0.28, 2.04, -1.9); cube.rotation.y = 0.5; scene.add(cube);
  // trophy
  const gold = mat("#e8b84a", { roughness: 0.25, metalness: 0.9 });
  cyl(0.04, 0.05, 0.03, mat("#2d2b3a"), 0.0, 2.018, -1.9); cyl(0.008, 0.008, 0.06, gold, 0.0, 2.06, -1.9, scene, 10); cyl(0.045, 0.02, 0.07, gold, 0.0, 2.125, -1.9);
  // little robot
  const robo = mat("#cfd3e6", { roughness: 0.35, metalness: 0.3 });
  rbox(0.07, 0.07, 0.06, 0.015, robo, 0.22, 2.04, -1.9); rbox(0.06, 0.05, 0.05, 0.015, robo, 0.22, 2.1, -1.9);
  ball(0.008, glowMat("#8de4c3", 3), 0.205, 2.105, -1.874); ball(0.008, glowMat("#8de4c3", 3), 0.235, 2.105, -1.874);
  cyl(0.003, 0.003, 0.04, metal, 0.22, 2.145, -1.9, scene, 6); ball(0.009, glowMat("#ff8fb5", 3), 0.22, 2.168, -1.9);
  plant(0.5, 2.0, -1.9, { n: 14, h: 0.2, spread: 0.13, size: 0.055, pot: 0.065, potH: 0.11, potColor: COLORS.white });

  // ---------- posters ----------
  const art = (x, y, w, h, draw) => {
    rbox(w + 0.05, h + 0.05, 0.03, 0.01, mat("#2d2b3a", { roughness: 0.5 }), x, y, -2.03);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat("#fff", { map: canvasTex(400, Math.round(400 * h / w), draw), roughness: 0.9 }));
    p.position.set(x, y, -2.012); p.receiveShadow = true; scene.add(p);
  };
  art(-1.48, 1.5, 0.46, 0.6, (g, w, h) => {
    g.fillStyle = "#c8553d"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fbefe2"; g.font = "bold 150px ui-monospace, Menlo, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("</>", w / 2, h * 0.42);
    g.fillStyle = "#fff"; g.font = "600 34px ui-monospace, Menlo, monospace"; g.fillText("ship it", w / 2, h * 0.78);
  });
  art(-1.1, 1.14, 0.26, 0.2, (g, w, h) => {
    g.fillStyle = "#fbf7ef"; g.fillRect(0, 0, w, h); g.fillStyle = "#1c1b2b"; g.font = "600 46px ui-monospace, Menlo, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("hello,", w / 2, h * 0.38); g.fillStyle = "#c8553d"; g.fillText("world", w / 2, h * 0.66);
  });

  // ---------- chair (rolls + swivels) ----------
  const chairZ = office ? -0.98 : -0.9;
  const roll = new THREE.Group(); roll.position.set(0, 0, chairZ); scene.add(roll);
  const chairDark = mat("#2b2a3a", { roughness: 0.5, metalness: 0.2 });
  const cushion = mat("#6b8f71", { roughness: 0.85 });
  cyl(0.03, 0.035, 0.24, chairDark, 0, 0.2, 0, roll, 16);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    limb(new THREE.Vector3(0, 0.09, 0), new THREE.Vector3(Math.cos(a) * 0.27, 0.06, Math.sin(a) * 0.27), 0.018, chairDark, roll);
    ball(0.03, chairDark, Math.cos(a) * 0.27, 0.03, Math.sin(a) * 0.27, roll);
  }
  const swivel = new THREE.Group(); roll.add(swivel);
  cyl(0.025, 0.025, 0.12, metal, 0, 0.37, 0, swivel, 14);
  rbox(0.5, 0.08, 0.48, 0.035, cushion, 0, 0.47, 0, swivel);
  rbox(0.05, 0.36, 0.04, 0.015, chairDark, 0, 0.62, 0.25, swivel);
  const backrest = rbox(0.46, 0.5, 0.07, 0.035, cushion, 0, 0.88, 0.27, swivel); backrest.rotation.x = 0.1;

  // ---------- Tarun: curly hair, round glasses, red headphones, white hooded jacket ----------
  // EDIT ME: outfit colours
  const OUTFIT = { jacket: "#f7f4ef", lining: "#d9452b", tee: "#f4a7b0", denim: "#3f6ea6", cuff: "#93b6dd", red: "#d9452b", sole: "#fbf8f4", hair: "#171312", skin: "#f7c8a8" };
  const jacket = mat(OUTFIT.jacket, { roughness: 0.85 });
  const lining = mat(OUTFIT.lining, { roughness: 0.8 });
  const tee = mat(OUTFIT.tee, { roughness: 0.9 });
  const skin = mat(OUTFIT.skin, { roughness: 0.55 });
  const denimTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = OUTFIT.denim; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,30,.08)"; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } }, [3, 3]);
  const pants = mat("#ffffff", { roughness: 0.9, map: denimTex });
  const cuffM = mat(OUTFIT.cuff, { roughness: 0.9 });
  const redM = mat(OUTFIT.red, { roughness: 0.45 });
  const sockTex = canvasTex(32, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#ffffff" : OUTFIT.red; g.fillRect(0, (i * h) / 4, w, h / 4); } });
  const sockM = mat("#ffffff", { roughness: 0.8, map: sockTex });
  const me = new THREE.Group(); swivel.add(me);

  // legs: rolled jeans, striped socks, red sneakers
  [-1, 1].forEach((s) => {
    const hip = new THREE.Vector3(s * 0.1, 0.55, 0.0), knee = new THREE.Vector3(s * 0.12, 0.57, -0.38), ankle = new THREE.Vector3(s * 0.13, 0.17, -0.435);
    limb(hip, knee, 0.085, pants, me); limb(knee, ankle, 0.072, pants, me);
    const cuff = shade(new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.026, 10, 24), cuffM)); cuff.rotation.x = Math.PI / 2; cuff.position.set(s * 0.13, 0.17, -0.435); me.add(cuff);
    cyl(0.05, 0.05, 0.09, sockM, s * 0.13, 0.1, -0.44, me, 18);
    rbox(0.125, 0.085, 0.23, 0.04, redM, s * 0.13, 0.06, -0.5, me);
    rbox(0.13, 0.03, 0.24, 0.012, mat(OUTFIT.sole, { roughness: 0.6 }), s * 0.13, 0.016, -0.5, me);
    rbox(0.07, 0.012, 0.09, 0.005, mat("#3a2f2b"), s * 0.13, 0.104, -0.53, me);
  });

  const torso = new THREE.Group(); torso.position.set(0, 0.55, 0.02); me.add(torso);
  const body = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.24, 10, 28), jacket));
  body.position.set(0, 0.29, 0); body.scale.set(1.15, 1, 0.9); torso.add(body);
  const hem = shade(new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.024, 12, 40), jacket)); hem.rotation.x = Math.PI / 2; hem.position.set(0, 0.09, 0); hem.scale.set(1.15, 0.9, 1); torso.add(hem);
  // open jacket front: pink tee between two lapels
  ball(0.1, tee, 0, 0.33, -0.142, torso, 1.05, 2.2, 0.5);
  [-1, 1].forEach((s) => limb(new THREE.Vector3(s * 0.075, 0.55, -0.15), new THREE.Vector3(s * 0.105, 0.11, -0.158), 0.03, jacket, torso));
  // hood with red lining
  const collar = shade(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.042, 14, 36), lining)); collar.rotation.x = Math.PI / 2 + 0.12; collar.position.set(0, 0.58, -0.01); collar.scale.set(1.15, 1, 1); torso.add(collar);
  ball(0.165, jacket, 0, 0.49, 0.14, torso, 1.25, 0.8, 0.42).rotation.x = -0.35;
  const hoodRim = shade(new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 12, 36, Math.PI), lining)); hoodRim.position.set(0, 0.465, 0.19); hoodRim.rotation.set(-0.35, 0, Math.PI); hoodRim.scale.set(1.25, 0.9, 1); torso.add(hoodRim);
  // small "</>" on the back of the jacket
  const print = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.07), new THREE.MeshStandardMaterial({ map: canvasTex(300, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#c8553d"; g.font = "bold 120px ui-monospace, Menlo, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("</>", w / 2, h / 2 + 6); }), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
  print.position.set(0, 0.27, 0.176); torso.add(print);

  // head (a touch bigger, chibi style)
  const headG = new THREE.Group(); headG.position.set(0, 0.64, -0.02); headG.scale.setScalar(1.1); torso.add(headG);
  cyl(0.065, 0.075, 0.1, skin, 0, -0.02, 0, headG, 20);
  const head = ball(0.255, skin, 0, 0.25, 0, headG, 1.05, 0.98, 1);
  const face = new THREE.Group(); headG.add(face);
  const eyeMat = mat("#1b1418", { roughness: 0.3 });
  // closed, blissful eyes (default) and open eyes (when he says hi)
  const closedEyes = new THREE.Group(); face.add(closedEyes);
  [-1, 1].forEach((s) => { const a = shade(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0062, 8, 20, Math.PI), eyeMat)); a.position.set(s * 0.088, 0.24, -0.238); a.rotation.z = Math.PI; closedEyes.add(a); });
  const openEyes = new THREE.Group(); face.add(openEyes);
  const eyes = [-1, 1].map((s) => { const e = ball(0.03, eyeMat, s * 0.085, 0.235, -0.232, openEyes, 1, 1.15, 0.55); ball(0.01, glowMat("#ffffff", 1.2), s * 0.085 + 0.011, 0.25, -0.247, openEyes); return e; });
  const frameMat2 = mat("#1c1717", { roughness: 0.3, metalness: 0.2 });
  [-1, 1].forEach((s) => {
    const ring = shade(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 10, 40), frameMat2)); ring.position.set(s * 0.088, 0.238, -0.257); face.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.066, 32), new THREE.MeshStandardMaterial({ color: "#eef3ff", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.5 }));
    lens.position.set(s * 0.088, 0.238, -0.26); lens.rotation.y = Math.PI; face.add(lens);
    limb(new THREE.Vector3(s * 0.158, 0.245, -0.24), new THREE.Vector3(s * 0.25, 0.25, -0.02), 0.006, frameMat2, face);
  });
  limb(new THREE.Vector3(-0.02, 0.248, -0.264), new THREE.Vector3(0.02, 0.248, -0.264), 0.006, frameMat2, face);
  const browMat = mat("#3a2a22", { roughness: 0.6 });
  const brows = [-1, 1].map((s) => { const b = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.042, 4, 8), browMat)); b.position.set(s * 0.088, 0.335, -0.238); b.rotation.z = Math.PI / 2 + s * 0.12; face.add(b); return b; });
  ball(0.027, mat("#f2a596", { roughness: 0.5 }), 0, 0.19, -0.258, face, 1.1, 0.9, 1);
  const mouth = shade(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0065, 8, 20, Math.PI), mat("#8a3a35", { roughness: 0.5 })));
  mouth.position.set(0, 0.135, -0.24); mouth.rotation.z = Math.PI; face.add(mouth);
  [-1, 1].forEach((s) => { const c = ball(0.046, new THREE.MeshStandardMaterial({ color: "#ff8f8a", transparent: true, opacity: 0.42, roughness: 1 }), s * 0.15, 0.17, -0.2, face, 1, 0.65, 0.35); c.castShadow = false; });

  // hair: a cap plus lots of little curls
  const strands = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = Math.random() * w; g.strokeStyle = Math.random() > 0.5 ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.5)"; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.7, x + (Math.random() - 0.5) * 20, h); g.stroke(); }
  });
  strands.colorSpace = THREE.NoColorSpace;
  const hairM = mat(OUTFIT.hair, { roughness: 0.42, bumpMap: strands, bumpScale: 1.2 });
  const cap = shade(new THREE.Mesh(new THREE.SphereGeometry(0.266, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM)); cap.position.set(0, 0.27, 0.012); cap.rotation.x = 0.42; headG.add(cap);
  ball(0.2, hairM, 0, 0.2, 0.08, headG, 1.2, 0.85, 0.85);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const curlBall = new THREE.SphereGeometry(1, 14, 10), curlRing = new THREE.TorusGeometry(1, 0.42, 8, 16);
  const balls = new THREE.InstancedMesh(curlBall, hairM, 150), rings = new THREE.InstancedMesh(curlRing, hairM, 110);
  balls.castShadow = rings.castShadow = true;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
  const C0 = new THREE.Vector3(0, 0.27, 0.01);
  const placeCurl = (mesh, i, minR, maxR) => {
    for (let tries = 0; tries < 60; tries++) {
      const th = Math.acos(1 - 2 * rnd() * 0.68), ph = rnd() * Math.PI * 2;
      const d = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
      if (d.z < -0.35 && d.y < 0.5 + (d.z < -0.7 ? 0.08 : 0)) continue;   // keep the face clear
      if (Math.abs(d.x) > 0.8 && d.y < 0.3) continue;                   // leave room for the headphone cups
      const rr = minR + rnd() * (maxR - minR);
      v4.copy(C0).addScaledVector(d, 0.262 + rnd() * 0.03);
      e4.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3); q4.setFromEuler(e4);
      s4.set(rr, rr * (0.75 + rnd() * 0.4), rr);
      mesh.setMatrixAt(i, m4.compose(v4, q4, s4)); return;
    }
    mesh.setMatrixAt(i, m4.makeScale(0, 0, 0));
  };
  for (let i = 0; i < 150; i++) placeCurl(balls, i, 0.038, 0.062);
  for (let i = 0; i < 110; i++) placeCurl(rings, i, 0.03, 0.045);
  headG.add(balls, rings);
  // fringe curls over the forehead
  [[-0.15, 0.4, -0.17], [-0.08, 0.425, -0.2], [0.0, 0.43, -0.21], [0.08, 0.425, -0.2], [0.15, 0.4, -0.17], [-0.04, 0.39, -0.225], [0.05, 0.395, -0.222]].forEach(([x, y, z], i) => {
    const t = shade(new THREE.Mesh(i % 2 ? curlRing : curlBall, hairM)); t.position.set(x, y, z); t.scale.setScalar(i % 2 ? 0.036 : 0.05); t.rotation.set(0.6 + i, i * 0.7, 0.3 * i); headG.add(t);
  });
  // big red headphones
  const band = shade(new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.021, 10, 44, Math.PI), redM)); band.position.set(0, 0.27, 0.02); band.rotation.x = 0.1; headG.add(band);
  [-1, 1].forEach((s) => {
    const cup = cyl(0.088, 0.084, 0.07, redM, s * 0.292, 0.245, 0.02, headG, 32); cup.rotation.z = Math.PI / 2;
    const pad = shade(new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.026, 12, 28), mat("#b9361f", { roughness: 0.85, bumpMap: strands, bumpScale: 0.6 }))); pad.position.set(s * 0.262, 0.245, 0.02); pad.rotation.y = Math.PI / 2; headG.add(pad);
    const capM = cyl(0.07, 0.07, 0.012, mat("#e3583b", { roughness: 0.35 }), s * 0.33, 0.245, 0.02, headG, 32); capM.rotation.z = Math.PI / 2;
  });

  // arms: shoulder -> elbow -> hand, posed by angles (white jacket sleeves)
  const makeArm = (s) => {
    const shoulder = new THREE.Group(); shoulder.position.set(s * 0.235, 0.47, 0); torso.add(shoulder);
    ball(0.076, jacket, 0, 0, 0, shoulder);
    limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.23, 0), 0.072, jacket, shoulder);
    const elbow = new THREE.Group(); elbow.position.set(0, -0.23, 0); shoulder.add(elbow);
    limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.2, 0), 0.064, jacket, elbow);
    const cuff = shade(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 20), jacket)); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.2; elbow.add(cuff);
    const hand = ball(0.05, skin, 0, -0.255, 0, elbow, 0.9, 1.1, 0.75);
    return { s, shoulder, elbow, hand, cur: null };
  };
  const arms = { L: makeArm(-1), R: makeArm(1) };

  // ---------- poses ----------
  // per arm: [shoulder x, y, z, elbow x, y, z] (right arm; left arm mirrors y and z)
  const P = {
    type:    { R: [0.72, 0, -0.14, 0.75, 0, 0], L: null, lean: -0.1, head: [-0.06, 0] },
    think:   { R: [1.05, 0, -0.45, 2.15, 0, 0], L: [0.72, 0, -0.14, 0.75, 0, 0], lean: -0.04, head: [0.05, 0.18] },
    stretch: { R: [0, 0, 2.95, 0, 0, 0.2], L: null, lean: 0.06, head: [0.25, 0] },
    chill:   { R: [-0.35, 0, 2.45, 0, 0, 2.25], L: null, lean: 0.2, head: [0.12, 0] },
    wave:    { R: [0, 0, 2.5, 0, 0, 0.9], L: [0.45, 0, -0.15, 1.0, 0, 0], lean: 0, head: [0.05, 0] },
    relax:   { R: [0.45, 0, -0.15, 1.0, 0, 0], L: null, lean: 0, head: [0.02, 0] },
  };
  const poseOf = (name) => { const p = P[name]; return { R: p.R, L: p.L || p.R, lean: p.lean, head: p.head }; };
  const cur = { R: [...P.type.R], L: [...P.type.R], lean: -0.1, head: [0, 0] };

  const applyArm = (arm, a, extra = [0, 0, 0, 0, 0, 0]) => {
    const m = arm.s; // mirror y,z for left arm
    arm.shoulder.rotation.set(a[0] + extra[0], (a[1] + extra[1]) * m, (a[2] + extra[2]) * m);
    arm.elbow.rotation.set(a[3] + extra[3], (a[4] + extra[4]) * m, (a[5] + extra[5]) * m);
  };

  // ---------- particles (drawn after AO) ----------
  const fxScene = new THREE.Scene();
  const steam = [...Array(5)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); s.userData.o = i / 5; fxScene.add(s); return s; });
  const dustN = 70, dustGeo = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { dp[i * 3] = -1.2 + Math.random() * 1.2; dp[i * 3 + 1] = 0.85 + Math.random() * 0.7; dp[i * 3 + 2] = -1.7 + Math.random() * 0.6; }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: softTex, size: 0.016, transparent: true, opacity: 0.6, depthWrite: false, depthTest: false, color: "#ffe3b8", blending: THREE.AdditiveBlending }));
  fxScene.add(dust);
  // music notes floating up when he chills
  const noteTex = canvasTex(64, 64, (g) => { g.fillStyle = "#fff"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("♪", 32, 34); });
  const notes = [...Array(4)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, color: i % 2 ? "#c9b8ff" : "#ffd166", transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); s.scale.setScalar(0.07); s.userData.o = i / 4; fxScene.add(s); return s; });

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight("#fff4e8", "#9a6a50", 0.72));
  const key = new THREE.DirectionalLight("#ffe2c4", 1.25); key.position.set(1.6, 2.8, 4.5); key.target.position.set(0, 0.9, -1); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -0.6, near: 1, far: 12 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  const moon = new THREE.DirectionalLight("#ffc48a", 0.9); moon.position.set(2.2, 3.2, -4); moon.target.position.set(0, 0.8, -0.8); scene.add(moon, moon.target);
  const winGlow = new THREE.PointLight("#ffbf8a", 1.2, 2.6, 1.6); winGlow.position.set(winX, winY, -1.7); scene.add(winGlow);

  let shadowCatcher = null, rig = null, officeRoom = null;
  // ---------- office mode: the white office replaces the old room ----------
  if (office) {
    scene.children.forEach((c) => { if (c !== roll) c.visible = false; });
    steam.forEach((sp) => (sp.visible = false)); dust.visible = false;
    scene.background = new THREE.Color("#e6d2bf");
    scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 1.0;
    officeRoom = buildOffice({ scene, mat, glowMat, rbox, cyl, ball, canvasTex, shade, screens: office.screens || {} });
    roll.position.x = officeRoom.chairX; roll.scale.setScalar(0.86); backrest.scale.y = 0.78; backrest.position.y = 0.84;
    camHome.set(0, 1.5, 3.9); lookHome.set(0, 1.2, -2);
    camFar.set(0.05, 1.5, 5.2); camClose.set(officeRoom.chairX, 1.1, 1.9); lookClose.set(officeRoom.chairX, 0.92, -0.9);
    chairDark.color.set("#d9dadd"); chairDark.metalness = 0.1; chairDark.roughness = 0.45;
    cushion.color.set("#f3f3f1"); cushion.roughness = 0.9;
    if (character) import("/assets/character.js").then(({ loadCharacter }) => loadCharacter(character, { seatY: 0.51, scale: 1.32 })).then((c) => {
      rig = c; swivel.add(c.root); me.visible = false;
    }).catch((err) => console.warn("character not loaded, keeping the drawn one", err));
  }

  // ---------- photo mode: hide the drawn room, light Tarun like the photo ----------
  if (photo) {
    scene.background = null;
    scene.children.forEach((c) => { if (c !== roll) c.visible = false; });
    steam.forEach((sp) => (sp.visible = false)); dust.visible = false;
    scene.environmentIntensity = 0.55;
    const sky = new THREE.HemisphereLight("#f4f6fb", "#d9cfc4", 1.05); scene.add(sky);
    const sun = new THREE.DirectionalLight("#fff6ea", 1.5); sun.position.set(-1.6, 5, 1.4); sun.target.position.set(0, 0.6, -1); scene.add(sun, sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 2, bottom: -0.5, near: 0.5, far: 10 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
    const fill = new THREE.DirectionalLight("#e9eefc", 0.45); fill.position.set(2.5, 1.8, 3); scene.add(fill);
    shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
    shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.set(0, 0.002, -0.85); shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);
    renderer.toneMappingExposure = 1.08;
    // the rigged character replaces the drawn one once it has loaded
    if (character) import("/assets/character.js").then(({ loadCharacter }) => loadCharacter(character, { seatY: 0.51, scale: 1.5 })).then((c) => {
      rig = c; swivel.add(c.root); me.visible = false;
    }).catch((err) => console.warn("character not loaded, keeping the drawn one", err));
    chairDark.color.set("#d9dadd"); chairDark.metalness = 0.1; chairDark.roughness = 0.45;
    cushion.color.set("#f3f3f1"); cushion.roughness = 0.9;
  }

  // ---------- post ----------
  let composer = null;
  if (!photo) try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const gtao = new GTAOPass(scene, camera, 1, 1);
    gtao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.5, thickness: 1.2, scale: 1.1 }); gtao.blendIntensity = 0.8;
    composer.addPass(gtao);
    const fx = new RenderPass(fxScene, camera); fx.clear = false; composer.addPass(fx);
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.5, 1.6));
    composer.addPass(new OutputPass());
  } catch (e) { composer = null; }

  // ---------- sizing: fit the room's width, never crop the character ----------
  // camera matched to the photo: desk front edge at z=-1.2, desk top 0.79 m high
  const photoCam = () => {
    const c = photo(); const deskTop = 0.79;
    const half = c.ih / 2, a = c.floorY - half, b = c.deskY - half;
    const eye = deskTop * a / (a - b), ppm = b / (eye - deskTop), dist = c.f / ppm;
    const x = -(c.cx - c.iw / 2) / ppm;
    camera.fov = 2 * Math.atan(half / c.f) * 180 / Math.PI;
    camera.position.set(x, eye, -1.2 + dist); camera.lookAt(x, eye, -10);
    roll.scale.setScalar(c.scale || 1);
    camera.updateProjectionMatrix();
  };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (photo) { photoCam(); return; }
    const halfW = office ? 2.05 : 2.05, dist = office ? 5.9 : 5.0; // room width shown at the desk
    const vfov = 2 * Math.atan(Math.tan(Math.atan(halfW / dist)) / camera.aspect) * 180 / Math.PI;
    camera.fov = THREE.MathUtils.clamp(vfov, 27, camera.aspect < 1 ? 46 : 54);
    camera.updateProjectionMatrix();
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); }
  };
  new ResizeObserver(resize).observe(canvas); resize();

  // ---------- interaction ----------
  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2(), ndc = new THREE.Vector2();
  let lastInput = performance.now(), hovering = false;
  const ray = new THREE.Raycaster();
  const hitMe = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); return ray.intersectObject(swivel, true).length > 0;
  };
  addEventListener("pointermove", (e) => { pointer.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); lastInput = performance.now(); });
  addEventListener("keydown", () => { lastInput = performance.now(); });
  addEventListener("scroll", () => { lastInput = performance.now(); }, { passive: true });
  let hoverT = 0;
  if (interactive) {
    canvas.addEventListener("pointermove", (e) => { const n = performance.now(); if (n - hoverT < 90) return; hoverT = n; hovering = hitMe(e); canvas.style.cursor = hovering ? "pointer" : ""; });
    canvas.addEventListener("click", (e) => { if (hitMe(e)) toggleTurn(); });
  }

  // ---------- behaviour ----------
  // state: work (type/think/stretch/chill) | out (roll back + swivel) | facing (wave, then relax) | in (swivel back + roll in)
  let state = "work", act = "type", actUntil = 6, stateT = 0, turnK = 0, rollK = 0, facingUntil = 0;
  const setState = (s) => { state = s; stateT = 0; onState && onState(s); };
  const pickAct = (t) => {
    const idle = (performance.now() - lastInput) / 1000;
    const pool = idle > 5 ? ["chill", "chill", "stretch", "think", "type"] : ["type", "type", "think", "chill", "stretch"];
    act = act === "type" ? pool[Math.floor(Math.random() * pool.length)] : "type";
    if (act === "type" && Math.random() < 0.15) act = "think";
    actUntil = t + (act === "type" ? 6 + Math.random() * 6 : act === "chill" ? 6 + Math.random() * 3 : 3.2);
  };
  function toggleTurn() {
    if (state === "work") { setState("out"); onTurn && onTurn("out"); }
    else if (state === "facing") { setState("in"); onTurn && onTurn("in"); }
  }

  let paused = false;
  let entered = false, enterT = 0, visible = true, raf = 0, keyT = 0, blinkT = 2, readyFired = false;
  const clock = new THREE.Clock();
  const headWorld = new THREE.Vector3();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();

  const tick = () => {
    raf = visible && !paused ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, m = reduced ? 0.25 : 1;
    stateT += dt;

    // ----- state machine -----
    let pose = act, typing = false;
    if (state === "work") {
      if (t > actUntil) pickAct(t);
      typing = act === "type" || act === "think";
    } else if (state === "out") {
      rollK = Math.min(1, rollK + dt / 0.55);
      if (rollK >= 1) turnK = Math.min(1, turnK + dt / 1.0);
      pose = "relax";
      if (turnK >= 1) { setState("facing"); facingUntil = 7; onWave && onWave(); }
    } else if (state === "facing") {
      pose = stateT < 2.6 ? "wave" : "relax";
      if (stateT > facingUntil) { setState("in"); onTurn && onTurn("in"); }
    } else if (state === "in") {
      turnK = Math.max(0, turnK - dt / 1.0);
      if (turnK <= 0) rollK = Math.max(0, rollK - dt / 0.55);
      pose = "relax";
      if (turnK <= 0 && rollK <= 0) { setState("work"); act = "type"; actUntil = t + 5; }
    }

    // chair: roll back, then swivel
    roll.position.z = chairZ + easeIO(rollK) * 0.38;
    swivel.rotation.y = easeIO(turnK) * Math.PI;

    // ----- pose blending -----
    const target = poseOf(pose);
    const k = state === "work" ? 4 : 6;
    for (const side of ["R", "L"]) for (let i = 0; i < 6; i++) cur[side][i] = damp(cur[side][i], target[side][i], k, dt);
    cur.lean = damp(cur.lean, target.lean, 3, dt);
    cur.head[0] = damp(cur.head[0], target.head[0], 4, dt); cur.head[1] = damp(cur.head[1], target.head[1], 4, dt);

    const exR = [0, 0, 0, 0, 0, 0], exL = [0, 0, 0, 0, 0, 0];
    if (typing && act === "type" && state === "work") {
      exR[0] = Math.max(0, Math.sin(t * 13)) * 0.06 * m; exL[0] = Math.max(0, Math.sin(t * 13 + 1.9)) * 0.06 * m;
      exR[2] = Math.sin(t * 2.1) * 0.04 * m; exL[2] = Math.sin(t * 2.4 + 1) * 0.04 * m;
      keyT -= dt; if (keyT <= 0) { keyT = 0.07 + Math.random() * 0.14; if (Math.random() > 0.08) onKey && onKey(); }
    }
    if (pose === "wave") exR[5] = Math.sin(stateT * 11) * 0.4 * m;
    applyArm(arms.R, cur.R, exR); applyArm(arms.L, cur.L, exL);
    if (rig) rig.update(pose, dt, { t, typing: typing && act === "type" && state === "work", wave: pose === "wave",
      headYaw: state === "facing" ? -smooth.x * 0.4 : (act === "type" ? Math.sin(t * 0.4) * 0.05 : 0), headPitch: state === "facing" ? smooth.y * 0.15 : 0 });

    torso.rotation.x = cur.lean + Math.sin(t * 1.7) * 0.008 * m;
    torso.scale.y = 1 + Math.sin(t * 1.7) * 0.01 * m;
    let hx = cur.head[0], hy = 0, hz = cur.head[1];
    if (state === "work" && act === "chill") { hx += Math.sin(t * 4.6) * 0.09 * m; hz += Math.sin(t * 2.3) * 0.05 * m; }
    if (state === "work" && act === "type") { hy = Math.sin(t * 0.4) * 0.05 * m; }
    if (state === "facing" || (state === "out" && turnK > 0.6)) { hy = smooth.x * 0.45; hx = cur.head[0] + smooth.y * 0.2; }
    headG.rotation.x = damp(headG.rotation.x, hx, 6, dt); headG.rotation.y = damp(headG.rotation.y, hy, 6, dt); headG.rotation.z = damp(headG.rotation.z, hz, 6, dt);

    // face: blink, brows, smile size
    blinkT -= dt; const blink = blinkT < 0.12 ? 0.12 : 1; if (blinkT < 0) blinkT = 2.5 + Math.random() * 3;
    eyes.forEach((e) => (e.scale.y = 1.15 * blink));
    // eyes stay blissfully closed; they open when he says hi or is thinking
    const open = (state === "facing" && pose === "wave") || (state === "work" && act === "think");
    openEyes.visible = open; closedEyes.visible = !open;
    const happy = state === "facing" ? 1 : 0;
    mouth.scale.setScalar(damp(mouth.scale.x, 1 + happy * 0.35, 6, dt));
    brows.forEach((b) => (b.position.y = damp(b.position.y, 0.335 + (pose === "think" ? 0.012 : 0) + happy * 0.01, 6, dt)));

    // world
    if (officeRoom) officeRoom.update(t, m);
    swaying.forEach(({ g, p }) => { g.rotation.z = Math.sin(t * 0.8 + p) * 0.025 * m; g.rotation.x = Math.cos(t * 0.6 + p) * 0.015 * m; });
    curtains.forEach((c, i) => (c.rotation.y = Math.sin(t * 0.5 + i) * 0.05 * m));
    bulbs.forEach((b, i) => { const v = 2.6 + Math.sin(t * 2 + i * 1.3) * 1.4 * m; b.material.color.set(i % 3 ? "#ffcf7a" : "#ff9fd0").multiplyScalar(v); });
    steam.forEach((s) => { const u = (t * 0.25 + s.userData.o) % 1; s.position.set(0.62 + Math.sin(u * 6 + s.userData.o * 9) * 0.02, 0.9 + u * 0.3, -1.42); s.scale.setScalar(0.04 + u * 0.08); s.material.opacity = Math.sin(u * Math.PI) * 0.3; });
    const showNotes = state === "work" && act === "chill" ? 1 : 0;
    if (rig) rig.headWorld(headWorld); else head.getWorldPosition(headWorld);
    notes.forEach((s) => { const u = (t * 0.35 + s.userData.o) % 1; s.position.set(headWorld.x + 0.3 + Math.sin(u * 5 + s.userData.o * 7) * 0.08, headWorld.y + 0.1 + u * 0.45, headWorld.z); s.material.opacity = damp(s.material.opacity, Math.sin(u * Math.PI) * 0.9 * showNotes, 5, dt); });
    const pa = dust.geometry.attributes.position;
    for (let i = 0; i < dustN; i++) { let y = pa.getY(i) + dt * 0.02 * m; if (y > 1.6) y = 0.85; pa.setY(i, y); }
    pa.needsUpdate = true;

    // ----- camera -----
    if (photo) { /* fixed: it has to line up with the photo */ }
    else {
    if (entered) enterT = Math.min(1, enterT + dt / 2.2);
    const close = state === "facing" || (state === "out" && turnK > 0.3) ? 1 : 0;
    const ce = ease(enterT);
    camPos.lerpVectors(camFar, camHome, ce); camLook.copy(lookHome);
    smooth.lerp(pointer, 1 - Math.exp(-3 * dt));
    camera.userData.close = damp(camera.userData.close || 0, close, 2.2, dt);
    camPos.lerp(camClose, camera.userData.close * ce); camLook.lerp(lookClose, camera.userData.close * ce);
    camera.position.set(camPos.x + smooth.x * 0.28 * m, camPos.y - smooth.y * 0.1 * m, camPos.z);
    camera.lookAt(camLook);
    }

    // keep the speech bubble over his head
    if (anchor) {
      const cl = photo ? 0.5 : camera.userData.close || 0;
      headWorld.y += (rig ? 0.6 : 0.42) - cl * 0.2; headWorld.x += cl * 0.42; headWorld.project(camera);
      anchor.style.transform = `translate3d(${(headWorld.x * 0.5 + 0.5) * canvas.clientWidth}px, ${(-headWorld.y * 0.5 + 0.5) * canvas.clientHeight}px, 0) translate(-50%, -100%)`;
    }

    if (composer) composer.render(dt);
    else if (photo) renderer.render(scene, camera);
    else { renderer.render(scene, camera); renderer.autoClear = false; renderer.render(fxScene, camera); renderer.autoClear = true; }
    if (!readyFired) { readyFired = true; requestAnimationFrame(() => onReady && onReady()); }
  };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { clock.getDelta(); tick(); } }).observe(canvas);
  renderer.compile(scene, camera);
  tick();

  return {
    enter(instant = false) { entered = true; if (instant || reduced) enterT = 1; },
    // stop drawing while the room is hidden (saves battery), resume when shown again
    refit() { resize(); },
    pause(p) { paused = p; if (!p && visible && !raf) { clock.getDelta(); tick(); } },
    turn: toggleTurn,
    get state() { return state; },
    // jump straight to facing the camera (used for testing and reduced motion)
    face() { rollK = 1; turnK = 1; setState("facing"); facingUntil = 1e9; },
  };
}
