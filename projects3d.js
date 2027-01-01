import * as THREE from "three";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SCENE_THEMES = {
  bagsbymeer: {
    light: { bg: "radial-gradient(circle at 50% 42%, #faf3ea 0%, #eadbc9 62%, #dfd0be 100%)", fog: 0xeadbc9, floor: 0xd4be9f, accent: 0xc26d6a },
    dark:  { bg: "radial-gradient(circle at 50% 42%, #3a2d24 0%, #241b16 65%, #19130f 100%)", fog: 0x241b16, floor: 0x5c4333, accent: 0xe39693 }
  },
  birthday: {
    light: { bg: "radial-gradient(circle at 50% 40%, #fdf2f4 0%, #f2dce2 62%, #e8ccd4 100%)", fog: 0xf2dce2, floor: 0xdcb9c3, accent: 0xd96b86 },
    dark:  { bg: "radial-gradient(circle at 50% 40%, #3a232e 0%, #24161e 65%, #180e14 100%)", fog: 0x24161e, floor: 0x623b4e, accent: 0xf497ad }
  },
  portfolio: {
    light: { bg: "radial-gradient(circle at 50% 38%, #223047 0%, #121a28 65%, #0a0f18 100%)", fog: 0x121a28, floor: 0x283a55, accent: 0x68b5ff },
    dark:  { bg: "radial-gradient(circle at 50% 38%, #202e44 0%, #0f1622 65%, #080c13 100%)", fog: 0x0f1622, floor: 0x2a3c58, accent: 0x74beff }
  },
  "employee-system": {
    light: { bg: "radial-gradient(circle at 50% 40%, #e5eef8 0%, #cddceb 65%, #bed0e3 100%)", fog: 0xcddceb, floor: 0x9eb7cf, accent: 0x2c6eb5 },
    dark:  { bg: "radial-gradient(circle at 50% 40%, #1b2a3e 0%, #111b29 65%, #0a1019 100%)", fog: 0x111b29, floor: 0x2e4968, accent: 0x5ea5f5 }
  },
  "two-floods-one-nation": {
    light: { bg: "radial-gradient(circle at 50% 40%, #e2f0f2 0%, #c5dfe3 65%, #b1d1d7 100%)", fog: 0xc5dfe3, floor: 0x8fb8be, accent: 0xd14b4f },
    dark:  { bg: "radial-gradient(circle at 50% 40%, #162e36 0%, #0d1d24 65%, #081217 100%)", fog: 0x0d1d24, floor: 0x234c58, accent: 0xf06b6f }
  },
  "cash-sewa": {
    light: { bg: "radial-gradient(circle at 50% 40%, #e4f4ec 0%, #c8e7d9 65%, #b5dcca 100%)", fog: 0xc8e7d9, floor: 0x8fc4aa, accent: 0x188f64 },
    dark:  { bg: "radial-gradient(circle at 50% 40%, #153128 0%, #0c1f19 65%, #07130f 100%)", fog: 0x0c1f19, floor: 0x235847, accent: 0x3fd49e }
  }
};

function makeTexture(width, height, drawFn) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeShadowDisc(color = 0x000000, opacity = 0.2, radius = 1.6) {
  const tex = makeTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(0,0,0,0.45)");
    g.addColorStop(0.55, "rgba(0,0,0,0.16)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -1.12;
  return disc;
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function heartShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35 * scale);
  s.bezierCurveTo(0.05 * scale, -0.32 * scale, 0.42 * scale, -0.02 * scale, 0.42 * scale, 0.2 * scale);
  s.bezierCurveTo(0.42 * scale, 0.4 * scale, 0.16 * scale, 0.46 * scale, 0, 0.26 * scale);
  s.bezierCurveTo(-0.16 * scale, 0.46 * scale, -0.42 * scale, 0.4 * scale, -0.42 * scale, 0.2 * scale);
  s.bezierCurveTo(-0.42 * scale, -0.02 * scale, -0.05 * scale, -0.32 * scale, 0, -0.35 * scale);
  return s;
}

function setupLighting(scene, { keyColor = 0xffffff, keyInt = 2.6, fillColor = 0xfff0e0, rimColor = 0xaad4ff } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x3b3f4a, 1.4);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(keyColor, keyInt);
  key.position.set(3.5, 5.2, 4.8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(fillColor, 0.9);
  fill.position.set(-4.5, 1.8, 2.5);
  scene.add(fill);
  const rim = new THREE.PointLight(rimColor, 12, 16);
  rim.position.set(-2.2, 2.8, -3.5);
  scene.add(rim);
}

