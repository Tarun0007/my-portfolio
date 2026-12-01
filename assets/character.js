// Tarun, the rigged character (Mixamo skeleton), coloured from the reference picture and posed in code.
// The FBX has a skeleton but no colours and no animations, so both are done here.
import * as THREE from "three";

// EDIT ME: colours, taken from the reference picture
export const PALETTE = {
  hair: "#16110f", skin: "#f3c6a8", blush: "#f2a9a0", lip: "#d9877a", brow: "#5a3a2c",
  eyeWhite: "#fbf8f4", iris: "#3a2418", glasses: "#2e2826",
  phones: "#c73a26", phonesDark: "#9e2c1d",
  jacket: "#f1efeb", lining: "#d54a32", tee: "#f3b3bf",
  denim: "#4a6f9e", cuff: "#5f86b5", sock: "#d6402c", sockStripe: "#f7f2ec",
  shoe: "#cf3d29", sole: "#f4f1ec",
};

// Paint vertex colours by body region. Coordinates are the character's own space:
// y up (feet -0.5, head top 0.5), z towards the front, x to the character's left.
function paint(geo, boneNames) {
  const nrm = geo.attributes.normal, pos = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  const col = new Float32Array(pos.count * 3), proj = new Float32Array(pos.count), c = new THREE.Color();
  const C = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, new THREE.Color(v).convertSRGBToLinear()]));
  const eyes = [[-0.081, 0.262], [0.081, 0.262]];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(x);
    let best = 0, bw = -1;
    for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
    const b = boneNames[best] || "";
    let k = "jacket";
    if (/Foot|Toe/.test(b) || y < -0.43) k = y < -0.487 ? "sole" : "shoe";
    else if (y < -0.372 && /Leg|Foot/.test(b)) k = Math.floor((y + 0.43) / 0.011) % 2 ? "sockStripe" : "sock";
    else if (/Hand/.test(b)) k = "skin";
    else if (/UpLeg|Leg/.test(b)) k = y < -0.338 ? "cuff" : "denim";
    else if (/Head|Neck/.test(b) && y > 0.105) {
      // head: headphones, face, glasses, eyes, hair
      const front = z > 0.02;
      if (ax > 0.2 && y > 0.14 && y < 0.37) k = z > -0.08 && z < 0.1 ? (ax > 0.235 ? "phonesDark" : "phones") : "hair";
      else if (front && y > 0.115 && y < 0.335 && ax < 0.205 && z > 0.06) {
        k = "skin"; proj[i] = 1;
        // the sculpted glasses frame and arms stand off the face: paint them dark so they don't show as skin
        const nz = nrm.getZ(i);
        for (const [ex, ey] of eyes) { const d = Math.hypot(x - ex, y - ey); if (d > 0.05 && d < 0.1 && z > 0.11 && nz < 0.45) { k = "glasses"; proj[i] = 0; } }
        if (ax > 0.14 && y > 0.24 && y < 0.3 && nz < 0.5) { k = "glasses"; proj[i] = 0; }
      } else k = "hair";
    } else {
      // torso: jacket outside, red lining at the collar, pink tee between the flaps, jeans below
      const centreFront = ax < 0.068 && z > 0.07;
      if (y < -0.168 || (centreFront && y < -0.118)) k = "denim";
      else if (centreFront && y < 0.095) k = "tee";
      else if (ax > 0.064 && ax < 0.08 && z > 0.08 && y > -0.17) k = "lining";
    }
    if (!/Head|Neck|Arm|Hand/.test(b) && !(b === "LeftShoulder" || b === "RightShoulder") ) proj[i] = 1;
    if (/Shoulder/.test(b) && ax < 0.09) proj[i] = 1;
    c.copy(C[k]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aProj", new THREE.BufferAttribute(proj, 1));
}

