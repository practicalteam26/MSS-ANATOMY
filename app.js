/* =============================================================================
   ANATOMA 3D PRO — VIRTUAL DISSECTION LAB APPLICATION CONTROLLER
   - Smooth Animated Panel/Modal Enter & Exit Transitions
   - Staggered Medical Inspector Cards + Web Speech API + LocalStorage Notes
   - Categorized Collapsible Tree + O(1) Scalpel/Unilateral/Neighbors Controls
   - Pre-Lab Regional Presets & Interactive Checklist
   - 3D OSPE Pin Spotter + Identify + Clinical Quiz with Tabular Timer
   - Dual-Path Auto-Loader (supports ./skeleton.glb OR ./models/skeleton.glb)
   ============================================================================= */

import * as THREE from 'three';
import {
  ANATOMY_DB,
  PRELAB_PRESETS,
  REGION_AR,
  REGION_ORDER,
  SUPERFICIAL_REGEX,
  escapeHtml,
  getDotColorForMesh,
  lookupTA2,
  normalizeTerm,
  parseTA2Csv
} from './data.js?v=5';
import { createAnatomyEngine, isMobileDevice } from './engine.js?v=5';

// ---------------------------------------------------------------------------
// APPLICATION STATE
// ---------------------------------------------------------------------------
const hiddenSet = new Set();

const state = {
  theme: 'dark',
  allMeshes: [],
  selectedMesh: null,
  hoveredMesh: null,
  hiddenStack: [],
  isolatedMesh: null,
  fadedMode: false,
  scalpelMode: false,
  unilateralMode: 0, // 0: off, 1: peel Right, 2: peel Left
  unilateralHiddenSet: new Set(),
  cadaverMode: false,
  neighborsSet: null,
  prelabSet: null,
  activePrelabId: null,
  prelabChecked: new Set(),
  zenMode: false,
  xrayOn: false,
  layers: {
    muscularVisible: true,
    muscularOpacity: 1.0,
    skeletalVisible: true,
    skeletalOpacity: 1.0
  },
  clipping: {
    axial:    { enabled: false, pct: 100, flipped: false },
    sagittal: { enabled: false, pct: 50,  flipped: false },
    coronal:  { enabled: false, pct: 50,  flipped: false }
  },
  filters: {
    search: '',
    system: 'all',
    region: 'all'
  },
  ta2Dict: new Map(),
  ta2Count: 0,
  quiz: {
    active: false,
    mode: 'pin_spotter',
    score: 0,
    streak: 0,
    currentTargetKey: null,
    currentPinnedMesh: null,
    answered: false
  }
};

// ---------------------------------------------------------------------------
// ANIMATED PANEL / MODAL TRANSITION HELPERS
// ---------------------------------------------------------------------------
function openAnimatedPanel(el, mode = 'side') {
  if (!el) return;
  const inCls  = mode === 'center' ? 'ui-center-in'  : mode === 'modal' ? 'modal-enter' : 'ui-anim-in';
  const outCls = mode === 'center' ? 'ui-center-out' : mode === 'modal' ? 'modal-exit'  : 'ui-anim-out';
  el.classList.remove('hidden', outCls);
  void el.offsetWidth;
  el.classList.add(inCls);
}

function closeAnimatedPanel(el, mode = 'side') {
  if (!el || el.classList.contains('hidden')) return;
  const inCls  = mode === 'center' ? 'ui-center-in'  : mode === 'modal' ? 'modal-enter' : 'ui-anim-in';
  const outCls = mode === 'center' ? 'ui-center-out' : mode === 'modal' ? 'modal-exit'  : 'ui-anim-out';
  el.classList.remove(inCls);
  el.classList.add(outCls);
  const finish = () => {
    el.classList.add('hidden');
    el.classList.remove(outCls);
  };
  el.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 230);
}

function toggleAnimatedPanel(el, mode = 'side') {
  if (!el) return false;
  if (el.classList.contains('hidden')) {
    openAnimatedPanel(el, mode);
    return true;
  }
  closeAnimatedPanel(el, mode);
  return false;
}

// ---------------------------------------------------------------------------
// DOM REFERENCES & ENGINE BOOTSTRAP
// ---------------------------------------------------------------------------
const viewportEl   = document.getElementById('viewport-container');
const tooltipEl    = document.getElementById('hover-tooltip');
const tooltipDotEl = document.getElementById('tooltip-dot');
const tooltipEnEl  = document.getElementById('tooltip-en');
const tooltipArEl  = document.getElementById('tooltip-ar');
const fqbEl        = document.getElementById('floating-quick-bar');
const fqbNameEl    = document.getElementById('fqb-name');

let lastFqbMesh = null;
let lastFqbX = -9999;
let lastFqbY = -9999;

const engine = createAnatomyEngine(viewportEl, {
  onOrbitStart: () => {
    tooltipEl.classList.add('hidden');
  },
  onBeforeRender: () => {
    updateFloatingQuickBarPosition();
  }
});

function updateFloatingQuickBarPosition() {
  const mesh = state.selectedMesh;
  if (!mesh || !mesh.visible || state.scalpelMode || state.quiz.active) {
    if (!fqbEl.classList.contains('hidden')) fqbEl.classList.add('hidden');
    return;
  }

  const center = mesh.userData.worldCenter || engine.getMeshWorldBox(mesh).getCenter(new THREE.Vector3());
  const proj = engine.projectToScreen(center);
  if (!proj) {
    fqbEl.classList.add('hidden');
    return;
  }

  const { x, y, rect } = proj;
  const clampedX = Math.round(Math.max(rect.left + 135, Math.min(rect.right - 135, x)));
  const clampedY = Math.round(Math.max(rect.top + 86, Math.min(rect.bottom - 90, y - 18)));

  if (lastFqbMesh !== mesh) {
    lastFqbMesh = mesh;
    fqbNameEl.textContent = mesh.userData.en;
    fqbEl.classList.remove('fqb-pop');
    void fqbEl.offsetWidth;
    fqbEl.classList.add('fqb-pop');
  }
  if (Math.abs(clampedX - lastFqbX) > 1 || Math.abs(clampedY - lastFqbY) > 1) {
    lastFqbX = clampedX;
    lastFqbY = clampedY;
    fqbEl.style.left = `${clampedX}px`;
    fqbEl.style.top = `${clampedY}px`;
  }
  if (fqbEl.classList.contains('hidden')) {
    fqbEl.classList.remove('hidden');
    fqbEl.classList.add('fqb-pop');
  }
}

// ---------------------------------------------------------------------------
// TOAST NOTIFICATIONS
// ---------------------------------------------------------------------------
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const accents = {
    success: 'border-emerald-500/45 text-emerald-200',
    error:   'border-red-500/50 text-red-200',
    info:    'border-white/15 text-zinc-100'
  };
  const dots = {
    success: '#34d399',
    error:   '#f87171',
    info:    '#f87171'
  };
  el.className = `toast-enter glass-bar px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all duration-300 ${accents[type] || accents.info}`;
  el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${dots[type] || dots.info};"></span><span>${escapeHtml(msg)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 280);
  }, 2700);
}

// ---------------------------------------------------------------------------
// VISIBILITY & DISSECTION ENGINE
// ---------------------------------------------------------------------------
function getHighlightContext() {
  return {
    selectedMesh: state.selectedMesh,
    hoveredMesh: state.hoveredMesh,
    fadedMode: state.fadedMode
  };
}

function refreshAllMaterialsAndVisibility() {
  engine.setLayerOpacities(state.layers.muscularOpacity, state.layers.skeletalOpacity);
  const { muscularVisible, skeletalVisible } = state.layers;
  const ctx = getHighlightContext();

  for (let i = 0; i < state.allMeshes.length; i++) {
    const mesh = state.allMeshes[i];
    const ud = mesh.userData;
    const isHiddenManual = hiddenSet.has(mesh);
    const isUnilateralHidden = state.unilateralHiddenSet.has(mesh);
    const isIsolatedOut = state.isolatedMesh && state.isolatedMesh !== mesh;
    const isNeighborsOut = state.neighborsSet && !state.neighborsSet.has(mesh);
    const isPrelabOut = state.prelabSet && !state.prelabSet.has(mesh);
    const layerOn = ud.system === 'muscular' ? muscularVisible : skeletalVisible;

    mesh.visible =
      layerOn &&
      !isHiddenManual &&
      !isUnilateralHidden &&
      !isIsolatedOut &&
      !isNeighborsOut &&
      !isPrelabOut;

    engine.syncMeshMaterial(mesh, ctx);
  }

  updateDissectionToolbarUI();
  engine.requestRender();
}