/* 1. BAGSBYMEER — Handcrafted Tote Bag (clean non-overlapping geometry) */
function buildBagsByMeerScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xfff8ef, keyInt: 2.8, fillColor: 0xf6d8d5, rimColor: 0xffd5a6 });

  const root = new THREE.Group();
  scene.add(root);

  const leatherMat = new THREE.MeshStandardMaterial({ color: 0xf2bfc0, roughness: 0.48, metalness: 0.06 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb97f60, roughness: 0.42, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b963, roughness: 0.24, metalness: 0.85 });
  const heartMat = new THREE.MeshStandardMaterial({ color: 0xc9414d, roughness: 0.34, metalness: 0.1 });

  // Main rounded tote body (front/back faces at z = ±0.36)
  const bagGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.78, 1.42, 0.22), {
    depth: 0.56,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08
  });
  bagGeo.center();
  const bag = new THREE.Mesh(bagGeo, leatherMat);
  bag.position.y = -0.14;
  root.add(bag);

  // Bottom leather reinforcement band (slightly wider & deeper to avoid z-fighting)
  const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.96, 0.28, 0.09), {
    depth: 0.72,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 4
  });
  baseGeo.center();
  const base = new THREE.Mesh(baseGeo, trimMat);
  base.position.y = -0.82;
  root.add(base);

  // Curved leather handles (front & back) + brass studs outside faces
  [-0.22, 0.22].forEach((z) => {
    const sign = z > 0 ? 1 : -1;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 0.54, z),
      new THREE.Vector3(-0.36, 1.12, z * 1.12),
      new THREE.Vector3(0, 1.28, z * 1.16),
      new THREE.Vector3(0.36, 1.12, z * 1.12),
      new THREE.Vector3(0.4, 0.54, z)
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.068, 16, false), trimMat);
    root.add(handle);

    [-0.4, 0.4].forEach((x) => {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), goldMat);
      stud.rotation.x = Math.PI / 2;
      stud.position.set(x, 0.44, sign * 0.39);
      root.add(stud);
    });
  });

  // Sculpted red heart logo cleanly mounted in front of bag face
  const hGeo = new THREE.ExtrudeGeometry(heartShape(0.84), {
    depth: 0.08,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 4
  });
  hGeo.center();
  const heartFront = new THREE.Mesh(hGeo, heartMat);
  heartFront.position.set(0, -0.06, 0.42);
  root.add(heartFront);

  // Gold mini tag charm hanging cleanly to the right
  const charmGroup = new THREE.Group();
  charmGroup.position.set(0.62, 0.54, 0.36);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 24), goldMat);
  charmGroup.add(ring);
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 0.04), goldMat);
  tag.position.set(0.02, -0.2, 0);
  tag.rotation.z = 0.16;
  charmGroup.add(tag);
  root.add(charmGroup);

  // Decorative floating stitched orbit ring well outside the bag
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.014, 12, 80),
    new THREE.MeshBasicMaterial({ color: 0xc28a6b, transparent: true, opacity: 0.42 })
  );
  orbitRing.rotation.x = Math.PI * 0.42;
  orbitRing.rotation.y = 0.25;
  root.add(orbitRing);

  const beads = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.058, 16, 16),
      i % 2 === 0 ? goldMat : heartMat
    );
    bead.userData = { angle: a, radius: 1.85, yOffset: (i % 2 === 0 ? 0.14 : -0.14) };
    orbitRing.add(bead);
    beads.push(bead);
  }

  scene.add(makeShadowDisc(0x7c5347, 0.3, 1.6));
  root.rotation.y = -0.3;
  root.rotation.x = 0.08;

  return {
    scene,
    root,
    camPos: [0, 0.4, 5.0],
    update(t) {
      charmGroup.rotation.z = Math.sin(t * 2.1) * 0.08;
      orbitRing.rotation.z = t * 0.22;
      beads.forEach((b) => {
        const a = b.userData.angle;
        b.position.set(Math.cos(a) * b.userData.radius, Math.sin(a) * b.userData.radius, b.userData.yOffset * Math.sin(t * 1.4 + a));
      });
    }
  };
}

