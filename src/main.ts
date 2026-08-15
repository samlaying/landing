import * as THREE from 'three';
import { createSmartphoneModel, SMARTPHONE_COLORS } from './models/createSmartphoneModel';

// =========================================================
// 1. THREE.JS SCENE SETUP & STUDIO ENVIRONMENT
// =========================================================

const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;
const stageContainer = document.getElementById('stage-wrapper') as HTMLDivElement;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#141416');

// Camera Setup
const camera = new THREE.PerspectiveCamera(
  42,
  stageContainer.clientWidth / stageContainer.clientHeight,
  0.1,
  100
);
camera.position.set(0, 1.5, 26);

// WebGL Renderer with High Quality Color Management
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.setSize(stageContainer.clientWidth, stageContainer.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Studio Lighting Rig
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

// Key Light (warm studio softbox)
const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
keyLight.position.set(10, 15, 12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 2048;
keyLight.shadow.mapSize.height = 2048;
keyLight.shadow.bias = -0.0001;
scene.add(keyLight);

// Fill Light (cool blue studio fill)
const fillLight = new THREE.DirectionalLight(0x8eb4e6, 1.4);
fillLight.position.set(-12, 4, 8);
scene.add(fillLight);

// Rim Light (sharp titanium edge highlight from behind)
const rimLight = new THREE.DirectionalLight(0xe8f0ff, 3.5);
rimLight.position.set(0, -6, -14);
scene.add(rimLight);

// Bottom Bounce Light
const bounceLight = new THREE.DirectionalLight(0x334455, 0.8);
bounceLight.position.set(0, -10, 5);
scene.add(bounceLight);

// Soft Contact Shadow Ground Plane
const shadowPlaneGeo = new THREE.PlaneGeometry(30, 30);
const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.35 });
const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -8.5;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// =========================================================
// 2. MODEL INSTANTIATION
// =========================================================

const smartphone = createSmartphoneModel('titanium');
scene.add(smartphone.group);

// Initial resting pose (subtle 3/4 heroic tilt)
smartphone.group.rotation.y = -0.45;
smartphone.group.rotation.x = 0.12;

// =========================================================
// 3. INTERACTIVE 360° ORBIT & INERTIAL ROTATION
// =========================================================

let isDragging = false;
let previousPointerX = 0;
let previousPointerY = 0;
let targetRotX = 0.12;
let targetRotY = -0.45;
let currentRotX = 0.12;
let currentRotY = -0.45;
let autoRotate = true;
let userInteractedTimeout: number;

function onPointerDown(e: PointerEvent) {
  isDragging = true;
  autoRotate = false;
  previousPointerX = e.clientX;
  previousPointerY = e.clientY;
  clearTimeout(userInteractedTimeout);
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging) return;
  const deltaX = e.clientX - previousPointerX;
  const deltaY = e.clientY - previousPointerY;
  previousPointerX = e.clientX;
  previousPointerY = e.clientY;

  targetRotY += deltaX * 0.008;
  targetRotX += deltaY * 0.008;

  // Limit vertical rotation to prevent disorienting flip
  targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX));
}

function onPointerUp() {
  isDragging = false;
  clearTimeout(userInteractedTimeout);
  userInteractedTimeout = window.setTimeout(() => {
    autoRotate = true;
  }, 4000);
}

canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);

// Touch Support
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    isDragging = true;
    autoRotate = false;
    previousPointerX = e.touches[0].clientX;
    previousPointerY = e.touches[0].clientY;
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (!isDragging || e.touches.length !== 1) return;
  const deltaX = e.touches[0].clientX - previousPointerX;
  const deltaY = e.touches[0].clientY - previousPointerY;
  previousPointerX = e.touches[0].clientX;
  previousPointerY = e.touches[0].clientY;

  targetRotY += deltaX * 0.008;
  targetRotX += deltaY * 0.008;
  targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX));
}, { passive: true });

canvas.addEventListener('touchend', () => {
  isDragging = false;
  clearTimeout(userInteractedTimeout);
  userInteractedTimeout = window.setTimeout(() => {
    autoRotate = true;
  }, 4000);
});

// =========================================================
// 4. CAMERA TWEENING & EXPLODED VIEW ANIMATION
// =========================================================

let targetCamPos = new THREE.Vector3(0, 1.5, 26);
let targetCamLook = new THREE.Vector3(0, 0, 0);
const currentCamLook = new THREE.Vector3(0, 0, 0);

let explodeProgress = 0;
let targetExplode = 0;
let isWireframe = false;

function tweenTo(progress: number) {
  targetExplode = progress;
}

// Color Swatches UI
const swatchButtons = document.querySelectorAll<HTMLButtonElement>('.swatch-btn');
swatchButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const colorKey = btn.dataset.color as keyof typeof SMARTPHONE_COLORS;
    if (colorKey && SMARTPHONE_COLORS[colorKey]) {
      swatchButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      smartphone.setColor(colorKey);
    }
  });
});