function updateDissectionToolbarUI() {
  const hasSel = !!state.selectedMesh;
  document.getElementById('btn-isolate').disabled = !hasSel;
  document.getElementById('btn-fade-others').disabled = !hasSel;
  document.getElementById('btn-hide-selected').disabled = !hasSel;
  document.getElementById('btn-neighbors').disabled = !hasSel;
  document.getElementById('btn-undo-hide').disabled = state.hiddenStack.length === 0;

  const pill = document.getElementById('selected-pill');
  if (hasSel) {
    pill.textContent = state.selectedMesh.userData.en;
    pill.classList.add('font-en');
  } else {
    pill.textContent = 'اختر عضلة أو عظمة';
    pill.classList.remove('font-en');
  }

  const badge = document.getElementById('hidden-count-badge');
  const totalHidden =
    state.hiddenStack.length +
    (state.isolatedMesh ? 1 : 0) +
    (state.neighborsSet ? 1 : 0) +
    (state.unilateralMode > 0 ? 1 : 0);
  if (totalHidden > 0) {
    badge.textContent = state.hiddenStack.length > 0 ? String(state.hiddenStack.length) : '•';
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  document.getElementById('btn-fade-others').classList.toggle('tool-pill-active-gold', state.fadedMode);
  document.getElementById('btn-isolate').classList.toggle('tool-pill-active-gold', !!state.isolatedMesh);
  document.getElementById('btn-neighbors').classList.toggle('tool-pill-active-sky', !!state.neighborsSet);
  document.getElementById('btn-scalpel-mode').classList.toggle('tool-pill-active-red', state.scalpelMode);
  document.getElementById('btn-unilateral-mode').classList.toggle('tool-pill-active-gold', state.unilateralMode > 0);
  const uLabels = ['نصفي', 'نصفي (يمين)', 'نصفي (يسار)'];
  document.getElementById('unilateral-label').textContent = uLabels[state.unilateralMode];
}

function setScalpelMode(on) {
  state.scalpelMode = on;
  document.body.classList.toggle('scalpel-active', on);
  const banner = document.getElementById('scalpel-banner');
  if (on) {
    openAnimatedPanel(banner, 'center');
    fqbEl.classList.add('hidden');
    showToast('وضع المشرط مفعّل — اضغط على أي طبقة لتقشيرها (Ctrl+Z للتراجع)', 'info');
  } else {
    closeAnimatedPanel(banner, 'center');
  }
  updateDissectionToolbarUI();
  engine.requestRender();
}

function cycleUnilateralDissection() {
  state.unilateralMode = (state.unilateralMode + 1) % 3;
  state.unilateralHiddenSet.clear();

  if (state.unilateralMode > 0) {
    const targetSide = state.unilateralMode === 1 ? 'R' : 'L';
    for (let i = 0; i < state.allMeshes.length; i++) {
      const m = state.allMeshes[i];
      const ud = m.userData;
      if (ud.system !== 'muscular') continue;
      const center = ud.worldCenter || engine.getMeshWorldBox(m).getCenter(new THREE.Vector3());
      const isTargetSide =
        ud.side === targetSide ||
        (ud.side === 'midline' &&
          ((targetSide === 'R' && center.x < -0.012) || (targetSide === 'L' && center.x > 0.012)));
      if (isTargetSide && SUPERFICIAL_REGEX.test(ud.rawName || ud.en)) {
        state.unilateralHiddenSet.add(m);
      }
    }
    if (state.unilateralHiddenSet.size < 4) {
      for (let i = 0; i < state.allMeshes.length; i++) {
        const m = state.allMeshes[i];
        if (m.userData.system !== 'muscular') continue;
        const c = m.userData.worldCenter || engine.getMeshWorldBox(m).getCenter(new THREE.Vector3());
        if ((targetSide === 'R' && c.x < -0.025) || (targetSide === 'L' && c.x > 0.025)) {
          if (c.z > 0.015 || Math.abs(c.x) > 0.16) state.unilateralHiddenSet.add(m);
        }
      }
    }
    showToast(
      targetSide === 'R'
        ? `التشريح النصفي: كشف العميق في الجهة اليمنى (${state.unilateralHiddenSet.size} تركيب)`
        : `التشريح النصفي: كشف العميق في الجهة اليسرى (${state.unilateralHiddenSet.size} تركيب)`,
      'info'
    );
  } else {
    showToast('تم إلغاء التشريح النصفي وإظهار الجهتين', 'info');
  }
  refreshAllMaterialsAndVisibility();
}

function toggleNeighborsMode() {
  if (!state.selectedMesh) return;
  if (state.neighborsSet) {
    state.neighborsSet = null;
    refreshAllMaterialsAndVisibility();
    showToast('تم إلغاء عزل المجاورات', 'info');
    return;
  }

  const selBox = engine.getMeshWorldBox(state.selectedMesh).clone().expandByScalar(0.06);
  const nearSet = new Set([state.selectedMesh]);
  for (let i = 0; i < state.allMeshes.length; i++) {
    const m = state.allMeshes[i];
    if (m === state.selectedMesh || hiddenSet.has(m)) continue;
    if (selBox.intersectsBox(engine.getMeshWorldBox(m))) nearSet.add(m);
  }

  state.isolatedMesh = null;
  state.fadedMode = false;
  state.neighborsSet = nearSet;
  refreshAllMaterialsAndVisibility();
  engine.focusOnMesh(state.selectedMesh);
  showToast(`إظهار المجاورات خلال 6 سم (${nearSet.size - 1} تركيب ملامس)`, 'success');
}

function toggleIsolateSelected() {
  if (!state.selectedMesh) return;
  state.neighborsSet = null;
  if (state.isolatedMesh === state.selectedMesh) {
    state.isolatedMesh = null;
  } else {
    state.isolatedMesh = state.selectedMesh;
    state.fadedMode = false;
    engine.focusOnMesh(state.selectedMesh);
  }
  refreshAllMaterialsAndVisibility();
}

function toggleFadeOthers() {
  if (!state.selectedMesh) return;
  state.isolatedMesh = null;
  state.neighborsSet = null;
  state.fadedMode = !state.fadedMode;
  refreshAllMaterialsAndVisibility();
}

function syncSingleListButton(mesh) {
  if (!mesh) return;
  const btn = document.querySelector(`.structure-item[data-mesh-id="${CSS.escape(mesh.userData.id)}"]`);
  if (!btn) return;
  const isHidden = hiddenSet.has(mesh);
  const dot = btn.querySelector('.item-dot');
  const enEl = btn.querySelector('.item-en');
  const arEl = btn.querySelector('.item-ar');
  if (dot) dot.style.opacity = isHidden ? '0.25' : '1';
  if (enEl) {
    enEl.classList.toggle('line-through', isHidden);
    enEl.classList.toggle('opacity-45', isHidden);
  }
  if (arEl) arEl.classList.toggle('opacity-45', isHidden);
}

function hideMeshImmediately(target) {
  if (!target) return;
  if (!hiddenSet.has(target)) {
    state.hiddenStack.push(target);
    hiddenSet.add(target);
  }
  target.visible = false;
  if (state.hoveredMesh === target) {
    state.hoveredMesh = null;
    tooltipEl.classList.add('hidden');
  }
  if (state.isolatedMesh === target) {
    state.isolatedMesh = null;
    refreshAllMaterialsAndVisibility();
  }
  if (state.neighborsSet) state.neighborsSet.delete(target);
  if (state.selectedMesh === target) {
    state.selectedMesh = null;
    renderInspector(null);
  }
  engine.syncMeshMaterial(target, getHighlightContext());
  syncSingleListButton(target);
  updateDissectionToolbarUI();
  engine.requestRender();
  showToast(`تم إخفاء: ${target.userData.en}`, 'info');
}

function undoLastHide() {
  if (state.hiddenStack.length === 0) return;
  const restored = state.hiddenStack.pop();
  hiddenSet.delete(restored);
  if (state.neighborsSet) state.neighborsSet.add(restored);
  const layerOn =
    restored.userData.system === 'muscular'
      ? state.layers.muscularVisible
      : state.layers.skeletalVisible;
  restored.visible = layerOn && !state.unilateralHiddenSet.has(restored);
  syncSingleListButton(restored);
  selectStructure(restored, false);
  showToast(`تمت استعادة: ${restored.userData.en}`, 'info');
}

// ---------------------------------------------------------------------------
// POINTER INTERACTION (HOVER, CLICK, SCALPEL, DOUBLE-CLICK & DOUBLE-TAP)
// ---------------------------------------------------------------------------
let pointerDownPos = { x: 0, y: 0 };
let lastHoverTs = 0;
let lastTapTs = 0;
let lastTapPos = { x: 0, y: 0 };

engine.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
  engine.requestRender();
});

engine.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || engine.isBusy()) return;

  if (state.hoveredMesh && !tooltipEl.classList.contains('hidden')) {
    tooltipEl.style.left = `${Math.min(e.clientX + 16, window.innerWidth - 250)}px`;
    tooltipEl.style.top = `${Math.max(e.clientY - 48, 60)}px`;
  }

  const now = performance.now();
  if (now - lastHoverTs < 65) return;
  lastHoverTs = now;

  const hitObj = engine.raycastMeshes(e.clientX, e.clientY, state.allMeshes);
  const hit = hitObj ? hitObj.object : null;

  if (hit !== state.hoveredMesh) {
    const prev = state.hoveredMesh;
    state.hoveredMesh = hit;
    const ctx = getHighlightContext();
    if (prev) engine.syncMeshMaterial(prev, ctx);
    if (hit) engine.syncMeshMaterial(hit, ctx);
    engine.requestRender();

    if (hit) {
      engine.domElement.style.cursor = state.scalpelMode ? 'crosshair' : 'pointer';
      const ud = hit.userData;
      tooltipDotEl.style.background = getDotColorForMesh(ud);
      tooltipEnEl.textContent = state.scalpelMode ? `قشر: ${ud.en}` : ud.en;
      tooltipArEl.textContent = ud.ar || '';
      tooltipEl.style.left = `${Math.min(e.clientX + 16, window.innerWidth - 250)}px`;
      tooltipEl.style.top = `${Math.max(e.clientY - 48, 60)}px`;
      tooltipEl.classList.remove('hidden');
    } else {
      engine.domElement.style.cursor = state.scalpelMode ? 'crosshair' : 'grab';
      tooltipEl.classList.add('hidden');
    }
  }
});

engine.domElement.addEventListener('pointerleave', () => {
  if (state.hoveredMesh) {
    const prev = state.hoveredMesh;
    state.hoveredMesh = null;
    engine.syncMeshMaterial(prev, getHighlightContext());
    engine.requestRender();
  }
  tooltipEl.classList.add('hidden');
});

engine.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 8) return;

  const hitObj = engine.raycastMeshes(e.clientX, e.clientY, state.allMeshes);
  if (!hitObj) return;
  const hit = hitObj.object;

  if (state.quiz.active && state.quiz.mode !== 'pin_spotter') {
    handleQuizClick(hit);
    return;
  }
  if (state.scalpelMode) {
    hideMeshImmediately(hit);
    return;
  }

  // Mobile / Tablet Double-Tap Smart Pivot
  if (e.pointerType === 'touch') {
    const now = performance.now();
    const tapDist = Math.hypot(e.clientX - lastTapPos.x, e.clientY - lastTapPos.y);
    if (now - lastTapTs < 340 && tapDist < 28) {
      lastTapTs = 0;
      selectStructure(hit, false);
      engine.focusOnPointPivot(hitObj.point);
      showToast(`محور الدوران: ${hit.userData.en}`, 'info');
      return;
    }
    lastTapTs = now;
    lastTapPos = { x: e.clientX, y: e.clientY };
  }

  selectStructure(hit, false);
});

engine.domElement.addEventListener('dblclick', (e) => {
  if (state.scalpelMode) return;
  const hitObj = engine.raycastMeshes(e.clientX, e.clientY, state.allMeshes);
  if (!hitObj) return;
  selectStructure(hitObj.object, false);
  engine.focusOnPointPivot(hitObj.point);
  showToast(`محور الدوران: ${hitObj.object.userData.en}`, 'info');
});

// ---------------------------------------------------------------------------
// MEDICAL INSPECTOR (STAGGERED ANIMATION + WEB SPEECH + LAB NOTES)
// ---------------------------------------------------------------------------
function getNoteKey(mesh) {
  const ud = mesh.userData;
  return `anatoma_labnote_${normalizeTerm(ud.dbKey || ud.rawName || ud.en)}`;
}

function getSavedNote(mesh) {
  try { return localStorage.getItem(getNoteKey(mesh)) || ''; } catch { return ''; }
}

function saveNote(mesh, text) {
  try {
    const k = getNoteKey(mesh);
    if (text.trim()) localStorage.setItem(k, text);
    else localStorage.removeItem(k);
  } catch (_) {}
}

function speakMedicalTerm(text) {
  if (!('speechSynthesis' in window)) {
    showToast('المتصفح لا يدعم النطق الصوتي', 'error');
    return;
  }
  const clean = String(text || '')
    .replace(/\s*\((Right|Left|أيمن|أيسر)\)\s*/gi, '')
    .replace(/\s*\(.*?\)\s*/g, '')
    .trim();
  if (!clean) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = 'en-US';
  utter.rate = 0.88;
  window.speechSynthesis.speak(utter);
}