/* 2. BIRTHDAY WEBSITE — Gift Box, Bow & Floating Balloons */
function buildBirthdayScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xfff6f8, keyInt: 2.8, fillColor: 0xffe4ec, rimColor: 0xffd19c });

  const root = new THREE.Group();
  scene.add(root);

  const boxMat = new THREE.MeshStandardMaterial({ color: 0xf7dfe4, roughness: 0.42, metalness: 0.06 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xe38ba1, roughness: 0.38, metalness: 0.08 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xe8b95c, roughness: 0.26, metalness: 0.78 });

  // Gift body
  const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.42, 1.15, 0.1), {
    depth: 1.42, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3
  });
  baseGeo.center();
  const giftBody = new THREE.Mesh(baseGeo, boxMat);
  giftBody.position.y = -0.35;
  root.add(giftBody);

  // Ribbon strips on body
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.26, 1.56), ribbonMat);
  rib1.position.y = -0.35;
  root.add(rib1);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.26, 0.24), ribbonMat);
  rib2.position.y = -0.35;
  root.add(rib2);

  // Slightly lifted playful lid
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.46, 0);
  const lidGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.58, 0.32, 0.08), {
    depth: 1.58, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3
  });
  lidGeo.center();
  lidGroup.add(new THREE.Mesh(lidGeo, lidMat));
  lidGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.41, 1.7), ribbonMat));
  lidGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.41, 0.26), ribbonMat));

  // Sculpted 4-loop satin bow
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 14, 32), ribbonMat);
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * 0.25, 0.32, Math.sin(angle) * 0.25);
    loop.rotation.y = -angle;
    loop.rotation.z = 0.6;
    loop.scale.set(1.15, 0.72, 0.85);
    lidGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), ribbonMat);
  knot.position.y = 0.26;
  lidGroup.add(knot);
  root.add(lidGroup);

  // 3 floating pastel balloons
  const balloonDefs = [
    { pos: [-1.18, 0.75, -0.25], color: 0xf08ea8, s: 0.36, phase: 0 },
    { pos: [1.22, 0.62, -0.15], color: 0xf7c97e, s: 0.31, phase: 2.1 },
    { pos: [0.92, 1.15, -0.58], color: 0xc2a2f0, s: 0.27, phase: 4.0 }
  ];
  const balloons = balloonDefs.map((d) => {
    const g = new THREE.Group();
    g.position.set(...d.pos);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(d.s, 28, 28),
      new THREE.MeshPhysicalMaterial({ color: d.color, roughness: 0.18, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.1 })
    );
    bulb.scale.set(0.92, 1.12, 0.92);
    g.add(bulb);
    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.95, 8),
      new THREE.MeshBasicMaterial({ color: 0x9d7a84, transparent: true, opacity: 0.65 })
    );
    string.position.y = -d.s - 0.45;
    g.add(string);
    g.userData = { baseY: d.pos[1], phase: d.phase };
    root.add(g);
    return g;
  });

  // Confetti sparkles orbiting
  const confettiGroup = new THREE.Group();
  const cColors = [0xf06292, 0xf6c65b, 0x9f85f2, 0x6dc7c1, 0xffffff];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 1.45 + (i % 3) * 0.22;
    const piece = new THREE.Mesh(
      i % 2 === 0 ? new THREE.BoxGeometry(0.11, 0.04, 0.11) : new THREE.OctahedronGeometry(0.065),
      new THREE.MeshStandardMaterial({ color: cColors[i % cColors.length], roughness: 0.3, metalness: 0.45 })
    );
    piece.position.set(Math.cos(a) * r, (Math.sin(i * 2.1) * 0.72) + 0.18, Math.sin(a) * r);
    piece.rotation.set(i, i * 0.7, i * 0.3);
    confettiGroup.add(piece);
  }
  root.add(confettiGroup);

  scene.add(makeShadowDisc(0x8a5163, 0.28, 1.55));
  root.rotation.y = 0.42;
  root.rotation.x = 0.12;

  return {
    scene,
    root,
    camPos: [0, 0.55, 5.1],
    update(t) {
      lidGroup.position.y = 0.44 + Math.sin(t * 2.0) * 0.07;
      lidGroup.rotation.z = Math.sin(t * 1.4) * 0.035;
      balloons.forEach((b) => {
        b.position.y = b.userData.baseY + Math.sin(t * 1.5 + b.userData.phase) * 0.11;
      });
      confettiGroup.rotation.y = t * 0.3;
    }
  };
}