// Poses as bone directions in the character's space (z = towards the desk).
// R = character's right arm (negative x). Left mirrors x.
const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
const POSES = {
  type:    { arm: V(-0.2, -0.72, 0.62), fore: V(0.12, -0.18, 1), hand: V(0.02, -0.35, 1), lean: 0.12, head: [0.12, 0, 0] },
  think:   { arm: V(-0.25, -0.55, 0.75), fore: V(0.35, 0.92, 0.35), hand: V(0.2, 0.9, 0.3), armL: V(0.2, -0.72, 0.62), foreL: V(-0.12, -0.18, 1), lean: 0.08, head: [0.02, 0, 0.15] },
  stretch: { arm: V(-0.35, 1, 0.05), fore: V(-0.05, 1, 0), hand: V(0, 1, 0), lean: -0.05, head: [-0.2, 0, 0] },
  chill:   { arm: V(-0.9, 0.45, -0.15), fore: V(0.7, 0.55, -0.35), hand: V(0.9, 0, -0.3), lean: -0.12, head: [-0.08, 0, 0] },
  wave:    { arm: V(-0.6, -0.35, 0.72), fore: V(-0.15, 1, 0.35), hand: V(-0.05, 1, 0.25), armL: V(0.2, -0.88, 0.4), foreL: V(-0.15, -0.55, 1), lean: 0, head: [0, 0, 0] },
  relax:   { arm: V(-0.2, -0.85, 0.45), fore: V(0.2, -0.3, 1), hand: V(0.1, -0.5, 1), lean: 0.02, head: [0, 0, 0] },
};
const mirror = (v) => new THREE.Vector3(-v.x, v.y, v.z);