function selectStructure(mesh, shouldFocus = false) {
  const prevSel = state.selectedMesh;
  state.selectedMesh = mesh;

  if (state.isolatedMesh && state.isolatedMesh !== mesh) {
    state.isolatedMesh = null;
    refreshAllMaterialsAndVisibility();
  } else if (state.fadedMode) {
    refreshAllMaterialsAndVisibility();
  } else {
    const ctx = getHighlightContext();
    if (prevSel) engine.syncMeshMaterial(prevSel, ctx);
    if (mesh) engine.syncMeshMaterial(mesh, ctx);
    updateDissectionToolbarUI();
    engine.requestRender();
  }

  renderInspector(mesh);
  highlightListItem(mesh ? mesh.userData.id : null);

  if (shouldFocus && mesh) engine.focusOnMesh(mesh);

  if (window.innerWidth < 1024 && mesh && !state.zenMode) {
    document.getElementById('right-inspector').classList.add('open');
  }
}

const SPEAKER_SVG = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/></svg>`;

function renderInspector(mesh) {
  const emptyEl = document.getElementById('inspector-empty');
  const detailsEl = document.getElementById('inspector-details');

  if (!mesh) {
    emptyEl.classList.remove('hidden');
    detailsEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  detailsEl.classList.remove('hidden');

  const ud = mesh.userData;
  const db = ud.dbKey ? ANATOMY_DB[ud.dbKey] : null;
  const ta2Entry = ud.ta2Entry || lookupTA2(ud.en, state.ta2Dict) || (db ? lookupTA2(db.en, state.ta2Dict) : null);
  const isMuscle = ud.system === 'muscular';
  const isCartOrLig = ud.tissueType === 'cartilage' || ud.tissueType === 'ligament';

  let sysBadge;
  if (isCartOrLig) {
    sysBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white border border-white/25">غضروف / رباط • Cartilage</span>`;
  } else if (isMuscle) {
    sysBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600/18 text-red-300 border border-red-500/35">الجهاز العضلي • Muscular</span>`;
  } else {
    sysBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border" style="background:rgba(229,222,201,0.12); color:#e5dec9; border-color:rgba(229,222,201,0.32);">الجهاز الهيكلي • Skeletal</span>`;
  }

  const sideBadge =
    ud.side === 'R'
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold border" style="background:rgba(220,38,38,0.18); color:#fca5a5; border-color:rgba(239,68,68,0.42);">أيمن • Right</span>`
      : ud.side === 'L'
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-zinc-200 border border-white/25">أيسر • Left</span>`
      : '';

  const ta2Id = (ta2Entry && ta2Entry.id) || ud.ta2 || (db && db.ta2) || '';
  const latinTerm = (ta2Entry && ta2Entry.latin) || ud.latin || (db && db.latin) || '';
  const regionName = REGION_AR[ud.region] || ud.region || 'عام';
  const savedNote = getSavedNote(mesh);

  const cards = [];

  cards.push(`
    <div class="bento-card inspector-card-anim p-4 space-y-2.5" style="animation-delay:0ms; border-color: rgba(220,38,38,0.45);">
      <div class="flex flex-wrap items-center gap-1.5">
        ${sysBadge}
        ${sideBadge}
        ${ta2Id ? `<span class="font-en px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/5 border border-white/10" style="color:var(--accent-gold-bright);">TA2 ${escapeHtml(ta2Id)}</span>` : ''}
      </div>
      <div class="space-y-1">
        <div class="flex items-start justify-between gap-2">
          <button id="btn-speak-en" title="نطق الاسم الإنجليزي" class="pro-btn p-1.5 rounded-lg shrink-0 cursor-pointer" style="color:var(--accent-gold-bright);">${SPEAKER_SVG}</button>
          <h3 class="font-en text-base font-bold leading-snug text-left flex-1" style="color: var(--text-primary);">${escapeHtml(ud.en)}</h3>
        </div>
        ${latinTerm ? `
          <div class="flex items-center justify-between gap-2">
            <button id="btn-speak-latin" title="نطق المصطلح اللاتيني" class="pro-btn px-2 py-0.5 rounded-md text-[10px] font-en font-semibold shrink-0 cursor-pointer flex items-center gap-1" style="color:var(--accent-gold-bright);">${SPEAKER_SVG}<span>Latin</span></button>
            <p class="font-en text-xs italic text-left flex-1" style="color: var(--accent-gold);">${escapeHtml(latinTerm)}</p>
          </div>
        ` : ''}
        <p class="text-sm font-bold pt-1" style="color: var(--text-primary);">${escapeHtml(ud.ar || ud.en)}</p>
      </div>
      <div class="flex items-center justify-between pt-2.5 border-t text-[11px]" style="border-color: var(--border-subtle); color: var(--text-muted);">
        <span>المنطقة: <strong style="color: var(--text-secondary);">${escapeHtml(regionName)}</strong></span>
        <button id="btn-inspector-focus" class="font-bold hover:underline cursor-pointer" style="color: var(--accent-gold-bright);">تركيز الكاميرا ⌖</button>
      </div>
    </div>
  `);

  if (db && isMuscle) {
    cards.push(makeMedicalCard('المنشأ', 'Origin', db.origin, '#ef4444', 1));
    cards.push(makeMedicalCard('المغرس', 'Insertion', db.insertion, '#f97316', 2));
    cards.push(makeMedicalCard('التعصيب العصبي', 'Innervation & Roots', db.nerve, '#ef4444', 3));
    cards.push(makeMedicalCard('التروية الدموية', 'Blood Supply', db.blood, '#ec4899', 4));
    cards.push(makeMedicalCard('الوظيفة الحركية', 'Action', db.action, '#34d399', 5));
    cards.push(makeClinicalCard(db.clinical, 6));
  } else if (db && !isMuscle) {
    cards.push(makeMedicalCard('نوع العظمة', 'Classification', db.type, '#e5dec9', 1));
    cards.push(makeMedicalCard('المفاصل المرتبطة', 'Articulations', db.articulations, '#38bdf8', 2));
    cards.push(makeMedicalCard('أهم المعالم التشريحية', 'Landmarks', db.landmarks, '#ef4444', 3));
    cards.push(makeMedicalCard('أهم العضلات المرتبطة', 'Muscle Attachments', db.attachments, '#ef4444', 4));
    cards.push(makeClinicalCard(db.clinical, 5));
  } else {
    cards.push(`
      <div class="bento-card inspector-card-anim p-3.5 space-y-2" style="animation-delay:45ms;">
        <div class="text-xs font-bold" style="color: var(--accent-gold-bright);">بيانات التركيب التشريحي (Z-Anatomy)</div>
        <p class="text-xs leading-relaxed" style="color: var(--text-secondary);">
          الاسم القياسي: <span class="font-en font-semibold" style="color:var(--text-primary);">${escapeHtml(ud.rawName || ud.en)}</span>
        </p>
        ${ta2Entry ? `
          <div class="pt-2 border-t space-y-1 text-xs" style="border-color: var(--border-subtle);">
            <div class="font-bold text-emerald-400">موثق في Terminologia Anatomica 2</div>
            ${ta2Entry.fr ? `<div><span class="text-zinc-400">Français:</span> <span class="font-en">${escapeHtml(ta2Entry.fr)}</span></div>` : ''}
            ${ta2Entry.es ? `<div><span class="text-zinc-400">Español:</span> <span class="font-en">${escapeHtml(ta2Entry.es)}</span></div>` : ''}
          </div>
        ` : ''}
      </div>
    `);
  }

  cards.push(`
    <div class="bento-card inspector-card-anim p-3.5 space-y-2" style="animation-delay:${cards.length * 42}ms; border-color: rgba(255,255,255,0.16);">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5 text-xs font-bold text-white">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
          <span>ملاحظتي على هذا التركيب</span>
        </div>
        <span id="lab-note-status" class="text-[10px] text-emerald-400 font-bold opacity-0 transition-opacity">تم الحفظ ✓</span>
      </div>
      <textarea id="lab-note-input" rows="3" placeholder="اكتب تنبيهات الدكتور أو علامات التمييز في المشرحة (يُحفظ تلقائياً)..."
                class="w-full p-2.5 text-xs rounded-xl border outline-none resize-y focus:border-red-500/70"
                style="background: var(--bg-elevated); border-color: var(--border-subtle); color: var(--text-primary);">${escapeHtml(savedNote)}</textarea>
    </div>
  `);

  detailsEl.innerHTML = cards.join('');

  document.getElementById('btn-inspector-focus')?.addEventListener('click', () => engine.focusOnMesh(mesh));
  document.getElementById('btn-speak-en')?.addEventListener('click', () => speakMedicalTerm(ud.en));
  document.getElementById('btn-speak-latin')?.addEventListener('click', () => speakMedicalTerm(latinTerm));

  const noteInput = document.getElementById('lab-note-input');
  const noteStatus = document.getElementById('lab-note-status');
  let noteTimer = null;
  noteInput?.addEventListener('input', (e) => {
    saveNote(mesh, e.target.value);
    noteStatus.style.opacity = '1';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { noteStatus.style.opacity = '0'; }, 1400);
  });
}

function makeMedicalCard(titleAr, titleEn, bodyText, dotColor, idx) {
  return `
    <div class="bento-card inspector-card-anim p-3.5 space-y-1.5" style="animation-delay:${idx * 42}ms;">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${dotColor};"></span>
          <span class="text-xs font-bold" style="color: var(--text-primary);">${titleAr}</span>
        </div>
        <span class="font-en text-[9px] font-bold uppercase tracking-widest" style="color: var(--text-muted);">${titleEn}</span>
      </div>
      <p class="font-en text-xs leading-relaxed text-left" style="color: var(--text-secondary);">${escapeHtml(bodyText)}</p>
    </div>
  `;
}