/* 3. PERSONAL PORTFOLIO — Dark Glass "BS." Monogram & Orbital Rings */
function buildPortfolioScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xe6f2ff, keyInt: 2.9, fillColor: 0x7cb8ff, rimColor: 0xc299ff });

  const root = new THREE.Group();
  scene.add(root);

  // Monogram canvas face
  const faceTex = makeTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#101b2e");
    g.addColorStop(1, "#1f2e47");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = "rgba(130, 175, 235, 0.12)";
    ctx.lineWidth = 2;
    for (let i = 64; i < w; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }

    // Window dots
    ["#ff6b6b", "#ffd166", "#5ed69c"].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(54 + i * 26, 54, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    // BS. wordmark
    ctx.fillStyle = "#f2f6fc";
    ctx.font = "800 182px Manrope, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BS", w / 2 - 16, h / 2 + 12);

    ctx.fillStyle = "#68b5ff";
    ctx.beginPath();
    ctx.arc(w / 2 + 116, h / 2 + 54, 20, 0, Math.PI * 2);
    ctx.fill();

    // Subtitle
    ctx.fillStyle = "#8da5c4";
    ctx.font = "700 22px monospace";
    ctx.fillText("bivekstha.com.np", w / 2, h - 72);
  });

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x162235,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08
  });
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x5d89b8, metalness: 0.88, roughness: 0.22 });

  const frameGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.52, 1.52, 0.28), {
    depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5
  });
  frameGeo.center();
  const core = new THREE.Mesh(frameGeo, bodyMat);
  root.add(core);

  // Glowing rim bezel
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.016, 10, 4),
    new THREE.MeshBasicMaterial({ color: 0x6cb8ff, transparent: true, opacity: 0.4 })
  );
  bezel.rotation.z = Math.PI / 4;
  bezel.position.z = 0.02;
  // Screen faces (front & back so 360° drag always looks crisp!)
  const faceGeo = new THREE.PlaneGeometry(1.36, 1.36);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex });
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.186;
  root.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.z = -0.186;
  backFace.rotation.y = Math.PI;
  root.add(backFace);

  // Orbital rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.026, 14, 96),
    new THREE.MeshStandardMaterial({ color: 0x68b5ff, metalness: 0.65, roughness: 0.2, emissive: 0x1b4d89, emissiveIntensity: 0.55 })
  );
  ring1.rotation.x = Math.PI * 0.36;
  ring1.rotation.y = 0.32;
  root.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.74, 0.018, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0xc299ff, metalness: 0.72, roughness: 0.24, emissive: 0x452b73, emissiveIntensity: 0.5 })
  );
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.y = -0.45;
  root.add(ring2);

  // Orbiting glowing nodes
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), new THREE.MeshStandardMaterial({ color: 0x74d1ff, emissive: 0x3b9eff, emissiveIntensity: 0.75, roughness: 0.2 }));
  n1.position.set(1.52, 0, 0);
  ring1.add(n1);

  const n2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), edgeMat);
  n2.position.set(-1.74, 0, 0);
  ring2.add(n2);

  const n3 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshStandardMaterial({ color: 0xd0aaff, emissive: 0x8854d0, emissiveIntensity: 0.6, roughness: 0.25 }));
  n3.position.set(0, 1.74, 0);
  ring2.add(n3);

  scene.add(makeShadowDisc(0x3a76c9, 0.36, 1.6));
  root.rotation.y = -0.25;
  root.rotation.x = 0.08;

  return {
    scene,
    root,
    camPos: [0, 0.22, 4.95],
    update(t) {
      ring1.rotation.z = t * 0.55;
      ring2.rotation.z = -t * 0.4;
      n2.rotation.x = t * 1.4;
      n3.rotation.y = t * 1.6;
    }
  };
}

