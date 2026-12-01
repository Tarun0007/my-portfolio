// The office, built in Three.js to match the reference render: warm sunset through sheer curtains,
// white desk with drawers, two floating shelves with books, three framed prints, an AC, ultrawide + vertical monitor,
// glass PC case, speakers, a tall plant and a round fluffy rug.
// EDIT ME: positions are in metres. The back wall is at z = -2, the floor at y = 0.
import * as THREE from "three";

export const OFFICE = {
  shift: -0.3,          // the whole desk setup sits this far left of centre
  leftWall: -1.55,      // left wall (with the window)
  rightWall: 1.62,      // right wall
  chairX: -0.28,        // chair in front of the ultrawide monitor
};

export function buildOffice({ scene, mat, glowMat, rbox, cyl, ball, canvasTex, shade, screens = {} }) {
  const S = OFFICE.shift, WZ = -2;
  const g = new THREE.Group(); scene.add(g);
  const add = (m, parent = g) => { parent.add(m); return m; };
  const box = (w, h, d, material, x, y, z, parent = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); m.position.set(x, y, z); return shade(add(m, parent)); };
  const updaters = [];
  const built = {}; // hand-built stand-ins, hidden once the real prop models load

  // ---------- materials ----------
  const wallMat = mat("#ecdccd", { roughness: 0.95 });
  const white = mat("#f4f1ec", { roughness: 0.55 });
  const whiteSoft = mat("#efebe5", { roughness: 0.8 });
  const black = mat("#1d1b1b", { roughness: 0.45, metalness: 0.2 });
  const dark = mat("#2a2726", { roughness: 0.5, metalness: 0.15 });
  const steel = mat("#c9c6c2", { roughness: 0.3, metalness: 0.8 });

  // ---------- room shell ----------
  const W = OFFICE.rightWall - OFFICE.leftWall, cx = (OFFICE.rightWall + OFFICE.leftWall) / 2;
  const wall = box(W + 0.2, 3, 0.1, wallMat, cx, 1.5, WZ - 0.05); wall.castShadow = false;
  const rWall = box(0.1, 3, 6, wallMat, OFFICE.rightWall + 0.05, 1.5, 1); rWall.castShadow = false;
  // left wall with a window opening (z -1.75 .. 0.6, y 0.35 .. 2.5) so the sun can come through
  const winZ0 = -1.75, winZ1 = 0.6, winY0 = 0.35, winY1 = 2.5, LX = OFFICE.leftWall - 0.05;
  box(0.1, winY0, 6, wallMat, LX, winY0 / 2, 1);
  box(0.1, 3 - winY1, 6, wallMat, LX, (3 + winY1) / 2, 1);
  box(0.1, 3, 0.25, wallMat, LX, 1.5, WZ + 0.125);
  box(0.1, 3, 3.4 - winZ1, wallMat, LX, 1.5, winZ1 + (3.4 - winZ1) / 2 + 0.6);
  // window frame + bright sky behind it
  const frameM = mat("#f6f2ec", { roughness: 0.5 });
  for (const z of [winZ0, (winZ0 + winZ1) / 2, winZ1]) box(0.08, winY1 - winY0, 0.05, frameM, LX + 0.02, (winY0 + winY1) / 2, z);
  for (const y of [winY0, 1.45, winY1]) box(0.08, 0.05, winZ1 - winZ0, frameM, LX + 0.02, y, (winZ0 + winZ1) / 2);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(winZ1 - winZ0, winY1 - winY0), glowMat("#ffd9a8", 1.6));
  sky.rotation.y = Math.PI / 2; sky.position.set(LX - 0.6, (winY0 + winY1) / 2, (winZ0 + winZ1) / 2); g.add(sky);
  // ceiling + baseboards
  box(W + 0.2, 0.1, 6, mat("#f3ebe2", { roughness: 1 }), cx, 2.75, 1).castShadow = false;
  box(W, 0.07, 0.015, white, cx, 0.035, WZ + 0.008);
  box(0.015, 0.07, 6, white, OFFICE.rightWall - 0.008, 0.035, 1);

  // floor: light oak planks running left-right
  const floorTex = canvasTex(1024, 1024, (c, w, h) => {
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = (r * h) / rows, off = (r % 2) * 300 + Math.random() * 200;
      for (let x = -off; x < w; x += 700) {
        const l = 62 + Math.random() * 7;
        c.fillStyle = `hsl(32, 42%, ${l}%)`; c.fillRect(x, y, 700, h / rows);
        for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(120,80,40,${0.04 + Math.random() * 0.05})`; c.lineWidth = 1 + Math.random() * 2; c.beginPath(); const yy = y + Math.random() * (h / rows); c.moveTo(x, yy); c.bezierCurveTo(x + 200, yy + 4, x + 450, yy - 4, x + 700, yy + 2); c.stroke(); }
        c.fillStyle = "rgba(90,60,35,.35)"; c.fillRect(x, y, 2, h / rows);
      }
      c.fillStyle = "rgba(90,60,35,.3)"; c.fillRect(0, y, w, 2);
    }
  }, [2.5, 3]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.2, 6), mat("#ffffff", { map: floorTex, roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, 1); floor.receiveShadow = true; g.add(floor);

  // sheer curtains in front of the window, lit from behind
  const curtainMat = new THREE.MeshStandardMaterial({ color: "#fff3e6", emissive: "#ffcf9a", emissiveIntensity: 0.55, roughness: 1, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const curtains = [];
  for (const [z0, z1] of [[winZ0 - 0.15, -0.45], [0.05, winZ1 + 0.3]]) {
    const geo = new THREE.PlaneGeometry(z1 - z0, 2.62, 60, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.035 + Math.sin(p.getX(i) * 7.3) * 0.02);
    geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, curtainMat); c.rotation.y = Math.PI / 2; c.position.set(LX + 0.14, 1.33, (z0 + z1) / 2); c.castShadow = true; g.add(c); curtains.push(c);
  }
  box(0.02, 0.02, winZ1 - winZ0 + 0.6, steel, LX + 0.14, 2.66, (winZ0 + winZ1) / 2);

  // round fluffy rug (shell layers)
  const rugTex = canvasTex(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = v > 0.35 ? 255 : 0; } c.putImageData(d, 0, 0); }, [6, 6]);
  for (let i = 0; i < 14; i++) {
    const k = i / 13;
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color("#f6f3ee").multiplyScalar(0.82 + k * 0.18), alphaMap: i ? rugTex : null, alphaTest: i ? 0.35 + k * 0.5 : 0, roughness: 1, transparent: false });
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.98 - k * 0.04, 64), m);
    r.rotation.x = -Math.PI / 2; r.position.set(OFFICE.chairX + 0.1, 0.004 + k * 0.03, -0.55); r.scale.y = 0.85; r.receiveShadow = true; g.add(r);
  }

  // ---------- desk ----------
  const deskW = 2.4, deskD = 0.68, deskH = 0.72, dX = 0.05 + S, dZ = WZ + deskD / 2 + 0.02;
  rbox(deskW, 0.035, deskD, 0.008, white, dX, deskH - 0.0175, dZ, g);
  for (const z of [dZ + deskD / 2 - 0.08, dZ - deskD / 2 + 0.08]) cyl(0.022, 0.022, deskH - 0.035, white, dX - deskW / 2 + 0.14, (deskH - 0.035) / 2, z, g, 20);
  // drawer unit under the right side
  const uW = 0.56, uX = dX + deskW / 2 - uW / 2 - 0.05, uH = deskH - 0.04;
  rbox(uW, uH, deskD - 0.06, 0.01, white, uX, uH / 2 + 0.01, dZ, g);
  const drawerH = [0.21, 0.21, 0.24];
  let y = uH + 0.01;
  drawerH.forEach((h) => {
    y -= h + 0.005;
    rbox(uW - 0.02, h - 0.01, 0.02, 0.006, whiteSoft, uX, y + h / 2, dZ + (deskD - 0.06) / 2 + 0.008, g);
    rbox(0.16, 0.022, 0.012, 0.008, dark, uX, y + h - 0.035, dZ + (deskD - 0.06) / 2 + 0.019, g);
  });
  // cable + clamp under the desk
  box(0.03, 0.06, 0.03, dark, dX - 0.95, deskH - 0.06, WZ + 0.1);

  // ---------- floating shelves with LED strips ----------
  const shW = 1.96, shX = 0.03 + S, shD = 0.24, ledM = glowMat("#ffc77d", 3);
  const shelves = [1.42, 1.76];
  shelves.forEach((sy) => {
    rbox(shW, 0.035, shD, 0.006, white, shX, sy, WZ + shD / 2, g);
    const led = new THREE.Mesh(new THREE.BoxGeometry(shW - 0.06, 0.006, 0.012), ledM); led.position.set(shX, sy - 0.02, WZ + 0.04); g.add(led);
    // a soft warm wash on the wall under each shelf
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(shW + 0.3, 0.45), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,190,110,.55)"); gr.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.15, "rgba(0,0,0,0)"); gx.addColorStop(0.85, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = gx; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    wash.position.set(shX, sy - 0.24, WZ + 0.003); g.add(wash);
    const pl = new THREE.PointLight("#ffbf70", 0.35, 1.2, 2); pl.position.set(shX, sy - 0.08, WZ + 0.15); g.add(pl);
  });

  // books on the lower shelf
  const bookCols = ["#d8896a", "#e3a385", "#c46f55", "#efe6d6", "#d3d8c6", "#a3b5a4", "#8fa392", "#5d6d85", "#46546d", "#bdb7ad", "#e6d6b4", "#d6a24a", "#e2bd76", "#f1e9d8", "#c9b9a3"];
  let bx = -0.64 + S + 0.02; const top = shelves[0] + 0.0175;
  for (let i = 0; i < 26; i++) {
    const th = 0.024 + Math.random() * 0.022, h = 0.19 + Math.random() * 0.07, col = bookCols[(i * 7 + (i % 3)) % bookCols.length];
    if (i === 13 || i === 24) { // a couple of leaning books
      const b = rbox(th, h, 0.16, 0.003, mat(col, { roughness: 0.7 }), bx + 0.05, top + h / 2 - 0.01, WZ + 0.12, g); b.rotation.z = -0.32; bx += 0.09; continue;
    }
    if (i === 8) bx += 0.03;
    rbox(th, h, 0.16, 0.003, mat(col, { roughness: 0.7 }), bx + th / 2, top + h / 2, WZ + 0.12, g);
    bx += th + 0.002;
  }

  // three framed prints on the upper shelf
  const artTex = (draw) => canvasTex(256, 320, (c, w, h) => { c.fillStyle = "#f3efe8"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2725"; draw(c, w, h); });
  const prints = [
    { x: -0.66, w: 0.27, h: 0.32, art: (c, w, h) => { c.beginPath(); c.arc(w / 2, h * 0.33, 34, 0, Math.PI * 2); c.fill(); c.fillRect(w / 2 - 50, h * 0.5, 100, 30); c.beginPath(); c.arc(w / 2, h * 0.75, 50, Math.PI, 0); c.fill(); } },
    { x: -0.33, w: 0.26, h: 0.25, art: (c, w, h) => { c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w * 0.32 + i * 9, h * 0.25); c.bezierCurveTo(w * 0.2 + i * 9, h * 0.45, w * 0.5 + i * 9, h * 0.55, w * 0.34 + i * 9, h * 0.75); c.stroke(); } } },
    { x: 0.0, w: 0.26, h: 0.25, art: (c, w, h) => { c.beginPath(); c.moveTo(w * 0.3, h * 0.25); c.lineTo(w * 0.72, h * 0.3); c.lineTo(w * 0.62, h * 0.74); c.closePath(); c.fill(); c.fillStyle = "#f3efe8"; c.beginPath(); c.arc(w * 0.62, h * 0.55, 30, 0, Math.PI * 2); c.fill(); } },
  ];
  const top2 = shelves[1] + 0.0175;
  prints.forEach((p) => {
    const fr = new THREE.Group(); fr.position.set(p.x + S, top2 + p.h / 2, WZ + 0.06); fr.rotation.x = -0.06; g.add(fr);
    rbox(p.w, p.h, 0.025, 0.004, black, 0, 0, 0, fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.8, p.h * 0.84), mat("#ffffff", { map: artTex(p.art), roughness: 0.9 })); art.position.z = 0.0135; fr.add(art);
  });
  // small white model car
  const car = new THREE.Group(); car.position.set(0.3 + S, top2, WZ + 0.12); g.add(car); built.car = [car];
  rbox(0.2, 0.04, 0.08, 0.018, mat("#f6f6f4", { roughness: 0.25, metalness: 0.2 }), 0, 0.035, 0, car);
  rbox(0.1, 0.03, 0.07, 0.014, mat("#2b2d33", { roughness: 0.1, metalness: 0.4 }), -0.01, 0.065, 0, car);
  for (const [x, z] of [[-0.065, 0.04], [0.065, 0.04], [-0.065, -0.04], [0.065, -0.04]]) { const wh = cyl(0.017, 0.017, 0.012, dark, x, 0.017, z, car, 16); wh.rotation.x = Math.PI / 2; }
  // vase with eucalyptus
  const vase = cyl(0.045, 0.04, 0.16, mat("#efe9df", { roughness: 0.6 }), 0.52 + S, top2 + 0.08, WZ + 0.12, g, 28); built.vase = [vase];
  const eucM = mat("#7f9a83", { roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, stem = new THREE.Group(); stem.position.set(vase.position.x, top2 + 0.15, vase.position.z); stem.rotation.set(Math.sin(a) * 0.35, 0, Math.cos(a) * 0.4); g.add(stem); built.vase.push(stem);
    for (let j = 0; j < 7; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), eucM); l.position.set(Math.sin(j) * 0.015, 0.04 + j * 0.035, 0); l.rotation.y = j; l.castShadow = true; stem.add(l); }
  }
  // flat stack of books
  [["#e6d6b4", 0.2], ["#efe6d6", 0.19], ["#c9b9a3", 0.18]].forEach(([c, w], i) => rbox(w, 0.028, 0.14, 0.004, mat(c, { roughness: 0.7 }), 0.74 + S, top2 + 0.014 + i * 0.029, WZ + 0.11, g));

  // ---------- AC unit ----------
  const ac = new THREE.Group(); ac.position.set(0 + S, 2.23, WZ + 0.11); g.add(ac); built.ac = [ac];
  rbox(0.92, 0.3, 0.2, 0.05, mat("#f4f2ef", { roughness: 0.35 }), 0, 0, 0, ac);
  rbox(0.86, 0.025, 0.02, 0.008, mat("#dcd9d4", { roughness: 0.5 }), 0, -0.11, 0.095, ac);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.018), new THREE.MeshBasicMaterial({ map: canvasTex(128, 40, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = "#9fe3ff"; c.font = "bold 30px monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("24°", w / 2, h / 2 + 2); }), toneMapped: false }));
  disp.position.set(0, 0.03, 0.101); ac.add(disp);

  // ---------- monitors ----------
  const scrMat = (key, fallback) => {
    const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
    if (screens[key]) new THREE.TextureLoader().load(screens[key], (t) => { t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.color.setScalar(0.92); m.needsUpdate = true; });
    else m.color.set(fallback);
    return m;
  };
  // curved ultrawide
  const uwW = 0.99, uwH = 0.36, R = 1.5, theta = uwW / R, uwX = 0.02 + S, uwY = 1.09, uwZ = WZ + 0.2;
  const uw = new THREE.Group(); uw.position.set(uwX, uwY, uwZ); g.add(uw);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, uwH + 0.02, 48, 1, true, Math.PI - theta / 2 - 0.006, theta + 0.012), black);
  shell.material = black.clone(); shell.material.side = THREE.DoubleSide; shell.position.z = R; shell.castShadow = true; uw.add(shell);
  const scrGeo = new THREE.CylinderGeometry(R - 0.004, R - 0.004, uwH - 0.012, 48, 1, true, Math.PI - theta / 2, theta);
  // flip UVs so the picture reads correctly on the inside of the curve
  const uv = scrGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const scr = new THREE.Mesh(scrGeo, scrMat("ultrawide", "#14161c")); scr.material.side = THREE.BackSide; scr.position.z = R; uw.add(scr);
  cyl(0.02, 0.02, 0.22, steel, 0, -0.29, -0.06, uw, 16);
  rbox(0.32, 0.012, 0.16, 0.006, steel, 0, -uwY + deskH + 0.006, -0.02, uw);
  // light bar + webcam on top
  rbox(0.5, 0.018, 0.03, 0.008, dark, 0, uwH / 2 + 0.03, 0.02, uw);
  rbox(0.07, 0.035, 0.035, 0.01, dark, 0, uwH / 2 + 0.06, 0.02, uw);
  const glowBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.004, 0.012), glowMat("#fff1dc", 2)); glowBar.position.set(0, uwH / 2 + 0.02, 0.03); uw.add(glowBar);
  // vertical monitor on an arm
  const vm = new THREE.Group(); vm.position.set(-0.62 + S, 1.09, WZ + 0.24); vm.rotation.y = 0.12; g.add(vm);
  rbox(0.3, 0.55, 0.025, 0.008, black, 0, 0, 0, vm);
  const vs = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.53), scrMat("vertical", "#14161c")); vs.position.z = 0.0135; vm.add(vs);
  // arm: clamp at the desk back, two segments
  cyl(0.018, 0.018, 0.3, dark, -0.64 + S, deskH + 0.15, WZ + 0.08, g, 14);
  const arm1 = rbox(0.24, 0.035, 0.035, 0.012, dark, -0.73 + S, deskH + 0.28, WZ + 0.12, g); arm1.rotation.z = 0.5;
  const arm2 = rbox(0.18, 0.035, 0.035, 0.012, dark, -0.74 + S, deskH + 0.38, WZ + 0.2, g); arm2.rotation.z = -0.4;

  // ---------- desk items ----------
  const onDesk = deskH;
  // speakers
  for (const x of [-0.4 + S, 0.58 + S]) {
    const sp = new THREE.Group(); sp.position.set(x, onDesk, WZ + 0.3); g.add(sp);
    rbox(0.12, 0.17, 0.14, 0.012, mat("#f2efea", { roughness: 0.4 }), 0, 0.085, 0, sp);
    const woof = cyl(0.04, 0.04, 0.01, dark, 0, 0.065, 0.07, sp, 28); woof.rotation.x = Math.PI / 2;
    const tw = cyl(0.015, 0.015, 0.01, dark, 0, 0.135, 0.07, sp, 20); tw.rotation.x = Math.PI / 2;
  }
  // desk mat, keyboard, mouse
  rbox(1.06, 0.004, 0.32, 0.03, mat("#c9c3bb", { roughness: 1 }), 0.03 + S, onDesk + 0.002, WZ + 0.5, g);
  const kb = new THREE.Group(); kb.position.set(0 + S, onDesk + 0.004, WZ + 0.52); kb.rotation.x = 0.04; g.add(kb);
  rbox(0.43, 0.022, 0.14, 0.01, mat("#ece8e1", { roughness: 0.5 }), 0, 0.011, 0, kb);
  const keyGeo = new THREE.BoxGeometry(0.017, 0.012, 0.017), keys = new THREE.InstancedMesh(keyGeo, mat("#f7f4ef", { roughness: 0.55 }), 15 * 5);
  const kd = new THREE.Object3D(); let ki = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { kd.position.set(-0.185 + c * 0.0265, 0.028, -0.05 + r * 0.025); kd.updateMatrix(); keys.setMatrixAt(ki++, kd.matrix); }
  keys.castShadow = true; kb.add(keys);
  ball(0.03, mat("#f4f2ee", { roughness: 0.35 }), 0.34 + S, onDesk + 0.012, WZ + 0.52, g, 0.9, 0.45, 1.3);
  // phone on a wooden stand
  rbox(0.07, 0.015, 0.06, 0.005, mat("#c99c6b", { roughness: 0.6 }), 0.43 + S, onDesk + 0.008, WZ + 0.36, g);
  const ph = rbox(0.07, 0.14, 0.008, 0.008, dark, 0.43 + S, onDesk + 0.08, WZ + 0.35, g); ph.rotation.x = -0.25; built.phone = [ph];
  const phS = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.13), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#c7a6ff"); gr.addColorStop(0.5, "#8f7cf0"); gr.addColorStop(1, "#ffb6d1"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), toneMapped: false }));
  phS.position.z = 0.0045; ph.add(phS);
  // pencil cup
  cyl(0.032, 0.03, 0.09, mat("#efe9df", { roughness: 0.6 }), -0.23 + S, onDesk + 0.045, WZ + 0.28, g, 24);
  ["#2b6cb0", "#e07a2f", "#222", "#c53030"].forEach((c, i) => { const p = cyl(0.004, 0.004, 0.15, mat(c), -0.24 + S + i * 0.008, onDesk + 0.1, WZ + 0.28 + (i % 2) * 0.01, g, 8); p.rotation.z = (i - 1.5) * 0.12; });
  // sticky notes on the wall
  [["#f6e27a", 0.21], ["#b9e08a", 0.3]].forEach(([c, x]) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.07), mat(c, { roughness: 0.9 })); n.position.set(x + S, 0.86, WZ + 0.002); n.rotation.z = (Math.random() - 0.5) * 0.1; g.add(n); });
  // mug
  const mug = cyl(0.04, 0.038, 0.1, mat("#f2eee8", { roughness: 0.45 }), -0.89 + S, onDesk + 0.05, WZ + 0.5, g, 28);
  const handle = shade(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 10, 20), mug.material)); handle.position.set(-0.89 + S + 0.045, onDesk + 0.05, WZ + 0.5); g.add(handle);
  cyl(0.05, 0.05, 0.006, mat("#c99c6b"), -0.89 + S, onDesk + 0.003, WZ + 0.5, g, 28);
  // digital clock
  const clk = rbox(0.12, 0.05, 0.04, 0.01, dark, -0.57 + S, onDesk + 0.025, WZ + 0.42, g);
  const clkS = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.035), new THREE.MeshBasicMaterial({ map: canvasTex(200, 70, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8e6e1"; c.font = "bold 50px monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("08:25", w / 2, h / 2 + 3); }), toneMapped: false }));
  clkS.position.z = 0.021; clk.add(clkS);

  // ---------- glass PC case with warm rings ----------
  const pc = new THREE.Group(); pc.position.set(0.93 + S, onDesk, WZ + 0.28); g.add(pc);
  const pcW = 0.33, pcH = 0.44, pcD = 0.38, edge = mat("#f3f0eb", { roughness: 0.4 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.018, pcH, 0.018, edge, (x * pcW) / 2, pcH / 2, (z * pcD) / 2, pc);
  for (const y of [0.009, pcH - 0.009]) box(pcW, 0.018, pcD, edge, 0, y, 0, pc);
  box(pcW - 0.03, pcH - 0.03, 0.01, edge, 0, pcH / 2, -pcD / 2 + 0.01, pc);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(pcW - 0.01, pcH - 0.02, pcD - 0.01), new THREE.MeshStandardMaterial({ color: "#d9d4cc", transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0, depthWrite: false }));
  glass.position.y = pcH / 2; pc.add(glass);
  const ringM = glowMat("#ffb062", 1.3);
  [[0, 0.32], [0, 0.2], [0.08, 0.08]].forEach(([dz, y], i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.005, 10, 40), ringM); r.position.set(-0.04 + (i === 2 ? 0.06 : 0), y, dz - 0.1); r.rotation.y = Math.PI / 2; pc.add(r); });
  box(0.12, 0.04, 0.2, dark, 0.04, 0.12, -0.05, pc);
  const pcLight = new THREE.PointLight("#ffa154", 0.6, 1.2, 2); pcLight.position.set(0, 0.25, 0); pc.add(pcLight);

  // ---------- plants ----------
  const leafTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#2f5a2f"); gr.addColorStop(0.5, "#4c7f45"); gr.addColorStop(1, "#2f5a2f"); c.fillStyle = gr; c.beginPath(); c.moveTo(w / 2, 0); c.quadraticCurveTo(w, h * 0.45, w / 2, h); c.quadraticCurveTo(0, h * 0.45, w / 2, 0); c.fill(); c.strokeStyle = "rgba(200,230,170,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(w / 2, h - 4); c.stroke(); });
  const leafM = new THREE.MeshStandardMaterial({ color: "#3f7139", side: THREE.DoubleSide, roughness: 0.65 });
  const leafM2 = new THREE.MeshStandardMaterial({ color: "#56874a", side: THREE.DoubleSide, roughness: 0.65 });
  const lanceGeo = (L, Wd) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(Wd, L * 0.4, 0, L); sh.quadraticCurveTo(-Wd, L * 0.4, 0, 0); const geo = new THREE.ShapeGeometry(sh, 8); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const t = p.getY(k) / L; p.setZ(k, -t * t * 0.14 + Math.abs(p.getX(k)) * 0.4); } geo.computeVertexNormals(); return geo; };
  const swaying = [];
  // tall plant on the floor at the right (dracaena-like: long narrow leaves in clusters)
  const tp = new THREE.Group(); tp.position.set(OFFICE.rightWall - 0.32, 0, WZ + 0.55); g.add(tp); built.tallPlant = [tp];
  const pot = cyl(0.14, 0.11, 0.3, mat("#f2efea", { roughness: 0.5 }), 0, 0.15, 0, tp, 32);
  cyl(0.13, 0.13, 0.01, mat("#5a4030", { roughness: 1 }), 0, 0.295, 0, tp, 24);
  [[0, 0.9, 0], [-0.08, 1.15, 0.05], [0.09, 1.3, -0.04]].forEach(([sx, h, sz], si) => {
    const stem = cyl(0.012, 0.016, h, mat("#6b5a3e", { roughness: 0.9 }), sx * 0.5, 0.3 + h / 2, sz * 0.5, tp, 8); stem.rotation.z = -sx * 0.6;
    const crown = new THREE.Group(); crown.position.set(sx, 0.3 + h, sz); tp.add(crown); swaying.push({ g: crown, p: si * 2 });
    for (let i = 0; i < 16; i++) {
      const L = 0.3 + Math.random() * 0.14, leaf = new THREE.Mesh(lanceGeo(L, 0.035), i % 3 ? leafM : leafM2);
      leaf.castShadow = true;
      const a = (i / 16) * Math.PI * 2 + si; leaf.rotation.set(0, a, 0); leaf.rotateX(0.5 + Math.random() * 0.7); crown.add(leaf);
    }
  });
  // trailing pothos hanging from the lower shelf's right end
  const potX = 0.98 + S, potY = shelves[0] + 0.0175;
  built.pothos = [cyl(0.05, 0.042, 0.09, mat("#f2efea", { roughness: 0.5 }), potX - 0.06, potY + 0.045, WZ + 0.12, g, 24)];
  const heartTex = canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#4d8a45"; c.beginPath(); c.moveTo(w / 2, h - 4); c.bezierCurveTo(4, h * 0.55, 6, 6, w / 2, h * 0.28); c.bezierCurveTo(w - 6, 6, w - 4, h * 0.55, w / 2, h - 4); c.fill(); c.fillStyle = "rgba(220,240,150,.35)"; c.fillRect(w / 2 - 1, h * 0.3, 2, h * 0.6); });
  const heartM = new THREE.MeshStandardMaterial({ color: "#4a8040", side: THREE.DoubleSide, roughness: 0.6 });
  const heartShape = new THREE.Shape(); heartShape.moveTo(0, -0.028); heartShape.bezierCurveTo(-0.03, -0.005, -0.028, 0.03, 0, 0.018); heartShape.bezierCurveTo(0.028, 0.03, 0.03, -0.005, 0, -0.028);
  const heartGeo = new THREE.ShapeGeometry(heartShape, 6);
  for (let v = 0; v < 6; v++) {
    const vine = new THREE.Group(); vine.position.set(potX - 0.1 + v * 0.025, potY + 0.08, WZ + 0.1 + (v % 3) * 0.04); g.add(vine); swaying.push({ g: vine, p: v }); built.pothos.push(vine);
    const len = 4 + Math.floor(Math.random() * 8);
    for (let j = 0; j < len; j++) {
      const l = new THREE.Mesh(heartGeo, heartM);
      l.position.set(Math.sin(j * 1.3 + v) * 0.03 + (v - 2.5) * 0.02, -j * 0.05 + 0.02, 0.04 + Math.cos(j + v) * 0.02);
      l.rotation.set(-0.4 + Math.sin(j) * 0.4, Math.sin(j * 2 + v), Math.PI + Math.sin(j) * 0.5); l.castShadow = true; vine.add(l);
    }
  }

  // ---------- light: sunset through the window, warm room fill ----------
  scene.add(new THREE.HemisphereLight("#ffe7d1", "#a77a5c", 0.55));
  const sun = new THREE.DirectionalLight("#ffb46b", 2.3);
  sun.position.set(LX - 4, 2.6, -0.3); sun.target.position.set(0.6, 0.9, WZ); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight("#ffe2c6", 0.45); fill.position.set(1.5, 2.2, 4); scene.add(fill);
  const windowGlow = new THREE.PointLight("#ffcf9a", 1.2, 4, 1.5); windowGlow.position.set(LX + 0.4, 1.4, -0.6); scene.add(windowGlow);

  // ---------- real prop models (assets/props/*.glb, prepared from the files you sent) ----------
  const propSpots = [
    // name, position, rotation y, scale, replaces
    ["ac", [0 + S, 2.07, WZ + 0.13], 0, 1, "ac"],
    ["car", [0.3 + S, top2, WZ + 0.12], -0.35, 0.95, "car"],
    ["iphone", [0.43 + S, onDesk + 0.012, WZ + 0.355], 0, 1, "phone"],
    // hanging ivy: pot on the right end of the upper shelf, vines trailing past the lower shelf
    ["plant1", [shX + shW / 2 - 0.16, top2 - 0.5, WZ + 0.12], 0.3, 0.45, "pothos"],
    // round shrub scaled up as the floor plant on the right
    ["plant2", [OFFICE.rightWall - 0.38, 0, WZ + 0.55], 0.5, 2.7, "tallPlant"],
    // palm on the floor by the window
    ["palm", [OFFICE.leftWall + 0.38, 0, WZ + 0.45], 0.8, 1.75, null],
  ];
  (async () => {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([import("three/addons/loaders/GLTFLoader.js"), import("three/addons/libs/meshopt_decoder.module.js")]);
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    await Promise.all(propSpots.map(async ([name, pos, ry, sc, replaces]) => {
      try {
        const gltf = await loader.loadAsync(`/assets/props/${name}.glb`);
        const o = gltf.scene; o.position.set(...pos); o.rotation.y = ry; o.scale.setScalar(sc);
        if (name === "iphone") o.rotation.x = -0.25;
        o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        g.add(o);
        if (name === "plant1" || name === "palm" || name === "plant2") swaying.push({ g: o, p: pos[0] * 3 });
        if (replaces) built[replaces].forEach((b) => (b.visible = false));
      } catch (e) { console.warn("prop not loaded:", name, e); }
    }));
  })();

  updaters.push((t, m) => {
    swaying.forEach(({ g: s, p }) => { s.rotation.z = Math.sin(t * 0.7 + p) * 0.02 * m; s.rotation.x = Math.cos(t * 0.5 + p) * 0.012 * m; });
    curtains.forEach((c, i) => (c.rotation.z = Math.sin(t * 0.4 + i) * 0.01 * m));
    pcLight.intensity = 0.6 + Math.sin(t * 1.3) * 0.08 * m;
  });

  return { group: g, update: (t, m = 1) => updaters.forEach((u) => u(t, m)), deskH, chairX: OFFICE.chairX };
}