function makeClinicalCard(clinicalText, idx) {
  return `
    <div class="inspector-card-anim rounded-2xl p-3.5 space-y-1.5 border"
         style="animation-delay:${idx * 42}ms; background: linear-gradient(180deg, rgba(220,38,38,0.12) 0%, rgba(127,29,29,0.08) 100%); border-color: rgba(239,68,68,0.34);">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5 text-xs font-bold text-red-400">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
          <span>ملاحظة سريرية للامتحانات</span>
        </div>
        <span class="font-en text-[9px] font-bold tracking-widest text-red-400/80">CLINICAL PEARL</span>
      </div>
      <p class="text-xs leading-relaxed" style="color: var(--text-primary);">${escapeHtml(clinicalText)}</p>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// CATEGORIZED COLLAPSIBLE TREE STRUCTURE LIST
// ---------------------------------------------------------------------------
function renderStructureList() {
  const listEl = document.getElementById('structure-list');
  const q = state.filters.search.trim().toLowerCase();
  const sysF = state.filters.system;
  const regF = state.filters.region;

  const filtered = state.allMeshes.filter(m => {
    const ud = m.userData;
    if (sysF !== 'all' && ud.system !== sysF) return false;
    if (regF !== 'all' && ud.region !== regF) return false;
    if (q) {
      const hay = `${ud.en} ${ud.ar} ${ud.latin} ${ud.ta2} ${ud.rawName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById('structure-count').textContent = `${filtered.length} / ${state.allMeshes.length}`;

  const tree = new Map();
  for (const r of REGION_ORDER) tree.set(r, { muscles: [], bones: [], cartilage: [] });

  for (let i = 0; i < filtered.length; i++) {
    const m = filtered[i];
    const ud = m.userData;
    const reg = tree.has(ud.region) ? ud.region : 'Thorax';
    const bucket = tree.get(reg);
    if (ud.tissueType === 'cartilage' || ud.tissueType === 'ligament') bucket.cartilage.push(m);
    else if (ud.system === 'muscular') bucket.muscles.push(m);
    else bucket.bones.push(m);
  }

  const frag = document.createDocumentFragment();
  const autoOpen = q.length > 0 || regF !== 'all';

  for (const [regionKey, groups] of tree.entries()) {
    const totalInRegion = groups.muscles.length + groups.bones.length + groups.cartilage.length;
    if (totalInRegion === 0) continue;

    const regionDetails = document.createElement('details');
    regionDetails.className = 'anat-tree-group rounded-xl border mb-1.5 overflow-hidden';
    regionDetails.style.borderColor = 'var(--border-subtle)';
    regionDetails.style.background = 'var(--bg-elevated)';
    if (autoOpen) regionDetails.open = true;

    const summary = document.createElement('summary');
    summary.className = 'px-3 py-2 flex items-center justify-between text-xs font-bold hover:bg-white/5';
    summary.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="tree-chevron inline-block text-[10px]" style="color:var(--accent-gold-bright);">▸</span>
        <span>${REGION_AR[regionKey] || regionKey}</span>
      </div>
      <span class="font-en tabular-nums text-[10px] px-1.5 py-0.5 rounded-md bg-white/5 text-zinc-400">${totalInRegion}</span>
    `;
    regionDetails.appendChild(summary);

    const body = document.createElement('div');
    body.className = 'px-1.5 pb-1.5 space-y-1 border-t pt-1';
    body.style.borderColor = 'var(--border-subtle)';

    const subDefs = [
      { label: 'العضلات والأوتار', dot: '#ef4444', items: groups.muscles },
      { label: 'العظام',           dot: '#e5dec9', items: groups.bones },
      { label: 'الغضاريف والأربطة', dot: '#ffffff', items: groups.cartilage }
    ];

    for (const sub of subDefs) {
      if (sub.items.length === 0) continue;
      sub.items.sort((a, b) => {
        const aDb = a.userData.dbKey ? 0 : 1;
        const bDb = b.userData.dbKey ? 0 : 1;
        if (aDb !== bDb) return aDb - bDb;
        return a.userData.en.localeCompare(b.userData.en);
      });

      const subDet = document.createElement('details');
      subDet.className = 'anat-tree-group rounded-lg';
      if (autoOpen || subDefs.filter(s => s.items.length > 0).length === 1) subDet.open = true;

      const subSum = document.createElement('summary');
      subSum.className = 'px-2 py-1.5 flex items-center justify-between text-[11px] font-semibold rounded-lg hover:bg-white/5';
      subSum.style.color = 'var(--text-secondary)';
      subSum.innerHTML = `
        <div class="flex items-center gap-1.5">
          <span class="tree-chevron inline-block text-[9px]">▸</span>
          <span class="w-1.5 h-1.5 rounded-full" style="background:${sub.dot};"></span>
          <span>${sub.label}</span>
        </div>
        <span class="font-en tabular-nums text-[10px] opacity-65">${sub.items.length}</span>
      `;
      subDet.appendChild(subSum);

      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'space-y-0.5 pr-2 pt-0.5';

      const limit = q ? 100 : 40;
      for (const mesh of sub.items.slice(0, limit)) {
        itemsWrap.appendChild(createStructureButton(mesh));
      }
      if (sub.items.length > limit) {
        const moreBtn = document.createElement('button');
        moreBtn.className = 'w-full py-1 text-[10px] font-bold hover:underline cursor-pointer';
        moreBtn.style.color = 'var(--accent-gold-bright)';
        moreBtn.textContent = `عرض الباقي (${sub.items.length - limit}+)`;
        moreBtn.addEventListener('click', () => {
          moreBtn.remove();
          const moreFrag = document.createDocumentFragment();
          for (const mesh of sub.items.slice(limit)) {
            moreFrag.appendChild(createStructureButton(mesh));
          }
          itemsWrap.appendChild(moreFrag);
        });
        itemsWrap.appendChild(moreBtn);
      }

      subDet.appendChild(itemsWrap);
      body.appendChild(subDet);
    }

    regionDetails.appendChild(body);
    frag.appendChild(regionDetails);
  }

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'text-center text-xs py-8 text-zinc-500';
    empty.textContent = 'لا توجد تراكيب مطابقة للبحث';
    frag.appendChild(empty);
  }

  listEl.innerHTML = '';
  listEl.appendChild(frag);
}

function createStructureButton(mesh) {
  const ud = mesh.userData;
  const btn = document.createElement('button');
  btn.dataset.meshId = ud.id;
  btn.className = `structure-item w-full text-right px-2 py-1.5 rounded-lg flex items-center justify-between gap-1.5 cursor-pointer ${state.selectedMesh === mesh ? 'active' : ''}`;

  const dotColor = getDotColorForMesh(ud);
  const isHidden = hiddenSet.has(mesh);
  const hasNote = !!getSavedNote(mesh);

  btn.innerHTML = `
    <div class="flex items-center gap-2 min-w-0">
      <span class="item-dot w-1.5 h-1.5 rounded-full shrink-0" style="background:${dotColor}; opacity:${isHidden ? 0.25 : 1};"></span>
      <div class="min-w-0">
        <div class="item-en font-en text-[11px] font-semibold truncate text-left ${isHidden ? 'line-through opacity-45' : ''}" style="color: var(--text-primary);">${escapeHtml(ud.en)}</div>
        <div class="item-ar text-[10px] truncate ${isHidden ? 'opacity-45' : ''}" style="color: var(--text-muted);">${escapeHtml(ud.ar || ud.latin || '')}</div>
      </div>
    </div>
    <div class="flex items-center gap-1 shrink-0">
      ${hasNote ? `<span title="توجد ملاحظة محفوظة" class="w-1.5 h-1.5 rounded-full bg-red-400"></span>` : ''}
      ${ud.ta2 ? `<span class="font-en text-[9px] px-1 py-0.5 rounded bg-white/5" style="color: var(--text-muted);">${escapeHtml(ud.ta2)}</span>` : ''}
    </div>
  `;

  btn.addEventListener('click', () => {
    if (hiddenSet.has(mesh)) {
      hiddenSet.delete(mesh);
      const idx = state.hiddenStack.indexOf(mesh);
      if (idx !== -1) state.hiddenStack.splice(idx, 1);
      mesh.visible = true;
      syncSingleListButton(mesh);
    }
    if (state.unilateralHiddenSet.has(mesh)) {
      state.unilateralHiddenSet.delete(mesh);
      mesh.visible = true;
    }
    selectStructure(mesh, true);
    if (window.innerWidth < 1024) document.getElementById('left-drawer').classList.remove('open');
  });
  return btn;
}

function highlightListItem(meshId) {
  document.querySelectorAll('.structure-item.active').forEach(el => el.classList.remove('active'));
  if (meshId) {
    const target = document.querySelector(`.structure-item[data-mesh-id="${CSS.escape(meshId)}"]`);
    if (target) target.classList.add('active');
  }
}

// ---------------------------------------------------------------------------
// PRE-LAB REGIONAL PRESETS & CHECKLIST
// ---------------------------------------------------------------------------
function initPrelabPanel() {
  const container = document.getElementById('prelab-presets-list');
  container.innerHTML = '';
  for (const p of PRELAB_PRESETS) {
    const btn = document.createElement('button');
    btn.dataset.prelabId = p.id;
    btn.className = 'prelab-preset-btn pro-btn text-right p-2.5 rounded-xl cursor-pointer';
    btn.innerHTML = `
      <div class="text-[11px] font-bold" style="color: var(--text-primary);">${p.titleAr}</div>
      <div class="font-en text-[10px]" style="color: var(--text-muted);">${p.titleEn}</div>
    `;
    btn.addEventListener('click', () => activatePrelabPreset(p));
    container.appendChild(btn);
  }
}

function activatePrelabPreset(preset) {
  state.activePrelabId = preset.id;
  state.prelabChecked.clear();
  state.isolatedMesh = null;
  state.neighborsSet = null;
  state.fadedMode = false;

  const set = new Set();
  for (let i = 0; i < state.allMeshes.length; i++) {
    const m = state.allMeshes[i];
    const c = m.userData.worldCenter || engine.getMeshWorldBox(m).getCenter(new THREE.Vector3());
    const inY = c.y >= preset.yRange[0] && c.y <= preset.yRange[1];
    const inReg = preset.regions.includes(m.userData.region);
    const inChecklist = preset.checklist.includes(m.userData.dbKey);
    if (inChecklist || (inY && inReg)) set.add(m);
  }

  state.prelabSet = set.size > 0 ? set : null;
  refreshAllMaterialsAndVisibility();
  engine.animateCameraTo(new THREE.Vector3(...preset.camPos), new THREE.Vector3(...preset.camTarget), 650);

  document.querySelectorAll('.prelab-preset-btn').forEach(b => {
    b.classList.toggle('tool-pill-active-gold', b.dataset.prelabId === preset.id);
  });

  renderPrelabChecklist(preset);
  showToast(`تم عزل منطقة: ${preset.titleAr} (${set.size} تركيب)`, 'success');
}

function renderPrelabChecklist(preset) {
  const wrap = document.getElementById('prelab-checklist-wrap');
  const list = document.getElementById('prelab-checklist');
  const title = document.getElementById('prelab-active-title');
  const prog = document.getElementById('prelab-progress');
  const progBar = document.getElementById('prelab-progress-bar');

  wrap.classList.remove('hidden');
  title.textContent = `قائمة الفحص: ${preset.titleAr}`;
  const done = state.prelabChecked.size;
  const total = preset.checklist.length;
  prog.textContent = `${done}/${total}`;
  progBar.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
  list.innerHTML = '';

  for (const key of preset.checklist) {
    const db = ANATOMY_DB[key];
    if (!db) continue;
    const checked = state.prelabChecked.has(key);

    const row = document.createElement('div');
    row.className = 'flex items-center justify-between gap-2 p-2 rounded-xl border transition hover:border-red-500/50 cursor-pointer';
    row.style.background = checked ? 'rgba(16,185,129,0.1)' : 'var(--bg-elevated)';
    row.style.borderColor = checked ? 'rgba(16,185,129,0.38)' : 'var(--border-subtle)';

    row.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <input type="checkbox" ${checked ? 'checked' : ''} class="accent-emerald-500 w-3.5 h-3.5 cursor-pointer shrink-0" />
        <div class="min-w-0">
          <div class="font-en text-[11px] font-bold truncate text-left ${checked ? 'line-through text-emerald-300' : ''}">${escapeHtml(db.en)}</div>
          <div class="text-[10px] truncate" style="color: var(--text-muted);">${escapeHtml(db.ar)}</div>
        </div>
      </div>
      <span class="text-[10px] shrink-0" style="color:var(--accent-gold-bright);">⌖</span>
    `;

    const cb = row.querySelector('input');
    cb.addEventListener('click', (e) => {
      e.stopPropagation();
      if (cb.checked) state.prelabChecked.add(key);
      else state.prelabChecked.delete(key);
      renderPrelabChecklist(preset);
    });

    row.addEventListener('click', () => {
      const targetMesh =
        state.allMeshes.find(m => m.userData.dbKey === key && m.visible) ||
        state.allMeshes.find(m => m.userData.dbKey === key);
      if (targetMesh) {
        if (hiddenSet.has(targetMesh)) {
          hiddenSet.delete(targetMesh);
          const idx = state.hiddenStack.indexOf(targetMesh);
          if (idx !== -1) state.hiddenStack.splice(idx, 1);
          targetMesh.visible = true;
          syncSingleListButton(targetMesh);
        }
        selectStructure(targetMesh, true);
        state.prelabChecked.add(key);
        renderPrelabChecklist(preset);
      } else {
        showToast('التركيب غير ظاهر حالياً — اضغط إظهار الكل', 'info');
      }
    });

    list.appendChild(row);
  }
}

function exitPrelabPreset() {
  state.prelabSet = null;
  state.activePrelabId = null;
  document.getElementById('prelab-checklist-wrap').classList.add('hidden');
  document.querySelectorAll('.prelab-preset-btn').forEach(b => b.classList.remove('tool-pill-active-gold'));
  refreshAllMaterialsAndVisibility();
  engine.setCameraView('reset');
}

// ---------------------------------------------------------------------------
// 3D OSPE PIN SPOTTER & QUIZ ENGINE
// ---------------------------------------------------------------------------
let quizTimerInterval = null;
let quizTimeRemaining = 45;
let quizTimeTotal = 45;

function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function updateTimerVisuals() {
  const disp = document.getElementById('quiz-timer-display');
  const bar = document.getElementById('quiz-timer-bar');
  const mins = String(Math.floor(quizTimeRemaining / 60)).padStart(2, '0');
  const secs = String(quizTimeRemaining % 60).padStart(2, '0');
  disp.textContent = `${mins}:${secs}`;
  const pct = Math.max(0, (quizTimeRemaining / Math.max(quizTimeTotal, 1)) * 100);
  bar.style.width = `${pct}%`;
  const urgent = quizTimeRemaining <= 10;
  bar.style.background = urgent ? '#ff2a4b' : '#ffffff';
  disp.className = urgent
    ? 'font-en tabular-nums px-2 py-0.5 rounded-lg bg-red-600/30 text-red-300 border border-red-500/60 animate-pulse'
    : 'font-en tabular-nums px-2 py-0.5 rounded-lg bg-red-600/20 text-red-200 border border-red-500/45';
}

function startQuizTimer() {
  stopQuizTimer();
  const dur = Number(document.getElementById('quiz-timer-select').value);
  const disp = document.getElementById('quiz-timer-display');
  const bar = document.getElementById('quiz-timer-bar');

  if (!dur || dur <= 0) {
    disp.textContent = '∞';
    bar.style.width = '100%';
    bar.style.background = '#dc2626';
    return;
  }

  quizTimeTotal = dur;
  quizTimeRemaining = dur;
  updateTimerVisuals();

  quizTimerInterval = setInterval(() => {
    quizTimeRemaining--;
    updateTimerVisuals();
    if (quizTimeRemaining <= 0) {
      stopQuizTimer();
      if (state.quiz.mode === 'pin_spotter') {
        revealPinAnswer(true);
      } else if (!state.quiz.answered) {
        state.quiz.answered = true;
        const targetMeshes = state.allMeshes.filter(m => m.userData.dbKey === state.quiz.currentTargetKey);
        const ctx = getHighlightContext();
        targetMeshes.forEach(m => { m.userData.quizFlash = 'correct'; engine.syncMeshMaterial(m, ctx); });
        if (targetMeshes[0]) engine.focusOnMesh(targetMeshes[0]);
        engine.requestRender();
        const fb = document.getElementById('quiz-feedback');
        fb.classList.remove('hidden');
        fb.className = 'text-xs font-bold px-3 py-2 rounded-xl border bg-amber-500/15 border-amber-500/45 text-amber-200';
        fb.textContent = 'انتهى وقت المحطة! الإجابة الصحيحة موضحة باللون الأخضر.';
      }
    }
  }, 1000);
}

function getQuizPool() {
  const keys = new Set();
  for (let i = 0; i < state.allMeshes.length; i++) {
    const k = state.allMeshes[i].userData.dbKey;
    if (k && ANATOMY_DB[k]) keys.add(k);
  }
  return Array.from(keys);
}

function clearQuizFlashes() {
  for (let i = 0; i < state.allMeshes.length; i++) state.allMeshes[i].userData.quizFlash = null;
}

function updateQuizScoreUI() {
  document.getElementById('quiz-score').textContent = state.quiz.score;
  document.getElementById('quiz-streak').textContent = state.quiz.streak;
}

function startQuiz() {
  const pool = getQuizPool();
  if (pool.length < 3) {
    showToast('لا توجد تراكيب كافية للاختبار بعد', 'error');
    return;
  }
  setScalpelMode(false);
  state.isolatedMesh = null;
  state.neighborsSet = null;
  state.prelabSet = null;
  state.fadedMode = false;
  state.hiddenStack = [];
  hiddenSet.clear();
  state.unilateralHiddenSet.clear();
  state.unilateralMode = 0;
  state.selectedMesh = null;
  state.layers.muscularVisible = true;
  state.layers.skeletalVisible = true;
  state.layers.muscularOpacity = 1.0;
  state.layers.skeletalOpacity = 1.0;
  syncLayerControlsUI();

  state.quiz.active = true;
  state.quiz.score = 0;
  state.quiz.streak = 0;
  openAnimatedPanel(document.getElementById('quiz-hud'), 'center');
  updateQuizScoreUI();
  nextQuizQuestion();
}

function stopQuiz() {
  state.quiz.active = false;
  stopQuizTimer();
  engine.hidePin();
  clearQuizFlashes();
  closeAnimatedPanel(document.getElementById('quiz-hud'), 'center');
  refreshAllMaterialsAndVisibility();
}

function nextQuizQuestion() {
  clearQuizFlashes();
  engine.hidePin();
  state.quiz.answered = false;
  document.getElementById('quiz-feedback').classList.add('hidden');

  const mode = document.getElementById('quiz-mode-select').value;
  state.quiz.mode = mode;

  let pool = getQuizPool();
  if (mode === 'clinical') {
    const muscles = pool.filter(k => ANATOMY_DB[k].system === 'muscular');
    if (muscles.length > 0) pool = muscles;
  }

  const choices = pool.filter(k => k !== state.quiz.currentTargetKey);
  const targetKey = choices[Math.floor(Math.random() * choices.length)] || pool[0];
  state.quiz.currentTargetKey = targetKey;
  const db = ANATOMY_DB[targetKey];

  state.layers.muscularOpacity = db.system === 'skeletal' ? 0.16 : 1.0;
  syncLayerControlsUI();
  refreshAllMaterialsAndVisibility();

  const qBox = document.getElementById('quiz-question-box');
  const pinControls = document.getElementById('quiz-pin-controls');
  const pinRevealBtn = document.getElementById('btn-pin-reveal');
  const pinCard = document.getElementById('quiz-pin-answer-card');
  const pinGrade = document.getElementById('quiz-pin-grade-row');

  if (mode === 'pin_spotter') {
    pinControls.classList.remove('hidden');
    pinRevealBtn.classList.remove('hidden');
    pinCard.classList.add('hidden');
    pinGrade.classList.add('hidden');

    const targetMeshes = state.allMeshes.filter(m => m.userData.dbKey === targetKey);
    const chosenMesh = targetMeshes[Math.floor(Math.random() * targetMeshes.length)];
    state.quiz.currentPinnedMesh = chosenMesh;
    if (chosenMesh) engine.placeAnimatedPinOnMesh(chosenMesh);

    qBox.innerHTML = `
      <div class="text-xs mb-1" style="color:var(--accent-gold-bright);">محطة دبابيس OSPE — افحص الدبوس المغروس وأجب:</div>
      <ol class="list-decimal list-inside text-xs space-y-0.5 text-zinc-200 font-semibold">
        <li>ما اسم التركيب المغروس فيه الدبوس؟ (Identify)</li>
        <li>${db.system === 'muscular' ? 'ما هو تعصيبه العصبي (Innervation) ووظيفته (Action)؟' : 'ما هي أهم معالمه التشريحية ومفاصله؟'}</li>
      </ol>
    `;
  } else if (mode === 'identify') {
    pinControls.classList.add('hidden');
    qBox.innerHTML = `
      <div class="text-xs mb-1" style="color:var(--accent-gold-bright);">اضغط على الموقع الصحيح فوق النموذج ثلاثي الأبعاد:</div>
      <div class="font-en text-base text-white text-left">${escapeHtml(db.en)}</div>
      <div class="text-xs text-zinc-300 mt-0.5">${escapeHtml(db.ar)}</div>
    `;
  } else {
    pinControls.classList.add('hidden');
    qBox.innerHTML = `
      <div class="text-xs mb-1" style="color:var(--accent-gold-bright);">أي عضلة تنطبق عليها هذه المواصفات؟ اضغط عليها في النموذج:</div>
      <div class="text-xs leading-relaxed mt-1">
        <div><strong class="text-red-400">التعصيب (Nerve):</strong> <span class="font-en text-white">${escapeHtml(db.nerve)}</span></div>
        <div class="mt-1"><strong class="text-emerald-400">الوظيفة (Action):</strong> <span class="font-en text-zinc-200">${escapeHtml(db.action)}</span></div>
      </div>
    `;
  }

  startQuizTimer();
}

function revealPinAnswer(timedOut = false) {
  stopQuizTimer();
  const db = ANATOMY_DB[state.quiz.currentTargetKey];
  if (!db) return;

  document.getElementById('btn-pin-reveal').classList.add('hidden');
  const card = document.getElementById('quiz-pin-answer-card');
  const grade = document.getElementById('quiz-pin-grade-row');
  card.classList.remove('hidden');
  grade.classList.remove('hidden');

  if (state.quiz.currentPinnedMesh) {
    state.quiz.currentPinnedMesh.userData.quizFlash = 'correct';
    engine.syncMeshMaterial(state.quiz.currentPinnedMesh, getHighlightContext());
    engine.requestRender();
    renderInspector(state.quiz.currentPinnedMesh);
  }

  card.innerHTML = `
    ${timedOut ? `<div class="text-amber-300 font-bold mb-1">انتهى الوقت — الإجابة النموذجية:</div>` : ''}
    <div class="font-en text-sm font-bold text-emerald-300 text-left">${escapeHtml(db.en)} <span class="text-xs italic" style="color:var(--accent-gold-bright);">(${escapeHtml(db.latin)})</span></div>
    <div class="font-bold text-white">${escapeHtml(db.ar)}</div>
    ${db.system === 'muscular' ? `
      <div class="pt-1 border-t border-white/10 space-y-0.5 text-[11px]">
        <div><strong style="color:var(--accent-gold-bright);">التعصيب:</strong> <span class="font-en text-zinc-200">${escapeHtml(db.nerve)}</span></div>
        <div><strong class="text-emerald-400">الوظيفة:</strong> <span class="font-en text-zinc-200">${escapeHtml(db.action)}</span></div>
      </div>
    ` : `
      <div class="pt-1 border-t border-white/10 text-[11px]">
        <div><strong class="text-red-300">المعالم:</strong> <span class="font-en text-zinc-200">${escapeHtml(db.landmarks)}</span></div>
      </div>
    `}
  `;
}

function handleQuizClick(clickedMesh) {
  if (state.quiz.answered) return;
  state.quiz.answered = true;
  stopQuizTimer();

  const targetKey = state.quiz.currentTargetKey;
  const targetDb = ANATOMY_DB[targetKey];
  const fbEl = document.getElementById('quiz-feedback');
  fbEl.classList.remove('hidden');
  const ctx = getHighlightContext();

  if (clickedMesh.userData.dbKey === targetKey) {
    state.quiz.score += 10;
    state.quiz.streak += 1;
    clickedMesh.userData.quizFlash = 'correct';
    engine.syncMeshMaterial(clickedMesh, ctx);
    fbEl.className = 'text-xs font-bold px-3 py-2 rounded-xl border bg-emerald-500/15 border-emerald-500/45 text-emerald-300';
    fbEl.innerHTML = `إجابة صحيحة — <span class="font-en">${escapeHtml(targetDb.en)}</span> (${escapeHtml(targetDb.ar)})`;
    renderInspector(clickedMesh);
  } else {
    state.quiz.streak = 0;
    clickedMesh.userData.quizFlash = 'wrong';
    engine.syncMeshMaterial(clickedMesh, ctx);
    const correctMeshes = state.allMeshes.filter(m => m.userData.dbKey === targetKey);
    correctMeshes.forEach(m => { m.userData.quizFlash = 'correct'; engine.syncMeshMaterial(m, ctx); });
    if (correctMeshes[0]) {
      engine.focusOnMesh(correctMeshes[0]);
      renderInspector(correctMeshes[0]);
    }
    fbEl.className = 'text-xs font-bold px-3 py-2 rounded-xl border bg-red-500/15 border-red-500/45 text-red-300';
    fbEl.innerHTML = `اخترت <span class="font-en">${escapeHtml(clickedMesh.userData.en)}</span> — الإجابة الصحيحة بالأخضر: <span class="font-en text-emerald-300">${escapeHtml(targetDb.en)}</span>`;
  }

  updateQuizScoreUI();
  engine.requestRender();
}

// ---------------------------------------------------------------------------
// MODEL LOADING (DUAL-PATH AUTO-RESOLVER + MANUAL IMPORT)
// ---------------------------------------------------------------------------
function inferRegionFromPosition(mesh) {
  const c = mesh.userData.worldCenter || engine.getMeshWorldBox(mesh).getCenter(new THREE.Vector3());
  if (c.y >= 1.46) return 'Head & Neck';
  if (Math.abs(c.x) >= 0.175 && c.y >= 0.72) return 'Upper Limb';
  if (c.y < 0.96) return 'Lower Limb';
  if (c.z < -0.03) return 'Back';
  if (c.y >= 1.18) return 'Thorax';
  return 'Abdomen';
}

function enrichMeshesWithTA2() {
  for (let i = 0; i < state.allMeshes.length; i++) {
    const ud = state.allMeshes[i].userData;
    const hit = lookupTA2(ud.rawName || ud.en, state.ta2Dict);
    if (hit) {
      ud.ta2Entry = hit;
      ud.ta2 = hit.id;
      if (!ud.latin) ud.latin = hit.latin;
    }
  }
}

function loadTA2FromText(text) {
  const loaded = parseTA2Csv(text, state.ta2Dict);
  state.ta2Count = loaded;
  document.getElementById('ta2-badge-text').textContent = `TA2: ${loaded.toLocaleString('en-US')} مصطلح`;
  const statusEl = document.getElementById('csv-status-msg');
  if (statusEl) {
    statusEl.textContent = `تم تحميل ${loaded.toLocaleString('en-US')} مصطلح تشريحي بنجاح`;
    statusEl.classList.remove('hidden');
  }
  enrichMeshesWithTA2();
  renderStructureList();
  if (state.selectedMesh) renderInspector(state.selectedMesh);
}

function setSplashProgress(pct, text) {
  const bar = document.getElementById('loading-progress-bar');
  const lbl = document.getElementById('loading-text');
  const hint = document.getElementById('med26-curtain-hint');
  if (bar) bar.style.width = `${pct}%`;
  if (lbl && text) lbl.textContent = text;
  if (hint && text && !med26CurtainRevealed) {
    hint.textContent = `✦ ${text} • اضغط للتجاوز ✦`;
  }
}

function dismissSplash() {
  const overlay = document.getElementById('loading-overlay');
  if (!overlay) return;
  overlay.style.opacity = '0';
  overlay.style.transform = 'scale(1.04)';
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.style.transform = '';
  }, 460);
}