export async function loadCharacter(url, { seatY = 0.51, scale = 1.5, frontUrl = "/character/tarun-front.webp" } = {}) {
  const [{ FBXLoader }, { mergeVertices }] = await Promise.all([
    import("three/addons/loaders/FBXLoader.js"), import("three/addons/utils/BufferGeometryUtils.js"),
  ]);
  const obj = await new FBXLoader().loadAsync(url);
  let mesh; obj.traverse((m) => { if (m.isSkinnedMesh) mesh = m; });
  const names = mesh.skeleton.bones.map((b) => b.name.replace("mixamorig", ""));
  let geo = mesh.geometry; if (geo.attributes.normal) geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-5); geo.computeVertexNormals(); paint(geo, names); mesh.geometry = geo;
  const tex = await new THREE.TextureLoader().loadAsync(frontUrl); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 });
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uFront = { value: tex };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aProj; varying vec3 vRest; varying vec3 vRestN; varying float vProj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position; vRestN = normal; vProj = aProj;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uFront; varying vec3 vRest; varying vec3 vRestN; varying float vProj;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        // reference picture is 1493x2000 and its proportions differ from the model's,
        // so model height maps to picture rows through measured anchors (hair, glasses, chin, collar, waist, hem, cuffs, shoes)
        float y = vRest.y, py;
        if (y > 0.257) py = mix(610.0, 210.0, (y - 0.257) / 0.24);
        else if (y > 0.11) py = mix(760.0, 610.0, (y - 0.11) / 0.147);
        else if (y > 0.075) py = mix(800.0, 760.0, (y - 0.075) / 0.035);
        else if (y > -0.19) py = mix(1160.0, 800.0, (y + 0.19) / 0.265);
        else if (y > -0.235) py = mix(1230.0, 1160.0, (y + 0.235) / 0.045);
        else if (y > -0.353) py = mix(1360.0, 1230.0, (y + 0.353) / 0.118);
        else if (y > -0.40) py = mix(1410.0, 1360.0, (y + 0.40) / 0.047);
        else if (y > -0.42) py = mix(1480.0, 1410.0, (y + 0.42) / 0.02);
        else py = mix(1595.0, 1480.0, (y + 0.5) / 0.08);
        float sx = y > 0.075 ? 1500.0 : (y > -0.19 ? 1545.0 : mix(1240.0, 1545.0, clamp((y + 0.235) / 0.045, 0.0, 1.0)));
        vec2 uvF = vec2((748.0 + vRest.x * sx) / 1493.0, 1.0 - py / 2000.0);
        float facing = smoothstep(0.25, 0.6, normalize(vRestN).z) * smoothstep(0.4, 0.9, vProj);
        if (facing > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uFront, uvF).rgb, facing);`);
  };
  mesh.material = material;
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;

  const bone = {}; mesh.skeleton.bones.forEach((b, i) => (bone[names[i]] = b));
  const rest = new Map(mesh.skeleton.bones.map((b) => [b, b.quaternion.clone()]));
  // seat him: hips on the cushion, facing the desk (-z in the room)
  const root = new THREE.Group(); root.add(obj);
  obj.scale.setScalar(scale); obj.rotation.y = Math.PI;
  obj.position.set(0, seatY + (0.184 - 0.015) * scale, -0.01);

  const _p = new THREE.Quaternion(), _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _r = new THREE.Vector3();
  const aim = (b, child, dirModel) => {
    _d.copy(dirModel).transformDirection(obj.matrixWorld);
    b.parent.getWorldQuaternion(_p); _d.applyQuaternion(_p.invert());
    _r.copy(child.position).normalize().applyQuaternion(rest.get(b));
    _q.setFromUnitVectors(_r, _d); b.quaternion.copy(_q).multiply(rest.get(b)); b.updateMatrixWorld(true);
  };
  const cur = { arm: POSES.type.arm.clone(), fore: POSES.type.fore.clone(), hand: POSES.type.hand.clone(),
    armL: mirror(POSES.type.arm), foreL: mirror(POSES.type.fore), handL: mirror(POSES.type.hand), lean: 0.1, head: [0, 0, 0] };
  const e = new THREE.Euler(), eq = new THREE.Quaternion();
  const damp = (k, dt) => 1 - Math.exp(-k * dt);

  return {
    root, mesh,
    // pose: name from POSES; extra: { typing, wave, headYaw, headPitch, t }
    update(pose, dt, extra = {}) {
      const P = POSES[pose] || POSES.type, a = damp(pose === "wave" ? 7 : 4, dt);
      const tgt = { arm: P.arm, fore: P.fore, hand: P.hand, armL: P.armL || mirror(P.arm), foreL: P.foreL || mirror(P.fore), handL: P.handL || mirror(P.hand) };
      for (const k of Object.keys(tgt)) cur[k].lerp(tgt[k], a).normalize();
      cur.lean += (P.lean - cur.lean) * a; for (let i = 0; i < 3; i++) cur.head[i] += (P.head[i] - cur.head[i]) * a;
      mesh.skeleton.bones.forEach((b) => b.quaternion.copy(rest.get(b)));
      root.updateMatrixWorld(true);
      const t = extra.t || 0;
      // spine lean + breathing
      e.set(cur.lean * 0.5 + Math.sin(t * 1.7) * 0.01, 0, 0); bone.Spine1.quaternion.multiply(eq.setFromEuler(e));
      e.set(cur.lean * 0.5, 0, 0); bone.Spine2.quaternion.multiply(eq.setFromEuler(e)); root.updateMatrixWorld(true);
      // legs: sitting
      for (const s of ["Left", "Right"]) {
        const sx = s === "Left" ? 1 : -1;
        aim(bone[s + "UpLeg"], bone[s + "Leg"], V(0.1 * sx, -0.18, 1));
        aim(bone[s + "Leg"], bone[s + "Foot"], V(0.02 * sx, -1, 0.12));
        aim(bone[s + "Foot"], bone[s + "ToeBase"], V(0.1 * sx, -0.25, 1));
      }
      // arms
      const tap = (o) => (extra.typing ? Math.max(0, Math.sin(t * 13 + o)) * 0.08 : 0);
      const wave = extra.wave ? Math.sin(t * 10) * 0.25 : 0;
      aim(bone.RightArm, bone.RightForeArm, cur.arm);
      aim(bone.RightForeArm, bone.RightHand, _r.copy(cur.fore).add({ x: wave, y: -tap(0), z: 0 }).normalize().clone());
      aim(bone.RightHand, bone.RightHandIndex1, cur.hand);
      aim(bone.LeftArm, bone.LeftForeArm, cur.armL);
      aim(bone.LeftForeArm, bone.LeftHand, _r.copy(cur.foreL).add({ x: 0, y: -tap(1.9), z: 0 }).normalize().clone());
      aim(bone.LeftHand, bone.LeftHandIndex1, cur.handL);
      // head
      e.set(cur.head[0] + (extra.headPitch || 0), (extra.headYaw || 0), cur.head[2]); bone.Head.quaternion.multiply(eq.setFromEuler(e));
      root.updateMatrixWorld(true);
    },
    headWorld(v) { return bone.Head.getWorldPosition(v); },
  };
}