/* 4. EMPLOYEE SYSTEM — Database Cylinders & Floating ID Card */
function buildEmployeeScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xffffff, keyInt: 2.7, fillColor: 0xd8ebff, rimColor: 0x62b0ff });

  const root = new THREE.Group();
  scene.add(root);

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x2a405a, metalness: 0.72, roughness: 0.28 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0x5c84b2, metalness: 0.65, roughness: 0.26 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x5ce2b8 });
  const ledBlue = new THREE.MeshBasicMaterial({ color: 0x6eb5ff });

  // Stacked database cylinder rack
  const dbGroup = new THREE.Group();
  dbGroup.position.set(-0.56, -0.1, -0.18);
  [-0.58, 0, 0.58].forEach((y, idx) => {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.42, 40), metalMat);
    disc.position.y = y;
    dbGroup.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.024, 12, 48), topMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.14;
    dbGroup.add(ring);

    // Status LEDs
    for (let k = 0; k < 3; k++) {
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        (k + idx) % 2 === 0 ? ledMat : ledBlue
      );
      const a = -0.35 + k * 0.35;
      led.position.set(Math.sin(a) * 0.69, y, Math.cos(a) * 0.69);
      dbGroup.add(led);
    }
  });
  root.add(dbGroup);

  // Floating Employee ID Badge card
  const idTex = makeTexture(512, 340, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#e7f0fa");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Header stripe
    ctx.fillStyle = "#1e4b85";
    ctx.fillRect(0, 0, w, 66);
    ctx.fillStyle = "#dcebff";
    ctx.font = "700 22px Manrope, sans-serif";
    ctx.fillText("EMP RECORD · C++", 28, 42);

    // Avatar circle
    ctx.fillStyle = "#c9def5";
    ctx.beginPath();
    ctx.arc(100, 178, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b5c9e";
    ctx.beginPath(); ctx.arc(100, 162, 19, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(100, 214, 34, Math.PI, 0); ctx.fill();

    // Text rows
    ctx.fillStyle = "#183254";
    ctx.font = "800 30px Manrope, sans-serif";
    ctx.fillText("ID #042", 184, 152);
    ctx.fillStyle = "#527091";
    ctx.font = "600 18px monospace";
    ctx.fillText("SALARY / TAX", 184, 188);
    ctx.fillStyle = "#188f64";
    ctx.fillRect(184, 212, 240, 16);
    ctx.fillStyle = "#b9cee6";
    ctx.fillRect(184, 244, 180, 14);
    ctx.fillRect(184, 272, 140, 14);
  });

  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(0.62, 0.24, 0.42);
  const badgeGeo = new THREE.ExtrudeGeometry(roundedRectShape(1.38, 0.92, 0.1), {
    depth: 0.055, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3
  });
  badgeGeo.center();
  badgeGroup.add(new THREE.Mesh(badgeGeo, new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.35, metalness: 0.15 })));
  const cardFront = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.84), new THREE.MeshBasicMaterial({ map: idTex }));
  cardFront.position.z = 0.05;
  badgeGroup.add(cardFront);
  const cardBack = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.84), new THREE.MeshBasicMaterial({ map: idTex }));
  cardBack.position.z = -0.05;
  cardBack.rotation.y = Math.PI;
  badgeGroup.add(cardBack);
  badgeGroup.rotation.y = -0.26;
  badgeGroup.rotation.z = 0.06;
  root.add(badgeGroup);

  // Orbiting file cubes
  const cubes = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.14),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x4e9af1 : 0x56d1b0, roughness: 0.28, metalness: 0.45 })
    );
    c.userData = { angle: (i / 4) * Math.PI * 2 };
    root.add(c);
    cubes.push(c);
  }

  scene.add(makeShadowDisc(0x284e79, 0.32, 1.65));
  root.rotation.y = 0.22;
  root.rotation.x = 0.14;

  return {
    scene,
    root,
    camPos: [0, 0.45, 5.0],
    update(t) {
      badgeGroup.position.y = 0.24 + Math.sin(t * 1.8) * 0.09;
      badgeGroup.rotation.z = 0.05 + Math.sin(t * 1.2) * 0.04;
      cubes.forEach((c, i) => {
        const a = c.userData.angle + t * 0.6;
        c.position.set(Math.cos(a) * 1.55, Math.sin(t * 1.5 + i) * 0.35 + 0.1, Math.sin(a) * 1.15);
        c.rotation.x = t * 1.1;
        c.rotation.y = t * 0.9;
      });
    }
  };
}