function yieldFrame() {
  return new Promise(resolve => requestAnimationFrame(resolve));
}

async function autoLoadRealAnatomy() {
  setSplashProgress(20, 'جاري فحص قاموس المصطلحات الطبية TA2...');

  for (const csvUrl of ['./TA2.csv', './models/TA2.csv']) {
    try {
      const res = await fetch(csvUrl);
      if (res.ok) {
        loadTA2FromText(await res.text());
        break;
      }
    } catch (_) {}
  }

  try {
    engine.disposeModelRoot();
    setSplashProgress(42, 'جاري تحميل الهيكل العظمي والغضاريف (1/2)...');

    const skelGltf = await engine.loadFirstAvailableGltf([
      './skeleton.glb',
      './models/skeleton.glb'
    ]);
    const skelMeshes = engine.prepareModelMeshes(skelGltf.scene, 'skeletal', state.ta2Dict);
    engine.modelRoot.add(skelGltf.scene);
    engine.normalizeModelRootTransform();
    engine.computeFastWorldBoxes(skelMeshes);

    for (let i = 0; i < skelMeshes.length; i++) {
      if (!skelMeshes[i].userData.dbKey) skelMeshes[i].userData.region = inferRegionFromPosition(skelMeshes[i]);
    }

    state.allMeshes = [...skelMeshes];
    engine.updateCachedModelBounds(state.allMeshes);
    syncLayerControlsUI();
    refreshAllMaterialsAndVisibility();
    renderStructureList();
    renderInspector(null);

    setSplashProgress(78, 'جاري تحميل جميع العضلات والأوتار (2/2)...');
    if (med26CurtainRevealed) {
      engine.playHeroEntrance();
    } else {
      pendingHeroEntrance = true;
      engine.setCameraView('anterior', 10);
    }
    dismissSplash();
    showToast('تم تحميل العظام — جاري إكمال العضلات...', 'info');
    await yieldFrame();

    const muscGltf = await engine.loadFirstAvailableGltf([
      './muscles.glb',
      './models/muscles.glb'
    ]);
    const muscMeshes = engine.prepareModelMeshes(muscGltf.scene, 'muscular', state.ta2Dict);
    engine.modelRoot.add(muscGltf.scene);
    engine.freezeStaticMatrices(muscGltf.scene);
    engine.computeFastWorldBoxes(muscMeshes);

    for (let i = 0; i < muscMeshes.length; i++) {
      if (!muscMeshes[i].userData.dbKey) muscMeshes[i].userData.region = inferRegionFromPosition(muscMeshes[i]);
    }

    state.allMeshes = [...skelMeshes, ...muscMeshes];
    engine.updateCachedModelBounds(state.allMeshes);
    refreshAllMaterialsAndVisibility();
    renderStructureList();
    showToast(`المشرحة الافتراضية جاهزة (${state.allMeshes.length} عضلة وعظمة وغضروف)`, 'success');
  } catch (err) {
    console.warn('Auto-load fallback:', err);
    state.allMeshes = [];
    syncLayerControlsUI();
    refreshAllMaterialsAndVisibility();
    renderStructureList();
    renderInspector(null);
    dismissSplash();
    triggerMed26Curtain(true);
    openAnimatedPanel(document.getElementById('import-modal'), 'modal');
    showToast('ضع skeleton.glb و muscles.glb بجانب index.html أو ارفعها هنا', 'info');
  }
}