// Explode Toggle Button
const btnToggleExplode = document.getElementById('btn-toggle-explode') as HTMLButtonElement;
const btnHeroExplode = document.getElementById('btn-explode-hero') as HTMLButtonElement;

function toggleExplode() {
  if (targetExplode > 0.5) {
    tweenTo(0);
    btnToggleExplode.classList.remove('active');
    btnToggleExplode.innerText = 'Disassemble';
  } else {
    tweenTo(1);
    btnToggleExplode.classList.add('active');
    btnToggleExplode.innerText = 'Assemble';
    // Rotate to best perspective to view layers
    targetRotY = -0.75;
    targetRotX = 0.25;
  }
}

btnToggleExplode?.addEventListener('click', toggleExplode);
btnHeroExplode?.addEventListener('click', toggleExplode);

// Camera Presets
const btnCamHero = document.getElementById('btn-cam-hero');
const btnCamLens = document.getElementById('btn-cam-lens');
const btnCamScreen = document.getElementById('btn-cam-screen');
const btnCamProfile = document.getElementById('btn-cam-profile');

btnCamHero?.addEventListener('click', () => {
  targetRotY = -0.45;
  targetRotX = 0.15;
  targetCamPos.set(0, 1.5, 26);
});

btnCamLens?.addEventListener('click', () => {
  targetRotY = Math.PI - 0.35;
  targetRotX = 0.2;
  targetCamPos.set(-2, 4, 18);
});

btnCamScreen?.addEventListener('click', () => {
  targetRotY = 0;
  targetRotX = 0;
  targetCamPos.set(0, 0, 24);
});

btnCamProfile?.addEventListener('click', () => {
  targetRotY = Math.PI / 2;
  targetRotX = 0;
  targetCamPos.set(0, 0, 25);
});

// Wireframe Toggle
const btnWireframe = document.getElementById('btn-toggle-wireframe');
btnWireframe?.addEventListener('click', () => {
  isWireframe = !isWireframe;
  smartphone.setWireframe(isWireframe);
  btnWireframe.classList.toggle('active', isWireframe);
});

// =========================================================
// 5. RESPONSIVE RESIZE
// =========================================================

function onWindowResize() {
  const width = stageContainer.clientWidth;
  const height = stageContainer.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener('resize', onWindowResize);

// =========================================================
// 6. ANIMATION RENDER LOOP
// =========================================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  // Auto rotation
  if (autoRotate && !isDragging) {
    targetRotY += delta * 0.25;
  }

  // Inertial smooth rotation damping
  currentRotX += (targetRotX - currentRotX) * 0.08;
  currentRotY += (targetRotY - currentRotY) * 0.08;
  smartphone.group.rotation.x = currentRotX;
  smartphone.group.rotation.y = currentRotY;

  // Smooth camera position interpolation
  camera.position.lerp(targetCamPos, 0.06);
  currentCamLook.lerp(targetCamLook, 0.06);
  camera.lookAt(currentCamLook);

  // Smooth exploded view progression
  explodeProgress += (targetExplode - explodeProgress) * 0.08;
  smartphone.setExploded(explodeProgress);

  // Idle tick
  smartphone.tick(delta, elapsed);

  renderer.render(scene, camera);
}

animate();

// =========================================================
// 7. MANDATORY TAGLINE REVEAL (B11) & SCROLL REVEALS
// =========================================================

// B11: Word-by-word scroll reveal using IntersectionObserver
const revealWords = document.querySelectorAll<HTMLSpanElement>('.reveal-word');
const taglineSection = document.getElementById('tagline-container');

if (taglineSection && revealWords.length > 0) {
  const updateWordsOnScroll = () => {
    const rect = taglineSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Progress from 0 (just entering bottom) to 1 (passed center)
    const progress = Math.max(0, Math.min(1, (windowHeight - rect.top) / (windowHeight * 0.75)));
    const totalWords = revealWords.length;
    const activeCount = Math.floor(progress * (totalWords + 2));

    revealWords.forEach((word, idx) => {
      if (idx < activeCount) {
        word.classList.add('active');
      } else {
        word.classList.remove('active');
      }
    });
  };

  window.addEventListener('scroll', () => {
    requestAnimationFrame(updateWordsOnScroll);
  }, { passive: true });

  updateWordsOnScroll();
}

// B7: General scroll reveal for sections
const revealElements = document.querySelectorAll('.reveal-on-scroll');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.15 });

revealElements.forEach((el) => observer.observe(el));

// =========================================================
// 8. FAQ ACCORDION HANDLER
// =========================================================

const faqItems = document.querySelectorAll<HTMLDivElement>('.faq-item');
faqItems.forEach((item) => {
  const trigger = item.querySelector<HTMLButtonElement>('.faq-trigger');
  trigger?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    // Close all other items
    faqItems.forEach((other) => other.classList.remove('open'));
    if (!isOpen) {
      item.classList.add('open');
    }
  });
});