/* 5. TWO FLOODS, ONE NATION — Himalayan Peaks & Animated River */
function buildFloodsScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xfff8f0, keyInt: 2.7, fillColor: 0xbce6ef, rimColor: 0xf47a7f });

  const root = new THREE.Group();
  scene.add(root);

  // Terrain plinth
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.66, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: 0x26414b, roughness: 0.72, metalness: 0.12 })
  );
  plinth.position.y = -0.78;
  root.add(plinth);

  // 3 Himalayan mountain peaks with snow caps
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x45636e, roughness: 0.85, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 0.42, flatShading: true });
  const peaks = [
    { x: -0.52, z: -0.32, h: 1.55, r: 0.78 },
    { x: 0.42, z: -0.45, h: 1.85, r: 0.86 },
    { x: 0.76, z: 0.22, h: 1.12, r: 0.6 }
  ];
  peaks.forEach((p) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 6), rockMat);
    m.position.set(p.x, -0.66 + p.h / 2, p.z);
    m.rotation.y = p.x;
    root.add(m);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(p.r * 0.36, p.h * 0.36, 6), snowMat);
    cap.position.set(p.x, -0.66 + p.h * 0.825, p.z);
    cap.rotation.y = p.x;
    root.add(cap);
  });

  // Animated water/flood plane through the valley
  const waterGeo = new THREE.PlaneGeometry(2.45, 2.45, 18, 18);
  waterGeo.rotateX(-Math.PI / 2);
  const posAttr = waterGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x2f98ad,
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.9
    })
  );
  water.position.y = -0.56;
  // Circular clip silhouette via scale to sit neatly over the plinth
  water.scale.set(0.84, 1, 0.84);
  root.add(water);

  // Awareness crimson beacon diamond & pulsing ring
  const beacon = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14),
    new THREE.MeshStandardMaterial({ color: 0xe6484d, emissive: 0xb82429, emissiveIntensity: 0.55, roughness: 0.25 })
  );
  beacon.position.set(0.42, 1.38, -0.45);
  root.add(beacon);

  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.02, 10, 48),
    new THREE.MeshBasicMaterial({ color: 0xf06568, transparent: true, opacity: 0.72 })
  );
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.set(0.42, 1.38, -0.45);
  root.add(pulseRing);

  scene.add(makeShadowDisc(0x14333d, 0.34, 1.75));
  root.rotation.y = -0.35;
  root.rotation.x = 0.22;

  return {
    scene,
    root,
    camPos: [0, 0.72, 5.1],
    update(t) {
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        posAttr.setY(i, baseY[i] + Math.sin(x * 2.8 + t * 2.4) * 0.04 + Math.cos(z * 2.6 + t * 2.0) * 0.03);
      }
      posAttr.needsUpdate = true;
      waterGeo.computeVertexNormals();

      beacon.rotation.y = t * 1.4;
      beacon.position.y = 1.38 + Math.sin(t * 2.2) * 0.06;
      const s = 0.65 + ((t * 0.55) % 1) * 0.95;
      pulseRing.scale.set(s, s, 1);
      pulseRing.material.opacity = Math.max(0, 0.78 - ((t * 0.55) % 1) * 0.78);
    }
  };
}