async function loadManualGlbFiles(fileList) {
  if (!fileList || fileList.length === 0) return;
  const importMode = document.querySelector('input[name="glb-import-mode"]:checked').value;
  const overlay = document.getElementById('loading-overlay');
  overlay.classList.remove('hidden');
  overlay.style.opacity = '1';
  setSplashProgress(50, 'جاري فك ضغط وتحميل ملفات Z-Anatomy...');

  try {
    if (importMode === 'replace') engine.disposeModelRoot();

    const newMeshes = [];
    for (const file of Array.from(fileList)) {
      const url = URL.createObjectURL(file);
      const forcedSys = /skel|bone/i.test(file.name) ? 'skeletal' : /musc/i.test(file.name) ? 'muscular' : null;
      try {
        const gltf = await engine.loadGltfUrl(url);
        newMeshes.push(...engine.prepareModelMeshes(gltf.scene, forcedSys, state.ta2Dict));
        engine.modelRoot.add(gltf.scene);
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    if (importMode === 'replace') engine.normalizeModelRootTransform();
    else engine.freezeStaticMatrices(engine.modelRoot);

    state.selectedMesh = null;
    state.hoveredMesh = null;
    state.isolatedMesh = null;
    state.neighborsSet = null;
    state.prelabSet = null;
    state.hiddenStack = [];
    hiddenSet.clear();
    state.unilateralHiddenSet.clear();
    state.unilateralMode = 0;
    state.fadedMode = false;

    const allImp = [];
    engine.modelRoot.traverse(c => { if (c.isMesh && c.userData && c.userData.id) allImp.push(c); });
    state.allMeshes = allImp;
    engine.computeFastWorldBoxes(state.allMeshes);
    engine.updateCachedModelBounds(state.allMeshes);
    for (let i = 0; i < state.allMeshes.length; i++) {
      if (!state.allMeshes[i].userData.dbKey) state.allMeshes[i].userData.region = inferRegionFromPosition(state.allMeshes[i]);
    }

    closeAnimatedPanel(document.getElementById('import-modal'), 'modal');
    refreshAllMaterialsAndVisibility();
    renderStructureList();
    renderInspector(null);
    engine.playHeroEntrance();
    showToast(`تم استيراد ${newMeshes.length} مجسم تشريحي بنجاح`, 'success');
  } catch (err) {
    console.error('GLB Load Error:', err);
    showToast('تعذر تحميل الملف — تأكد من صلاحية ملف .glb', 'error');
  } finally {
    setSplashProgress(100);
    dismissSplash();
  }
}

// ---------------------------------------------------------------------------
// UI EVENT WIRING & KEYBOARD SHORTCUTS
// ---------------------------------------------------------------------------
function syncLayerControlsUI() {
  document.getElementById('toggle-muscles').checked = state.layers.muscularVisible;
  document.getElementById('toggle-bones').checked = state.layers.skeletalVisible;
  const mPct = Math.round(state.layers.muscularOpacity * 100);
  const bPct = Math.round(state.layers.skeletalOpacity * 100);
  document.getElementById('slider-muscle-opacity').value = mPct;
  document.getElementById('val-muscle-opacity').textContent = `${mPct}%`;
  document.getElementById('slider-bone-opacity').value = bPct;
  document.getElementById('val-bone-opacity').textContent = `${bPct}%`;
}

// Drawers & Zen Mode
document.getElementById('btn-toggle-left').addEventListener('click', () => {
  if (state.zenMode) { state.zenMode = false; document.body.classList.remove('zen-mode'); }
  const el = document.getElementById('left-drawer');
  if (window.innerWidth < 1024) {
    el.classList.toggle('open');
    document.getElementById('right-inspector').classList.remove('open');
  } else {
    el.classList.toggle('collapsed');
    setTimeout(engine.handleResize, 390);
  }
});

document.getElementById('btn-toggle-right').addEventListener('click', () => {
  if (state.zenMode) { state.zenMode = false; document.body.classList.remove('zen-mode'); }
  const el = document.getElementById('right-inspector');
  if (window.innerWidth < 1024) {
    el.classList.toggle('open');
    document.getElementById('left-drawer').classList.remove('open');
  } else {
    el.classList.toggle('collapsed');
    setTimeout(engine.handleResize, 390);
  }
});

document.getElementById('btn-close-inspector-mobile').addEventListener('click', () => {
  document.getElementById('right-inspector').classList.remove('open');
});

document.getElementById('btn-zen-mode').addEventListener('click', () => {
  state.zenMode = !state.zenMode;
  document.body.classList.toggle('zen-mode', state.zenMode);
  document.getElementById('btn-zen-mode').classList.toggle('tool-pill-active-gold', state.zenMode);
  document.getElementById('left-drawer').classList.remove('open');
  document.getElementById('right-inspector').classList.remove('open');
  setTimeout(engine.handleResize, 390);
});

// Settings Dropdown (Animated)
const settingsDropdown = document.getElementById('settings-dropdown');
document.getElementById('btn-settings-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleAnimatedPanel(settingsDropdown, 'side');
});
document.addEventListener('click', (e) => {
  if (!settingsDropdown.classList.contains('hidden') && !settingsDropdown.contains(e.target) && !e.target.closest('#btn-settings-menu')) {
    closeAnimatedPanel(settingsDropdown, 'side');
  }
});

// Quality Selector
document.getElementById('quality-mode-select').addEventListener('change', (e) => {
  engine.setQualityMode(e.target.value);
  const labels = { auto: 'الوضع التلقائي', fast: 'أداء أقصى (خفيف)', high: 'دقة فائقة' };
  showToast(`جودة الأداء: ${labels[e.target.value]}`, 'info');
});

// Toggle 3D White Lines & Animated Stage Backdrop
let studioFxEnabled = true;
document.getElementById('btn-toggle-3d-lines')?.addEventListener('click', () => {
  studioFxEnabled = !studioFxEnabled;
  engine.setStudioLinesVisible(studioFxEnabled);
  const bg = document.getElementById('stage-animated-bg');
  if (bg) bg.classList.toggle('bg-paused', !studioFxEnabled);
  const b = document.getElementById('badge-3d-lines');
  if (b) {
    b.textContent = studioFxEnabled ? 'ON' : 'OFF';
    b.className = studioFxEnabled
      ? 'font-en text-[10px] px-1.5 py-0.5 rounded bg-red-600/25 text-red-300 border border-red-500/40'
      : 'font-en text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-400 border border-white/15';
  }
  showToast(studioFxEnabled ? 'تم تفعيل الخطوط البيضاء 3D والخلفية المتحركة' : 'تم إيقاف الخطوط البيضاء 3D وحركة الخلفية', 'info');
});

// Theme Switcher
document.getElementById('btn-theme').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  const isDark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  engine.setThemeBackground(isDark);
  document.getElementById('icon-sun').classList.toggle('hidden', isDark);
  document.getElementById('icon-moon').classList.toggle('hidden', !isDark);
});

