/* =============================================================================
   ANATOMA 3D PRO — 60 FPS THREE.JS WEBGL ENGINE
   - On-Demand Single-RAF Renderer (0% Idle CPU/GPU)
   - Shared MeshPhongMaterial Pool (~18 materials for 1,381+ meshes)
   - Ease-Out-Quart Cinematic Camera Flight + Luxury 3D Studio Pedestal
   - Fast AABB Pre-Filtered Raycaster + 3D Clipping + Animated OSPE Pin
   ============================================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  classifyTissueType,
  detectZAnatomyMeta,
  isWrapperToSkip
} from './data.js?v=5';

export const isMobileDevice =
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 900;

const isLowPowerDevice =
  isMobileDevice &&
  ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4));

// ---------------------------------------------------------------------------
// PROCEDURAL TEXTURES (Striated Muscle Fibers, Bone Grain, Pedestal Glow)
// ---------------------------------------------------------------------------
function createStriatedFiberTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e6e6e6';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 2) {
    const wave = Math.sin(x * 0.45) * 20;
    const v = Math.max(150, Math.min(252, Math.round(218 + wave + (x % 4 === 0 ? 14 : -18))));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1.6, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e8e1d1';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,252,244,0.2)' : 'rgba(155,140,118,0.11)';
    ctx.fillRect(x, y, 2, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPedestalGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(220, 38, 38, 0.34)');
  g.addColorStop(0.42, 'rgba(185, 28, 28, 0.14)');
  g.addColorStop(0.78, 'rgba(255, 255, 255, 0.04)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hashBaseName(name) {
  const clean = String(name || '')
    .toLowerCase()
    .replace(/[._\-\s](r|l|right|left)(\.\d+)?$/i, '')
    .replace(/\.\d+$/g, '');
  let h = 0;
  for (let i = 0; i < clean.length; i++) h = ((h << 5) - h + clean.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function ensureUVs(geo) {
  if (!geo || geo.attributes.uv) return;
  const pos = geo.attributes.position;
  if (!pos) return;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const sx = Math.max(bb.max.x - bb.min.x, 0.001);
  const sy = Math.max(bb.max.y - bb.min.y, 0.001);
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = ((pos.getX(i) - bb.min.x) / sx) * 2.5;
    uvs[i * 2 + 1] = ((pos.getY(i) - bb.min.y) / sy) * 2.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

// ---------------------------------------------------------------------------
// ANATOMA ENGINE FACTORY
// ---------------------------------------------------------------------------
export function createAnatomyEngine(viewportEl, callbacks = {}) {
  const scene = new THREE.Scene();
  scene.background = null; // Transparent so animated AMOLED-crimson backdrop renders behind 3D stage at 0% WebGL cost

  const camera = new THREE.PerspectiveCamera(
    39,
    viewportEl.clientWidth / Math.max(viewportEl.clientHeight, 1),
    0.03,
    60
  );
  camera.position.set(0, 1.08, 2.8);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isLowPowerDevice,
    powerPreference: 'high-performance',
    precision: isMobileDevice ? 'mediump' : 'highp',
    alpha: true,
    stencil: false
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.0 : 1.5));
  renderer.setSize(viewportEl.clientWidth, viewportEl.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewportEl.appendChild(renderer.domElement);

  // OrbitControls with smooth inertia
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.068;
  controls.rotateSpeed = 0.78;
  controls.zoomSpeed = 0.95;
  controls.panSpeed = 0.75;
  controls.minDistance = 0.32;
  controls.maxDistance = 8.5;
  controls.target.set(0, 0.92, 0);
  controls.update();

  // Balanced 3-Light Sculptural Studio Rig
  const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x2a1f20, 0.96);
  hemiLight.position.set(0, 4, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff6ec, 1.88);
  keyLight.position.set(2.2, 3.0, 3.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdbe8ff, 1.18);
  rimLight.position.set(-2.4, 2.0, -2.8);
  scene.add(rimLight);

  // Luxury Architectural 3D Studio Pedestal (Pure White + Crimson Red)
  const pedestalGroup = new THREE.Group();
  const glowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.76, 48),
    new THREE.MeshBasicMaterial({
      map: createPedestalGlowTexture(),
      transparent: true,
      depthWrite: false
    })
  );
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.y = 0.001;
  pedestalGroup.add(glowDisc);

  const outerWhiteRing = new THREE.Mesh(
    new THREE.RingGeometry(0.49, 0.498, 84),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide
    })
  );
  outerWhiteRing.rotation.x = -Math.PI / 2;
  outerWhiteRing.position.y = 0.0026;
  pedestalGroup.add(outerWhiteRing);

  const innerCrimsonRing = new THREE.Mesh(
    new THREE.RingGeometry(0.37, 0.378, 72),
    new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    })
  );
  innerCrimsonRing.rotation.x = -Math.PI / 2;
  innerCrimsonRing.position.y = 0.0022;
  pedestalGroup.add(innerCrimsonRing);

  // 12 Precision White Compass Ticks on Pedestal
  const floorTickPositions = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const rIn = isMajor ? 0.44 : 0.47;
    const rOut = isMajor ? 0.56 : 0.52;
    floorTickPositions.push(
      Math.sin(a) * rIn, 0.003, Math.cos(a) * rIn,
      Math.sin(a) * rOut, 0.003, Math.cos(a) * rOut
    );
  }
  const floorTicksGeo = new THREE.BufferGeometry();
  floorTicksGeo.setAttribute('position', new THREE.Float32BufferAttribute(floorTickPositions, 3));
  const floorTicksMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42 });
  pedestalGroup.add(new THREE.LineSegments(floorTicksGeo, floorTicksMat));
  scene.add(pedestalGroup);

  // =========================================================================
  // 3D WHITE ARCHITECTURAL LINES & ORBITAL HALOS SURROUNDING THE HUMAN BODY
  // (Merged into 3 ultra-lightweight Line objects = ~3 draw calls, 0 GPU lag)
  // =========================================================================
  const studioLinesGroup = new THREE.Group();
  studioLinesGroup.name = 'StudioWhiteLines3D';

  const whiteOrbitMatPrimary = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.34
  });
  const whiteOrbitMatSoft = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.17
  });
  const crimsonOrbitMat = new THREE.LineBasicMaterial({
    color: 0xdc2626,
    transparent: true,
    opacity: 0.52
  });

  function make3DCircleSegments(radius, segments, gapEvery = 0) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      if (gapEvery > 0 && (i % gapEvery === 0)) continue;
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      pts.push(
        Math.cos(a0) * radius, 0, Math.sin(a0) * radius,
        Math.cos(a1) * radius, 0, Math.sin(a1) * radius
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }

  // 1) Diagonal Full-Body Crisp White Orbital Ring
  const diagWhiteRing1 = new THREE.LineSegments(make3DCircleSegments(0.96, 96, 12), whiteOrbitMatPrimary);
  diagWhiteRing1.position.set(0, 0.92, 0);
  diagWhiteRing1.rotation.set(0.46, 0.22, 0.62);
  studioLinesGroup.add(diagWhiteRing1);

  // 2) Counter-Tilted Outer Fine White Orbit Ring
  const diagWhiteRing2 = new THREE.LineSegments(make3DCircleSegments(1.06, 96, 0), whiteOrbitMatSoft);
  diagWhiteRing2.position.set(0, 0.92, 0);
  diagWhiteRing2.rotation.set(-0.52, -0.18, -0.58);
  studioLinesGroup.add(diagWhiteRing2);

  // 3) Tilted Crimson Signature Orbit Ring intersecting the White Lines
  const diagCrimsonRing = new THREE.LineSegments(make3DCircleSegments(0.88, 96, 16), crimsonOrbitMat);
  diagCrimsonRing.position.set(0, 0.92, 0);
  diagCrimsonRing.rotation.set(0.72, 0.12, -0.42);
  studioLinesGroup.add(diagCrimsonRing);

  // 4) Horizontal Anatomical Reference White Halos (Thoracic, Pelvic, Knee planes)
  const haloSpecs = [
    { y: 1.34, r: 0.56, gap: 8 },
    { y: 0.90, r: 0.52, gap: 10 },
    { y: 0.48, r: 0.46, gap: 8 }
  ];
  for (const h of haloSpecs) {
    const halo = new THREE.LineSegments(make3DCircleSegments(h.r, 72, h.gap), whiteOrbitMatSoft);
    halo.position.set(0, h.y, 0);
    studioLinesGroup.add(halo);
  }

  // 5) Twin 3D Vertical White Anatomical Calibration Rulers (Left & Right) + Ticks
  const rulerPts = [];
  const rulerRedPts = [];
  for (const side of [-1, 1]) {
    const rx = side * 0.68;
    // Main vertical hairline
    rulerPts.push(rx, 0.06, 0, rx, 1.78, 0);
    // Subtle corner brackets top & bottom
    rulerPts.push(rx, 1.78, 0, rx - side * 0.07, 1.78, 0);
    rulerPts.push(rx, 0.06, 0, rx - side * 0.07, 0.06, 0);
    // Depth crosshairs
    rulerPts.push(rx, 0.92, -0.05, rx, 0.92, 0.05);

    for (let y = 0.10; y <= 1.75; y += 0.08) {
      const idx = Math.round(y * 100);
      const isMajor = (idx % 32 === 0) || Math.abs(y - 0.90) < 0.03 || Math.abs(y - 1.34) < 0.03;
      const tickLen = isMajor ? 0.048 : 0.022;
      if (isMajor) {
        rulerRedPts.push(rx, y, 0, rx - side * tickLen, y, 0);
      } else {
        rulerPts.push(rx, y, 0, rx - side * tickLen, y, 0);
      }
    }
  }
  const rulerWhiteGeo = new THREE.BufferGeometry();
  rulerWhiteGeo.setAttribute('position', new THREE.Float32BufferAttribute(rulerPts, 3));
  studioLinesGroup.add(new THREE.LineSegments(rulerWhiteGeo, whiteOrbitMatPrimary));

  const rulerRedGeo = new THREE.BufferGeometry();
  rulerRedGeo.setAttribute('position', new THREE.Float32BufferAttribute(rulerRedPts, 3));
  studioLinesGroup.add(new THREE.LineSegments(rulerRedGeo, crimsonOrbitMat));

  scene.add(studioLinesGroup);

  // Imported Model Container
  const modelRoot = new THREE.Group();
  modelRoot.name = 'AnatomyModelRoot';
  scene.add(modelRoot);

  // -------------------------------------------------------------------------
  // SHARED MATERIAL POOL (~18 MATERIALS TOTAL)
  // -------------------------------------------------------------------------
  const atlasMuscleTex = createStriatedFiberTex();
  const boneTex = createBoneTexture();

  const MUSCLE_ATLAS_PALETTE   = [0xc9524e, 0xbd4643, 0xd45e5a, 0xb53f3d, 0xcc5753, 0xc14b48];
  const MUSCLE_CADAVER_PALETTE = [0x7a685b, 0x6f5e52, 0x847264, 0x67574c, 0x766559, 0x706055];
  const BONE_ATLAS_PALETTE     = [0xe8e0cf, 0xe3dac7, 0xede6d8, 0xdfd5c2];
  const BONE_CADAVER_PALETTE   = [0xbab09b, 0xb2a893, 0xc2b8a3, 0xaba18c];

  const SHARED_MATS = {
    muscles: MUSCLE_ATLAS_PALETTE.map((hex, idx) => {
      const m = new THREE.MeshPhongMaterial({
        color: hex,
        map: atlasMuscleTex,
        specular: 0x3b1d1d,
        shininess: 26
      });
      m.userData = { atlasHex: hex, cadaverHex: MUSCLE_CADAVER_PALETTE[idx], atlasShininess: 26, group: 'muscular' };
      return m;
    }),
    tendon: (() => {
      const m = new THREE.MeshPhongMaterial({
        color: 0xf0ebe3,
        map: atlasMuscleTex,
        specular: 0x383838,
        shininess: 32
      });
      m.userData = { atlasHex: 0xf0ebe3, cadaverHex: 0xa79e92, atlasShininess: 32, group: 'muscular' };
      return m;
    })(),
    bones: BONE_ATLAS_PALETTE.map((hex, idx) => {
      const m = new THREE.MeshPhongMaterial({
        color: hex,
        map: boneTex,
        specular: 0x2a2722,
        shininess: 18
      });
      m.userData = { atlasHex: hex, cadaverHex: BONE_CADAVER_PALETTE[idx], atlasShininess: 18, group: 'skeletal' };
      return m;
    }),
    cartilage: (() => {
      const m = new THREE.MeshPhongMaterial({
        color: 0xc5dce8,
        specular: 0x455866,
        shininess: 46
      });
      m.userData = { atlasHex: 0xc5dce8, cadaverHex: 0x8e9599, atlasShininess: 46, group: 'skeletal' };
      return m;
    })(),
    ligament: (() => {
      const m = new THREE.MeshPhongMaterial({
        color: 0xdbe6ec,
        specular: 0x323a42,
        shininess: 22
      });
      m.userData = { atlasHex: 0xdbe6ec, cadaverHex: 0x9b9891, atlasShininess: 22, group: 'skeletal' };
      return m;
    })(),
    fadedMuscle: new THREE.MeshLambertMaterial({
      color: 0xb84a48,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    }),
    fadedBone: new THREE.MeshLambertMaterial({
      color: 0xe4dccb,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    }),
    selected: new THREE.MeshPhongMaterial({
      color: 0xffd5dc,
      emissive: 0xe11d48,
      emissiveIntensity: 0.68,
      specular: 0xffffff,
      shininess: 52
    }),
    hovered: new THREE.MeshPhongMaterial({
      color: 0xf4a8b0,
      emissive: 0xdc2626,
      emissiveIntensity: 0.34,
      specular: 0xffd1d6,
      shininess: 36
    }),
    quizCorrect: new THREE.MeshPhongMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.65,
      specular: 0xa7f3d0,
      shininess: 34
    }),
    quizWrong: new THREE.MeshPhongMaterial({
      color: 0xf87171,
      emissive: 0xef4444,
      emissiveIntensity: 0.70,
      specular: 0xfecaca,
      shininess: 30
    })
  };

  const ALL_SHARED_BASE_MATS = [
    ...SHARED_MATS.muscles,
    SHARED_MATS.tendon,
    ...SHARED_MATS.bones,
    SHARED_MATS.cartilage,
    SHARED_MATS.ligament
  ];

  const ALL_SHARED_MATS = [
    ...ALL_SHARED_BASE_MATS,
    SHARED_MATS.fadedMuscle,
    SHARED_MATS.fadedBone,
    SHARED_MATS.selected,
    SHARED_MATS.hovered,
    SHARED_MATS.quizCorrect,
    SHARED_MATS.quizWrong
  ];

  // -------------------------------------------------------------------------
  // 3D OSPE PIN MESH WITH DROP-IN INSERTION ANIMATION
  // -------------------------------------------------------------------------
  const ospePinGroup = new THREE.Group();
  ospePinGroup.visible = false;
  {
    const needle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0018, 0.0005, 0.075, 10),
      new THREE.MeshPhongMaterial({ color: 0xe5e7eb, specular: 0xffffff, shininess: 90 })
    );
    needle.position.y = 0.0375;
    ospePinGroup.add(needle);

    const pinHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.0115, 16, 12),
      new THREE.MeshPhongMaterial({
        color: 0xff2a4b,
        emissive: 0xdc2626,
        emissiveIntensity: 0.55,
        shininess: 70
      })
    );
    pinHead.position.y = 0.078;
    pinHead.name = 'pinHead';
    ospePinGroup.add(pinHead);

    const entryRing = new THREE.Mesh(
      new THREE.RingGeometry(0.006, 0.011, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    entryRing.rotation.x = -Math.PI / 2;
    entryRing.position.y = 0.002;
    entryRing.name = 'entryRing';
    ospePinGroup.add(entryRing);
  }
  scene.add(ospePinGroup);

  const PIN_COLORS = [0xffffff, 0xff2a4b, 0xf87171, 0xe4e4e7, 0xdc2626];
  const pinAnim = {
    active: false,
    startTime: 0,
    duration: 360,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3()
  };

  // -------------------------------------------------------------------------
  // CINEMATIC EASE-OUT-QUART CAMERA FLIGHT & SINGLE-RAF ON-DEMAND LOOP
  // -------------------------------------------------------------------------
  const camAnim = {
    active: false,
    startTime: 0,
    duration: 540,
    startPos: new THREE.Vector3(),
    targetPos: new THREE.Vector3(),
    startLook: new THREE.Vector3(),
    targetLook: new THREE.Vector3()
  };

  let rafId = null;
  let inRender = false;
  let isOrbiting = false;
  let canvasRect = renderer.domElement.getBoundingClientRect();
  let cachedModelBounds = { center: new THREE.Vector3(0, 0.92, 0), radius: 0.92 };
  const _prevCamPos = new THREE.Vector3();
  const _prevTarget = new THREE.Vector3();
  const _projVec = new THREE.Vector3();

  function requestRender() {
    if (rafId === null && !inRender) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function animateCameraTo(pos, lookAt, duration = 540) {
    camAnim.startPos.copy(camera.position);
    camAnim.targetPos.copy(pos);
    camAnim.startLook.copy(controls.target);
    camAnim.targetLook.copy(lookAt);
    camAnim.startTime = performance.now();
    camAnim.duration = duration;
    camAnim.active = true;
    requestRender();
  }

  function renderFrame(now) {
    rafId = null;
    inRender = true;
    let keepGoing = false;

    if (camAnim.active) {
      const elapsed = Math.max(0, (now || performance.now()) - camAnim.startTime);
      const t = Math.min(1, elapsed / camAnim.duration);
      const ease = easeOutQuart(t);
      camera.position.lerpVectors(camAnim.startPos, camAnim.targetPos, ease);
      controls.target.lerpVectors(camAnim.startLook, camAnim.targetLook, ease);
      if (t >= 1) {
        camAnim.active = false;
      } else {
        keepGoing = true;
      }
    }

    if (pinAnim.active) {
      const elapsed = Math.max(0, (now || performance.now()) - pinAnim.startTime);
      const t = Math.min(1, elapsed / pinAnim.duration);
      const ease = easeOutQuart(t);
      ospePinGroup.position.lerpVectors(pinAnim.startPos, pinAnim.endPos, ease);
      if (t >= 1) pinAnim.active = false;
      else keepGoing = true;
    }

    _prevCamPos.copy(camera.position);
    _prevTarget.copy(controls.target);
    controls.update();

    const moved =
      _prevCamPos.distanceToSquared(camera.position) > 1e-8 ||
      _prevTarget.distanceToSquared(controls.target) > 1e-8;

    if (moved || isOrbiting) keepGoing = true;

    if (callbacks.onBeforeRender) callbacks.onBeforeRender();
    renderer.render(scene, camera);
    inRender = false;

    if (keepGoing) requestRender();
  }

  controls.addEventListener('start', () => {
    camAnim.active = false;
    isOrbiting = true;
    if (callbacks.onOrbitStart) callbacks.onOrbitStart();
    requestRender();
  });
  controls.addEventListener('end', () => {
    isOrbiting = false;
    requestRender();
  });
  controls.addEventListener('change', requestRender);
  renderer.domElement.addEventListener('wheel', requestRender, { passive: true });

  // -------------------------------------------------------------------------
  // 3D CLIPPING PLANES
  // -------------------------------------------------------------------------
  const clipPlanes = {
    axial:    new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.85),
    sagittal: new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0),
    coronal:  new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)
  };

  function applyClipping(clipState) {
    const active = [];
    if (clipState.axial.enabled) {
      const y = (clipState.axial.pct / 100) * 1.84;
      clipPlanes.axial.normal.set(0, clipState.axial.flipped ? 1 : -1, 0);
      clipPlanes.axial.constant = clipState.axial.flipped ? -y : y;
      active.push(clipPlanes.axial);
    }
    if (clipState.sagittal.enabled) {
      const x = ((clipState.sagittal.pct - 50) / 50) * 0.45;
      clipPlanes.sagittal.normal.set(clipState.sagittal.flipped ? 1 : -1, 0, 0);
      clipPlanes.sagittal.constant = clipState.sagittal.flipped ? -x : x;
      active.push(clipPlanes.sagittal);
    }
    if (clipState.coronal.enabled) {
      const z = ((clipState.coronal.pct - 50) / 50) * 0.28;
      clipPlanes.coronal.normal.set(0, 0, clipState.coronal.flipped ? 1 : -1);
      clipPlanes.coronal.constant = clipState.coronal.flipped ? -z : z;
      active.push(clipPlanes.coronal);
    }

    renderer.clippingPlanes = active;
    const desiredSide = active.length > 0 ? THREE.DoubleSide : THREE.FrontSide;
    for (let i = 0; i < ALL_SHARED_MATS.length; i++) {
      const mat = ALL_SHARED_MATS[i];
      if (mat.side !== desiredSide) {
        mat.side = desiredSide;
        mat.needsUpdate = true;
      }
    }
    requestRender();
    return active.length > 0;
  }

  // -------------------------------------------------------------------------
  // SHARED MATERIALS, CADAVER MODE & OPACITY HELPERS
  // -------------------------------------------------------------------------
  function assignSharedMaterial(child, forcedSystem, meta) {
    const raw = (child.name || '').toLowerCase();
    const origMat = Array.isArray(child.material) ? child.material[0] : child.material;
    const matName = (origMat && origMat.name ? origMat.name : '').toLowerCase();
    const tissueType = classifyTissueType(raw, matName, forcedSystem);
    meta.tissueType = tissueType;

    if (!meta.dbKey) {
      const sideAr = meta.side === 'R' ? ' (أيمن)' : meta.side === 'L' ? ' (أيسر)' : '';
      if (tissueType === 'cartilage') meta.ar = `غضروف / قرص غضروفي${sideAr}`;
      else if (tissueType === 'ligament') meta.ar = `رباط / غشاء${sideAr}`;
      else if (tissueType === 'tendon') meta.ar = `وتر / سفاق${sideAr}`;
    }

    if (Array.isArray(child.material)) child.material.forEach(m => m && m.dispose && m.dispose());
    else if (child.material && child.material.dispose) child.material.dispose();

    const h = hashBaseName(raw);
    let sharedMat;
    if (tissueType === 'cartilage') sharedMat = SHARED_MATS.cartilage;
    else if (tissueType === 'ligament') sharedMat = SHARED_MATS.ligament;
    else if (tissueType === 'tendon') {
      ensureUVs(child.geometry);
      sharedMat = SHARED_MATS.tendon;
    } else if (tissueType === 'bone') {
      sharedMat = SHARED_MATS.bones[h % SHARED_MATS.bones.length];
    } else {
      ensureUVs(child.geometry);
      sharedMat = SHARED_MATS.muscles[h % SHARED_MATS.muscles.length];
    }

    meta.baseMat = sharedMat;
    child.material = sharedMat;
    child.castShadow = false;
    child.receiveShadow = false;
  }

  function setCadaverMode(enabled) {
    for (let i = 0; i < ALL_SHARED_BASE_MATS.length; i++) {
      const mat = ALL_SHARED_BASE_MATS[i];
      const info = mat.userData;
      mat.color.setHex(enabled ? info.cadaverHex : info.atlasHex);
      mat.shininess = enabled ? Math.max(6, info.atlasShininess * 0.35) : info.atlasShininess;
    }
    SHARED_MATS.fadedMuscle.color.setHex(enabled ? 0x766559 : 0xb84a48);
    SHARED_MATS.fadedBone.color.setHex(enabled ? 0xb2a893 : 0xe4dccb);
    requestRender();
  }

  function setLayerOpacities(muscularOpacity, skeletalOpacity) {
    for (let i = 0; i < ALL_SHARED_BASE_MATS.length; i++) {
      const mat = ALL_SHARED_BASE_MATS[i];
      const targetOp = mat.userData.group === 'muscular' ? muscularOpacity : skeletalOpacity;
      const isTrans = targetOp < 0.99;
      if (mat.transparent !== isTrans) {
        mat.transparent = isTrans;
        mat.depthWrite = !isTrans;
        mat.needsUpdate = true;
      }
      mat.opacity = targetOp;
    }
    requestRender();
  }

  function syncMeshMaterial(mesh, { selectedMesh, hoveredMesh, fadedMode }) {
    if (!mesh) return;
    const ud = mesh.userData;
    const baseMat = ud.baseMat || SHARED_MATS.bones[0];

    if (ud.quizFlash === 'correct') {
      mesh.material = SHARED_MATS.quizCorrect;
    } else if (ud.quizFlash === 'wrong') {
      mesh.material = SHARED_MATS.quizWrong;
    } else if (selectedMesh === mesh) {
      SHARED_MATS.selected.color.copy(baseMat.color);
      SHARED_MATS.selected.map = baseMat.map || null;
      mesh.material = SHARED_MATS.selected;
    } else if (hoveredMesh === mesh) {
      SHARED_MATS.hovered.color.copy(baseMat.color);
      SHARED_MATS.hovered.map = baseMat.map || null;
      mesh.material = SHARED_MATS.hovered;
    } else if (fadedMode && selectedMesh && selectedMesh !== mesh) {
      mesh.material = ud.system === 'muscular' ? SHARED_MATS.fadedMuscle : SHARED_MATS.fadedBone;
    } else {
      mesh.material = baseMat;
    }
  }

  // -------------------------------------------------------------------------
  // BOUNDS, MATRICES & FAST AABB RAYCASTER
  // -------------------------------------------------------------------------
  function getMeshWorldBox(mesh) {
    if (!mesh.userData.worldBox) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      mesh.userData.worldBox = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      mesh.userData.worldCenter = mesh.userData.worldBox.getCenter(new THREE.Vector3());
    }
    return mesh.userData.worldBox;
  }

  function computeFastWorldBoxes(meshes) {
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
      m.userData.worldBox = b;
      m.userData.worldCenter = b.getCenter(new THREE.Vector3());
    }
  }

  function updateCachedModelBounds(meshes) {
    if (!meshes || meshes.length === 0) {
      cachedModelBounds = { center: new THREE.Vector3(0, 0.92, 0), radius: 0.92 };
      return;
    }
    const union = new THREE.Box3();
    for (let i = 0; i < meshes.length; i++) {
      const b = meshes[i].userData.worldBox;
      if (b) union.union(b);
    }
    if (union.isEmpty()) {
      cachedModelBounds = { center: new THREE.Vector3(0, 0.92, 0), radius: 0.92 };
    } else {
      const center = union.getCenter(new THREE.Vector3());
      const size = union.getSize(new THREE.Vector3());
      cachedModelBounds = { center, radius: Math.max(size.x, size.y, size.z) * 0.5, size };
    }
  }

  function freezeStaticMatrices(rootObj) {
    rootObj.updateMatrixWorld(true);
    rootObj.traverse((obj) => {
      if (obj.isMesh) obj.matrixAutoUpdate = false;
    });
  }

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function raycastMeshes(clientX, clientY, allMeshes) {
    if (!canvasRect.width || !canvasRect.height) canvasRect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((clientX - canvasRect.left) / canvasRect.width) * 2 - 1;
    pointerNdc.y = -((clientY - canvasRect.top) / canvasRect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const candidates = [];
    const ray = raycaster.ray;
    for (let i = 0; i < allMeshes.length; i++) {
      const m = allMeshes[i];
      if (!m.visible) continue;
      if (m.material && m.material.opacity <= 0.04) continue;
      const box = m.userData.worldBox || getMeshWorldBox(m);
      if (ray.intersectsBox(box)) candidates.push(m);
    }
    if (candidates.length === 0) return null;

    const hits = raycaster.intersectObjects(candidates, false);
    const planes = renderer.clippingPlanes;
    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      let clipped = false;
      for (let p = 0; p < planes.length; p++) {
        if (planes[p].distanceToPoint(h.point) < 0) {
          clipped = true;
          break;
        }
      }
      if (!clipped) return h;
    }
    return null;
  }

  function projectToScreen(worldPos) {
    _projVec.copy(worldPos).project(camera);
    if (_projVec.z > 1) return null;
    const x = canvasRect.left + ((_projVec.x + 1) / 2) * canvasRect.width;
    const y = canvasRect.top + ((-_projVec.y + 1) / 2) * canvasRect.height;
    return { x, y, rect: canvasRect };
  }

  // -------------------------------------------------------------------------
  // CAMERA PRESETS, FOCUS & HERO ENTRANCE
  // -------------------------------------------------------------------------
  function focusOnMesh(mesh) {
    if (!mesh) return;
    const box = getMeshWorldBox(mesh);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.12);
    const dist = Math.min(Math.max(maxDim * 2.8, 0.44), 2.5);

    const dir = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
    if (dir.lengthSq() < 0.001) dir.set(0, 0.08, 1);
    animateCameraTo(center.clone().add(dir.multiplyScalar(dist)), center, 520);
  }

  function focusOnPointPivot(point3D) {
    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
    const targetDist = Math.max(0.32, Math.min(offset.length(), 0.85));
    offset.normalize().multiplyScalar(targetDist);
    animateCameraTo(point3D.clone().add(offset), point3D.clone(), 460);
  }

  function setCameraView(viewName, duration = 560) {
    const { center, radius } = cachedModelBounds;
    const d = Math.max(radius * 3.02, 2.35);
    const map = {
      anterior:  new THREE.Vector3(center.x, center.y + 0.06, center.z + d),
      posterior: new THREE.Vector3(center.x, center.y + 0.06, center.z - d),
      right:     new THREE.Vector3(center.x - d, center.y + 0.06, center.z),
      left:      new THREE.Vector3(center.x + d, center.y + 0.06, center.z),
      superior:  new THREE.Vector3(center.x, center.y + d, center.z + 0.18),
      reset:     new THREE.Vector3(center.x, center.y + 0.08, center.z + d)
    };
    animateCameraTo(map[viewName] || map.reset, center, duration);
  }

  function playHeroEntrance() {
    const { center, radius } = cachedModelBounds;
    const d = Math.max(radius * 3.02, 2.35);
    // Start slightly angled & farther out, then glide cleanly into front studio view
    camera.position.set(center.x + 0.45, center.y + 0.34, center.z + d + 0.75);
    controls.target.set(center.x, center.y + 0.04, center.z);
    controls.update();
    animateCameraTo(
      new THREE.Vector3(center.x, center.y + 0.08, center.z + d),
      center,
      880
    );
  }

  function placeAnimatedPinOnMesh(mesh) {
    const box = getMeshWorldBox(mesh);
    const center = box.getCenter(new THREE.Vector3());

    const outDir = new THREE.Vector3(
      center.x >= 0 ? 0.35 : -0.35,
      0.12,
      center.z >= -0.02 ? 1.0 : -1.0
    ).normalize();

    const rayOrigin = center.clone().addScaledVector(outDir, 0.85);
    const rayDir = center.clone().sub(rayOrigin).normalize();
    raycaster.set(rayOrigin, rayDir);

    const hits = raycaster.intersectObject(mesh, false);
    let pinPoint = center.clone();
    let pinNormal = outDir.clone();

    if (hits.length > 0) {
      pinPoint.copy(hits[0].point);
      if (hits[0].face) {
        pinNormal.copy(hits[0].face.normal).transformDirection(mesh.matrixWorld).normalize();
        if (pinNormal.dot(outDir) < 0) pinNormal.negate();
      }
    }

    const pColor = PIN_COLORS[Math.floor(Math.random() * PIN_COLORS.length)];
    const head = ospePinGroup.getObjectByName('pinHead');
    const ring = ospePinGroup.getObjectByName('entryRing');
    if (head) {
      head.material.color.setHex(pColor);
      head.material.emissive.setHex(pColor);
    }
    if (ring) ring.material.color.setHex(pColor);

    ospePinGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pinNormal);
    pinAnim.endPos.copy(pinPoint);
    pinAnim.startPos.copy(pinPoint).addScaledVector(pinNormal, 0.14);
    pinAnim.startTime = performance.now();
    pinAnim.active = true;
    ospePinGroup.position.copy(pinAnim.startPos);
    ospePinGroup.visible = true;

    const camPos = pinPoint.clone().addScaledVector(pinNormal, 0.56).add(new THREE.Vector3(0, 0.08, 0));
    animateCameraTo(camPos, pinPoint, 620);
  }

  function hidePin() {
    pinAnim.active = false;
    ospePinGroup.visible = false;
    requestRender();
  }

  // -------------------------------------------------------------------------
  // GLB / DRACO LOADER WITH DUAL-PATH AUTO-RESOLVER
  // -------------------------------------------------------------------------
  const gltfLoader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(dracoLoader);

  function loadGltfUrl(url) {
    return new Promise((resolve, reject) => gltfLoader.load(url, resolve, undefined, reject));
  }

  async function loadFirstAvailableGltf(urls) {
    let lastErr;
    for (const url of urls) {
      try {
        return await loadGltfUrl(url);
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('GLB not found');
  }

  function disposeModelRoot() {
    modelRoot.traverse(obj => {
      if (obj.isMesh && obj.geometry) obj.geometry.dispose();
    });
    while (modelRoot.children.length > 0) modelRoot.remove(modelRoot.children[0]);
  }

  function prepareModelMeshes(model, forcedSystem, ta2Dict) {
    const meshes = [];
    const toHide = [];
    model.traverse((child) => {
      if (!child.isMesh) return;
      if (isWrapperToSkip(child)) {
        toHide.push(child);
        return;
      }
      const meta = detectZAnatomyMeta(child, ta2Dict);
      const sys = forcedSystem || meta.system;
      meta.system = sys;
      assignSharedMaterial(child, sys, meta);
      child.userData = meta;
      meshes.push(child);
    });
    toHide.forEach(m => { m.visible = false; });
    return meshes;
  }

  function normalizeModelRootTransform() {
    modelRoot.scale.setScalar(1);
    modelRoot.position.set(0, 0, 0);
    modelRoot.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(modelRoot);
    const size = box.getSize(new THREE.Vector3());
    modelRoot.scale.setScalar(1.75 / Math.max(size.x, size.y, size.z, 0.001));
    modelRoot.updateMatrixWorld(true);

    const sb = new THREE.Box3().setFromObject(modelRoot);
    const c = sb.getCenter(new THREE.Vector3());
    modelRoot.position.set(-c.x, -sb.min.y, -c.z);
    freezeStaticMatrices(modelRoot);
  }

  function setQualityMode(mode) {
    const dpr = window.devicePixelRatio || 1;
    let ratio = 1.0;
    if (mode === 'fast') ratio = isMobileDevice ? 0.85 : 1.0;
    else if (mode === 'high') ratio = Math.min(dpr, isMobileDevice ? 1.5 : 2.0);
    else ratio = isMobileDevice ? Math.min(dpr, 1.0) : Math.min(dpr, 1.5);
    renderer.setPixelRatio(ratio);
    handleResize();
  }

  function setThemeBackground(isDark) {
    scene.background = null;
    renderer.setClearColor(0x000000, 0);
    const lineHex = isDark ? 0xffffff : 0x18181b;
    outerWhiteRing.material.color.setHex(lineHex);
    outerWhiteRing.material.opacity = isDark ? 0.42 : 0.26;
    floorTicksMat.color.setHex(lineHex);
    whiteOrbitMatPrimary.color.setHex(lineHex);
    whiteOrbitMatPrimary.opacity = isDark ? 0.34 : 0.22;
    whiteOrbitMatSoft.color.setHex(lineHex);
    whiteOrbitMatSoft.opacity = isDark ? 0.17 : 0.12;
    glowDisc.visible = isDark;
    requestRender();
  }

  function setStudioLinesVisible(visible) {
    studioLinesGroup.visible = visible;
    requestRender();
  }

  function handleResize() {
    const w = viewportEl.clientWidth;
    const h = Math.max(viewportEl.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    canvasRect = renderer.domElement.getBoundingClientRect();
    requestRender();
  }

  window.addEventListener('resize', handleResize);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(handleResize).observe(viewportEl);

  return {
    domElement: renderer.domElement,
    modelRoot,
    requestRender,
    handleResize,
    setQualityMode,
    setThemeBackground,
    setStudioLinesVisible,
    isBusy: () => isOrbiting || camAnim.active,
    animateCameraTo,
    setCameraView,
    playHeroEntrance,
    focusOnMesh,
    focusOnPointPivot,
    applyClipping,
    setCadaverMode,
    setLayerOpacities,
    syncMeshMaterial,
    getMeshWorldBox,
    computeFastWorldBoxes,
    updateCachedModelBounds,
    freezeStaticMatrices,
    raycastMeshes,
    projectToScreen,
    placeAnimatedPinOnMesh,
    hidePin,
    loadGltfUrl,
    loadFirstAvailableGltf,
    disposeModelRoot,
    prepareModelMeshes,
    normalizeModelRootTransform
  };
}