/* 6. CASH SEWA — Wallet Card, Gold Coins & Savings Chart */
function buildCashSewaScene() {
  const scene = new THREE.Scene();
  setupLighting(scene, { keyColor: 0xfffdf2, keyInt: 2.8, fillColor: 0xd0f5e6, rimColor: 0xffd66b });

  const root = new THREE.Group();
  scene.add(root);

  // Money card texture
  const cardTex = makeTexture(512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#0d4a36");
    g.addColorStop(1, "#187f5b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle arc pattern
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(w - 50, h - 20, 170, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(w - 50, h - 20, 120, 0, Math.PI * 2); ctx.stroke();

    // Gold chip
    ctx.fillStyle = "#e8c063";
    ctx.fillRect(42, 118, 68, 50);
    ctx.strokeStyle = "#9c7826";
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 118, 68, 50);

    ctx.fillStyle = "#f3fff9";
    ctx.font = "800 32px Manrope, sans-serif";
    ctx.fillText("CASH SEWA", 42, 74);

    ctx.fillStyle = "#a8f0d3";
    ctx.font = "700 20px monospace";
    ctx.fillText("BUDGET · SAVE · NPR", 42, h - 48);
  });

  const cardGroup = new THREE.Group();
  cardGroup.position.set(-0.22, 0.25, -0.35);
  const cGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.05, 1.28, 0.14), {
    depth: 0.06, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3
  });
  cGeo.center();
  cardGroup.add(new THREE.Mesh(cGeo, new THREE.MeshStandardMaterial({ color: 0x0f5c42, roughness: 0.32, metalness: 0.25 })));
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.18), new THREE.MeshBasicMaterial({ map: cardTex }));
  cf.position.z = 0.058;
  cardGroup.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.18), new THREE.MeshBasicMaterial({ map: cardTex }));
  cb.position.z = -0.058;
  cb.rotation.y = Math.PI;
  cardGroup.add(cb);
  cardGroup.rotation.y = 0.25;
  cardGroup.rotation.z = 0.08;
  root.add(cardGroup);

  // Coin face texture
  const coinFace = makeTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#f2c45a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#b5821f";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 102, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#8a5e0c";
    ctx.font = "800 104px Manrope, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₹", w / 2, h / 2 + 8);
  });

  const goldSide = new THREE.MeshStandardMaterial({ color: 0xe6b244, metalness: 0.85, roughness: 0.24 });
  const goldTop = new THREE.MeshStandardMaterial({ map: coinFace, metalness: 0.72, roughness: 0.28 });

  // Coin stack
  for (let i = 0; i < 4; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 36), [goldSide, goldTop, goldTop]);
    coin.position.set(-0.78 + (i % 2) * 0.03, -0.78 + i * 0.13, 0.56);
    root.add(coin);
  }

  // Spinning hero coin floating on top
  const spinCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 36), [goldSide, goldTop, goldTop]);
  spinCoin.rotation.x = Math.PI / 2;
  spinCoin.position.set(-0.78, 0.38, 0.58);
  root.add(spinCoin);

  // Ascending 3D bar chart columns
  const barColors = [0x6fd9b2, 0x45c496, 0x26a979, 0x17875d];
  const barHeights = [0.48, 0.78, 1.05, 1.38];
  const bars = barHeights.map((h, i) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, h, 0.28),
      new THREE.MeshStandardMaterial({ color: barColors[i], roughness: 0.32, metalness: 0.18 })
    );
    b.position.set(0.18 + i * 0.36, -0.85 + h / 2, 0.42);
    b.userData = { baseH: h, idx: i };
    root.add(b);
    return b;
  });

  scene.add(makeShadowDisc(0x164a38, 0.32, 1.65));
  root.rotation.y = -0.26;
  root.rotation.x = 0.12;

  return {
    scene,
    root,
    camPos: [0, 0.4, 5.05],
    update(t) {
      spinCoin.rotation.z = t * 1.8;
      spinCoin.position.y = 0.42 + Math.sin(t * 2.2) * 0.08;
      bars.forEach((b) => {
        const s = 0.92 + Math.sin(t * 2.1 + b.userData.idx * 0.8) * 0.1;
        b.scale.y = s;
        b.position.y = -0.85 + (b.userData.baseH * s) / 2;
      });
    }
  };
}

const BUILDERS = {
  bagsbymeer: buildBagsByMeerScene,
  birthday: buildBirthdayScene,
  portfolio: buildPortfolioScene,
  "employee-system": buildEmployeeScene,
  "two-floods-one-nation": buildFloodsScene,
  "cash-sewa": buildCashSewaScene
};

let sharedRenderer = null;
const activeStages = new Set();

function getRenderer() {
  if (sharedRenderer) return sharedRenderer;
  sharedRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  sharedRenderer.outputColorSpace = THREE.SRGBColorSpace;
  sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  sharedRenderer.toneMappingExposure = 1.18;
  return sharedRenderer;
}

function applyStageTheme(stageEl, key) {
  const dark = document.body.classList.contains("dark-theme");
  const theme = SCENE_THEMES[key] || SCENE_THEMES.portfolio;
  stageEl.style.background = (dark ? theme.dark : theme.light).bg;
}