// Cadaver Tone Toggle
document.getElementById('btn-cadaver-mode').addEventListener('click', () => {
  state.cadaverMode = !state.cadaverMode;
  engine.setCadaverMode(state.cadaverMode);
  const ctx = getHighlightContext();
  if (state.selectedMesh) engine.syncMeshMaterial(state.selectedMesh, ctx);
  if (state.hoveredMesh) engine.syncMeshMaterial(state.hoveredMesh, ctx);

  document.getElementById('btn-cadaver-mode').classList.toggle('tool-pill-active-gold', state.cadaverMode);
  document.getElementById('cadaver-dot').style.background = state.cadaverMode ? '#9c8b7a' : '#ef4444';
  document.getElementById('cadaver-label').textContent = state.cadaverMode ? 'وضع الفورمالين ✓' : 'نمط المشرحة';
  showToast(state.cadaverMode ? 'تم تفعيل ألوان المشرحة المحنطة بالفورمالين' : 'تمت العودة لألوان الأطلس القياسية', 'info');
});

// Pre-Lab Floating Panel
const prelabPanel = document.getElementById('prelab-panel');
document.getElementById('btn-prelab-toggle').addEventListener('click', () => {
  const opened = toggleAnimatedPanel(prelabPanel, 'side');
  document.getElementById('btn-prelab-toggle').classList.toggle('tool-pill-active-gold', opened);
});
document.getElementById('btn-close-prelab').addEventListener('click', () => {
  closeAnimatedPanel(prelabPanel, 'side');
  document.getElementById('btn-prelab-toggle').classList.remove('tool-pill-active-gold');
});
document.getElementById('btn-prelab-exit').addEventListener('click', exitPrelabPreset);

// 3D Clipping Panel
const clipPanel = document.getElementById('clipping-panel');
document.getElementById('btn-clipping-toggle').addEventListener('click', () => toggleAnimatedPanel(clipPanel, 'side'));
document.getElementById('btn-close-clipping').addEventListener('click', () => closeAnimatedPanel(clipPanel, 'side'));

function syncClipping() {
  const hasActive = engine.applyClipping(state.clipping);
  document.getElementById('btn-clipping-toggle').classList.toggle('tool-pill-active-sky', hasActive);
}

['axial', 'sagittal', 'coronal'].forEach(axis => {
  const enEl = document.getElementById(`clip-${axis}-enable`);
  const slEl = document.getElementById(`clip-${axis}-slider`);
  const valEl = document.getElementById(`clip-${axis}-val`);
  const flEl = document.getElementById(`clip-${axis}-flip`);

  enEl.addEventListener('change', () => {
    state.clipping[axis].enabled = enEl.checked;
    syncClipping();
  });
  slEl.addEventListener('input', () => {
    state.clipping[axis].pct = Number(slEl.value);
    valEl.textContent = `${slEl.value}%`;
    if (!state.clipping[axis].enabled) {
      state.clipping[axis].enabled = true;
      enEl.checked = true;
    }
    syncClipping();
  });
  flEl.addEventListener('click', () => {
    state.clipping[axis].flipped = !state.clipping[axis].flipped;
    syncClipping();
  });
});

document.getElementById('btn-clip-reset').addEventListener('click', () => {
  ['axial', 'sagittal', 'coronal'].forEach(axis => {
    state.clipping[axis].enabled = false;
    state.clipping[axis].flipped = false;
    state.clipping[axis].pct = axis === 'axial' ? 100 : 50;
    document.getElementById(`clip-${axis}-enable`).checked = false;
    document.getElementById(`clip-${axis}-slider`).value = state.clipping[axis].pct;
    document.getElementById(`clip-${axis}-val`).textContent = `${state.clipping[axis].pct}%`;
  });
  syncClipping();
  showToast('تم إلغاء جميع المقاطع العرضية', 'info');
});

// Layers & X-Ray
document.getElementById('toggle-muscles').addEventListener('change', (e) => {
  state.layers.muscularVisible = e.target.checked;
  refreshAllMaterialsAndVisibility();
});
document.getElementById('toggle-bones').addEventListener('change', (e) => {
  state.layers.skeletalVisible = e.target.checked;
  refreshAllMaterialsAndVisibility();
});
document.getElementById('slider-muscle-opacity').addEventListener('input', (e) => {
  const v = Number(e.target.value);
  state.layers.muscularOpacity = v / 100;
  document.getElementById('val-muscle-opacity').textContent = `${v}%`;
  engine.setLayerOpacities(state.layers.muscularOpacity, state.layers.skeletalOpacity);
});
document.getElementById('slider-bone-opacity').addEventListener('input', (e) => {
  const v = Number(e.target.value);
  state.layers.skeletalOpacity = v / 100;
  document.getElementById('val-bone-opacity').textContent = `${v}%`;
  engine.setLayerOpacities(state.layers.muscularOpacity, state.layers.skeletalOpacity);
});

document.getElementById('btn-xray-preset').addEventListener('click', () => {
  state.xrayOn = !state.xrayOn;
  state.layers.muscularVisible = true;
  state.layers.skeletalVisible = true;
  state.layers.muscularOpacity = state.xrayOn ? 0.22 : 1.0;
  state.layers.skeletalOpacity = 1.0;
  document.getElementById('btn-xray-preset').classList.toggle('tool-pill-active-gold', state.xrayOn);
  syncLayerControlsUI();
  refreshAllMaterialsAndVisibility();
  showToast(state.xrayOn ? 'تم تفعيل وضع الأشعة X-Ray' : 'تم إلغاء وضع X-Ray', 'info');
});

// Camera Views with Active Pill Indicator
document.querySelectorAll('.cam-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    if (view === 'focus') {
      if (state.selectedMesh) engine.focusOnMesh(state.selectedMesh);
      else showToast('اختر عضلة أو عظمة أولاً للتركيز عليها', 'info');
      return;
    }
    engine.setCameraView(view);
    if (['anterior', 'posterior', 'right', 'left', 'superior'].includes(view)) {
      document.querySelectorAll('.cam-btn').forEach(b => b.classList.remove('cam-active'));
      btn.classList.add('cam-active');
    } else if (view === 'reset') {
      document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('cam-active', b.dataset.view === 'anterior'));
    }
  });
});