function mountStage(stageEl) {
  if (!stageEl || stageEl.dataset.mounted === "true") return null;
  const key = stageEl.dataset.scene;
  const builder = BUILDERS[key];
  if (!builder) return null;

  try {
    getRenderer();
  } catch {
    stageEl.classList.add("is-fallback");
    return null;
  }

  stageEl.dataset.mounted = "true";
  applyStageTheme(stageEl, key);

  const canvas = document.createElement("canvas");
  canvas.className = "project-3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  stageEl.appendChild(canvas);

  const built = builder();
  const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.1, 40);
  camera.position.set(...(built.camPos || [0, 0.4, 5]));
  camera.lookAt(0, 0.05, 0);

  const entry = {
    el: stageEl,
    key,
    canvas,
    ctx: canvas.getContext("2d"),
    scene: built.scene,
    root: built.root,
    update: built.update,
    camera,
    baseRotY: built.root.rotation.y,
    baseRotX: built.root.rotation.x,
    hoverX: 0,
    hoverY: 0,
    dragRotY: 0,
    dragRotX: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    visible: true
  };

  // Visibility tracking for performance
  const io = new IntersectionObserver((entries) => {
    entry.visible = entries[0]?.isIntersecting ?? true;
  }, { rootMargin: "120px" });
  io.observe(stageEl);
  entry.io = io;

  // Interactive hover + click-drag orbit
  const onPointerDown = (e) => {
    entry.dragging = true;
    entry.lastX = e.clientX;
    entry.lastY = e.clientY;
    stageEl.classList.add("is-dragging");
    stageEl.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const r = stageEl.getBoundingClientRect();
    if (entry.dragging) {
      entry.dragRotY += (e.clientX - entry.lastX) * 0.014;
      entry.dragRotX = THREE.MathUtils.clamp(entry.dragRotX + (e.clientY - entry.lastY) * 0.01, -0.55, 0.55);
      entry.lastX = e.clientX;
      entry.lastY = e.clientY;
    } else if (r.width > 0 && r.height > 0) {
      entry.hoverX = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
      entry.hoverY = ((e.clientY - r.top) / r.height - 0.5) * 0.28;
    }
  };
  const onPointerUp = (e) => {
    entry.dragging = false;
    stageEl.classList.remove("is-dragging");
    stageEl.releasePointerCapture?.(e.pointerId);
  };
  const onPointerLeave = () => {
    if (!entry.dragging) {
      entry.hoverX = 0;
      entry.hoverY = 0;
    }
  };

  stageEl.addEventListener("pointerdown", onPointerDown);
  stageEl.addEventListener("pointermove", onPointerMove);
  stageEl.addEventListener("pointerup", onPointerUp);
  stageEl.addEventListener("pointercancel", onPointerUp);
  stageEl.addEventListener("pointerleave", onPointerLeave);

  entry.cleanup = () => {
    io.disconnect();
    stageEl.removeEventListener("pointerdown", onPointerDown);
    stageEl.removeEventListener("pointermove", onPointerMove);
    stageEl.removeEventListener("pointerup", onPointerUp);
    stageEl.removeEventListener("pointercancel", onPointerUp);
    stageEl.removeEventListener("pointerleave", onPointerLeave);
    canvas.remove();
    delete stageEl.dataset.mounted;
  };

  activeStages.add(entry);
  return entry;
}

function unmountStage(stageEl) {
  for (const entry of activeStages) {
    if (entry.el === stageEl) {
      entry.cleanup();
      activeStages.delete(entry);
      return;
    }
  }
}

window.mountProject3D = mountStage;
window.unmountProject3D = unmountStage;

// Initialize all stages currently in DOM
document.querySelectorAll(".project-3d-stage[data-scene]").forEach(mountStage);

// Watch theme changes to update studio gradients
const themeObserver = new MutationObserver(() => {
  activeStages.forEach((s) => applyStageTheme(s.el, s.key));
});
themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });

// Shared animation loop (1 WebGL context -> blits to each visible card's 2D canvas)
const clock = new THREE.Clock();
let lastW = 0;
let lastH = 0;

function tick() {
  requestAnimationFrame(tick);
  if (document.hidden || !sharedRenderer) return;
  const t = clock.getElapsedTime();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  activeStages.forEach((s) => {
    if (!s.visible || !s.el.isConnected) return;
    const rect = s.el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (s.canvas.width !== w || s.canvas.height !== h) {
      s.canvas.width = w;
      s.canvas.height = h;
    }
    if (lastW !== w || lastH !== h) {
      sharedRenderer.setSize(w, h, false);
      lastW = w;
      lastH = h;
    }

    const aspect = rect.width / rect.height;
    if (Math.abs(s.camera.aspect - aspect) > 0.01) {
      s.camera.aspect = aspect;
      s.camera.updateProjectionMatrix();
    }

    // Gentle idle spin + pointer tilt + drag orbit
    const idleY = reduceMotion ? 0 : Math.sin(t * 0.55 + s.baseRotY * 2) * 0.24;
    const floatY = reduceMotion ? 0 : Math.sin(t * 1.15 + s.baseRotX * 5) * 0.05;
    const targetY = s.baseRotY + s.dragRotY + s.hoverX + idleY;
    const targetX = s.baseRotX + s.dragRotX + s.hoverY;
    s.root.rotation.y += (targetY - s.root.rotation.y) * 0.09;
    s.root.rotation.x += (targetX - s.root.rotation.x) * 0.09;
    s.root.position.y = floatY;

    if (!reduceMotion) s.update?.(t);

    sharedRenderer.render(s.scene, s.camera);
    s.ctx.clearRect(0, 0, w, h);
    s.ctx.drawImage(sharedRenderer.domElement, 0, 0, w, h);
  });
}
tick();