// Search & Filters
let searchDebounce = null;
document.getElementById('search-input').addEventListener('input', (e) => {
  state.filters.search = e.target.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(renderStructureList, 130);
});

document.querySelectorAll('.sys-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.filters.system = btn.dataset.sysFilter;
    document.querySelectorAll('.sys-filter-btn').forEach(b => {
      const active = b === btn;
      b.className = active
        ? 'sys-filter-btn py-1.5 text-[11px] font-bold rounded-lg cursor-pointer bg-red-600 text-white shadow-sm'
        : 'sys-filter-btn py-1.5 text-[11px] font-bold rounded-lg cursor-pointer';
      b.style.color = active ? '#ffffff' : 'var(--text-secondary)';
    });
    renderStructureList();
  });
});

document.querySelectorAll('.region-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.filters.region = btn.dataset.region;
    document.querySelectorAll('.region-btn').forEach(b => {
      const active = b === btn;
      b.className = active
        ? 'region-btn px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer tool-pill-active-gold'
        : 'region-btn px-2 py-1 rounded-lg text-[11px] font-medium border cursor-pointer';
      b.style.borderColor = active ? '' : 'var(--border-subtle)';
      b.style.color = active ? '' : 'var(--text-secondary)';
    });
    renderStructureList();
  });
});

// Dissection Dock & Floating Quick Bar
document.getElementById('btn-scalpel-mode').addEventListener('click', () => setScalpelMode(!state.scalpelMode));
document.getElementById('btn-scalpel-exit').addEventListener('click', () => setScalpelMode(false));
document.getElementById('btn-unilateral-mode').addEventListener('click', cycleUnilateralDissection);
document.getElementById('btn-neighbors').addEventListener('click', toggleNeighborsMode);
document.getElementById('btn-isolate').addEventListener('click', toggleIsolateSelected);
document.getElementById('btn-fade-others').addEventListener('click', toggleFadeOthers);
document.getElementById('btn-hide-selected').addEventListener('click', () => hideMeshImmediately(state.selectedMesh));
document.getElementById('btn-undo-hide').addEventListener('click', undoLastHide);

document.getElementById('fqb-hide').addEventListener('click', () => hideMeshImmediately(state.selectedMesh));
document.getElementById('fqb-isolate').addEventListener('click', toggleIsolateSelected);
document.getElementById('fqb-neighbors').addEventListener('click', toggleNeighborsMode);

document.getElementById('btn-show-all').addEventListener('click', () => {
  state.hiddenStack = [];
  hiddenSet.clear();
  state.isolatedMesh = null;
  state.neighborsSet = null;
  state.prelabSet = null;
  state.activePrelabId = null;
  state.unilateralHiddenSet.clear();
  state.unilateralMode = 0;
  state.fadedMode = false;
  state.xrayOn = false;
  state.layers.muscularVisible = true;
  state.layers.skeletalVisible = true;
  state.layers.muscularOpacity = 1.0;
  state.layers.skeletalOpacity = 1.0;
  document.getElementById('btn-xray-preset').classList.remove('tool-pill-active-gold');
  document.getElementById('prelab-checklist-wrap').classList.add('hidden');
  document.querySelectorAll('.prelab-preset-btn').forEach(b => b.classList.remove('tool-pill-active-gold'));
  syncLayerControlsUI();
  refreshAllMaterialsAndVisibility();
  renderStructureList();
  showToast('تم إظهار جميع العضلات والعظام والغضاريف', 'success');
});

// Quiz Controls
document.getElementById('btn-toggle-quiz').addEventListener('click', () => state.quiz.active ? stopQuiz() : startQuiz());
document.getElementById('btn-close-quiz').addEventListener('click', stopQuiz);
document.getElementById('btn-quiz-next').addEventListener('click', nextQuizQuestion);
document.getElementById('quiz-mode-select').addEventListener('change', nextQuizQuestion);
document.getElementById('quiz-timer-select').addEventListener('change', () => { if (state.quiz.active) startQuizTimer(); });
document.getElementById('btn-pin-reveal').addEventListener('click', () => revealPinAnswer(false));
document.getElementById('btn-pin-correct').addEventListener('click', () => {
  state.quiz.score += 10;
  state.quiz.streak += 1;
  updateQuizScoreUI();
  nextQuizQuestion();
});
document.getElementById('btn-pin-wrong').addEventListener('click', () => {
  state.quiz.streak = 0;
  updateQuizScoreUI();
  nextQuizQuestion();
});
document.getElementById('btn-quiz-hint').addEventListener('click', () => {
  const db = ANATOMY_DB[state.quiz.currentTargetKey];
  if (!db) return;
  showToast(`تلميح: يقع في (${REGION_AR[db.region] || db.region}) — ${db.system === 'muscular' ? 'عضلة' : 'عظمة'}`, 'info');
});

// Modals (Animated)
const shortcutsModal = document.getElementById('shortcuts-modal');
document.getElementById('btn-shortcuts-help').addEventListener('click', () => {
  closeAnimatedPanel(settingsDropdown, 'side');
  openAnimatedPanel(shortcutsModal, 'modal');
});
document.getElementById('btn-close-shortcuts').addEventListener('click', () => closeAnimatedPanel(shortcutsModal, 'modal'));
shortcutsModal.addEventListener('click', (e) => { if (e.target === shortcutsModal) closeAnimatedPanel(shortcutsModal, 'modal'); });

const importModal = document.getElementById('import-modal');
document.getElementById('btn-open-import').addEventListener('click', () => {
  closeAnimatedPanel(settingsDropdown, 'side');
  openAnimatedPanel(importModal, 'modal');
});
document.getElementById('btn-close-import').addEventListener('click', () => closeAnimatedPanel(importModal, 'modal'));
importModal.addEventListener('click', (e) => { if (e.target === importModal) closeAnimatedPanel(importModal, 'modal'); });

// Dropzones
const dzGlb = document.getElementById('dropzone-glb');
const inGlb = document.getElementById('input-glb');
dzGlb.addEventListener('click', () => inGlb.click());
inGlb.addEventListener('change', (e) => { loadManualGlbFiles(e.target.files); inGlb.value = ''; });
dzGlb.addEventListener('dragover', (e) => { e.preventDefault(); dzGlb.style.borderColor = '#ef4444'; });
dzGlb.addEventListener('dragleave', () => { dzGlb.style.borderColor = 'rgba(220,38,38,0.38)'; });
dzGlb.addEventListener('drop', (e) => { e.preventDefault(); dzGlb.style.borderColor = 'rgba(220,38,38,0.38)'; loadManualGlbFiles(e.dataTransfer.files); });

const dzCsv = document.getElementById('dropzone-csv');
const inCsv = document.getElementById('input-csv');
dzCsv.addEventListener('click', () => inCsv.click());
function handleCsvFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    loadTA2FromText(ev.target.result);
    showToast(`تم تحميل ${state.ta2Count.toLocaleString('en-US')} مصطلح من TA2.csv`, 'success');
  };
  reader.readAsText(file, 'utf-8');
}
inCsv.addEventListener('change', (e) => { handleCsvFile(e.target.files[0]); inCsv.value = ''; });
dzCsv.addEventListener('dragover', (e) => { e.preventDefault(); dzCsv.style.borderColor = '#ef4444'; });
dzCsv.addEventListener('dragleave', () => { dzCsv.style.borderColor = 'rgba(220,38,38,0.32)'; });
dzCsv.addEventListener('drop', (e) => { e.preventDefault(); dzCsv.style.borderColor = 'rgba(220,38,38,0.32)'; handleCsvFile(e.dataTransfer.files[0]); });

// Desktop Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') {
    e.preventDefault();
    undoLastHide();
  } else if (k === 'h') hideMeshImmediately(state.selectedMesh);
  else if (k === 'i') toggleIsolateSelected();
  else if (k === 'f') toggleFadeOthers();
  else if (k === 'n') toggleNeighborsMode();
  else if (k === 's' && !e.ctrlKey && !e.metaKey) setScalpelMode(!state.scalpelMode);
  else if (e.code === 'Space') {
    e.preventDefault();
    if (state.selectedMesh) engine.focusOnMesh(state.selectedMesh);
    else engine.setCameraView('reset');
  } else if (k === '1') engine.setCameraView('anterior');
  else if (k === '2') engine.setCameraView('posterior');
  else if (k === '3') engine.setCameraView('right');
  else if (k === '4') engine.setCameraView('left');
  else if (k === '5') engine.setCameraView('superior');
  else if (k === '?') toggleAnimatedPanel(shortcutsModal, 'modal');
  else if (k === 'escape') {
    if (state.scalpelMode) setScalpelMode(false);
    closeAnimatedPanel(shortcutsModal, 'modal');
    closeAnimatedPanel(importModal, 'modal');
    closeAnimatedPanel(settingsDropdown, 'side');
  }
});

// ---------------------------------------------------------------------------
// MED26F2 7-COLUMN ALTERNATING OPENING CURTAIN CONTROLLER
// ---------------------------------------------------------------------------
let med26CurtainTimer = null;
let med26CurtainDoneTimer = null;
let med26CurtainRevealed = false;
let pendingHeroEntrance = false;

function triggerMed26Curtain(immediate = false) {
  const curtain = document.getElementById('med26-curtain-overlay');
  if (!curtain) return;
  clearTimeout(med26CurtainTimer);
  clearTimeout(med26CurtainDoneTimer);

  const runSplit = () => {
    if (curtain.classList.contains('is-splitting')) return;
    curtain.classList.add('is-splitting');
    med26CurtainRevealed = true;

    // Trigger smooth 3D hero camera glide right as the 7 shutters part
    if (pendingHeroEntrance && state.allMeshes.length > 0) {
      pendingHeroEntrance = false;
      setTimeout(() => engine.playHeroEntrance(), 120);
    }

    med26CurtainDoneTimer = setTimeout(() => {
      curtain.classList.add('is-done');
    }, 1180);
  };

  if (immediate) {
    runSplit();
  } else {
    med26CurtainRevealed = false;
    curtain.classList.remove('is-splitting', 'is-done', 'is-counting');
    void curtain.offsetWidth;
    curtain.classList.add('is-counting');
    med26CurtainTimer = setTimeout(runSplit, 2100);
  }
}

document.getElementById('med26-curtain-overlay')?.addEventListener('click', () => {
  triggerMed26Curtain(true);
});

document.getElementById('btn-replay-curtain')?.addEventListener('click', () => {
  closeAnimatedPanel(settingsDropdown, 'side');
  pendingHeroEntrance = true;
  triggerMed26Curtain(false);
});

// ---------------------------------------------------------------------------
// BOOTSTRAP APPLICATION
// ---------------------------------------------------------------------------
function boot() {
  if (window.__anatomaBooted) return;
  window.__anatomaBooted = true;
  engine.handleResize();
  initPrelabPanel();
  if (isMobileDevice) {
    document.getElementById('quality-mode-select').value = 'auto';
  }
  triggerMed26Curtain(false);
  autoLoadRealAnatomy();
}

if (document.readyState === 'complete') boot();
else window.addEventListener('load', boot);
