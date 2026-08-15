import * as THREE from 'three';

export interface SmartphoneColorProfile {
  name: string;
  frameColor: string;
  backGlassColor: string;
  lensRingColor: string;
  plateauColor: string;
  metalness: number;
  roughness: number;
  backRoughness: number;
}

export const SMARTPHONE_COLORS: Record<string, SmartphoneColorProfile> = {
  titanium: {
    name: 'Natural Titanium',
    frameColor: '#8E8D8A',
    backGlassColor: '#9C9B98',
    lensRingColor: '#A8A7A3',
    plateauColor: '#7A7976',
    metalness: 0.85,
    roughness: 0.28,
    backRoughness: 0.46,
  },
  purple: {
    name: 'Deep Cosmic Purple',
    frameColor: '#3A2E3F',
    backGlassColor: '#34293A',
    lensRingColor: '#58465F',
    plateauColor: '#281F2D',
    metalness: 0.88,
    roughness: 0.25,
    backRoughness: 0.42,
  },
  black: {
    name: 'Space Black',
    frameColor: '#1F2022',
    backGlassColor: '#18191B',
    lensRingColor: '#2C2E31',
    plateauColor: '#121315',
    metalness: 0.90,
    roughness: 0.22,
    backRoughness: 0.40,
  },
  silver: {
    name: 'Titanium White Silver',
    frameColor: '#D8D9DC',
    backGlassColor: '#EBECEE',
    lensRingColor: '#F0F1F3',
    plateauColor: '#C4C6C9',
    metalness: 0.92,
    roughness: 0.18,
    backRoughness: 0.35,
  },
  gold: {
    name: 'Desert Gold',
    frameColor: '#B89B72',
    backGlassColor: '#C7AF8A',
    lensRingColor: '#D4B991',
    plateauColor: '#9C825D',
    metalness: 0.92,
    roughness: 0.24,
    backRoughness: 0.38,
  }
};

export interface SmartphoneRuntime {
  group: THREE.Group;
  setColor: (colorKey: keyof typeof SMARTPHONE_COLORS) => void;
  setExploded: (progress: number) => void;
  setWireframe: (enabled: boolean) => void;
  tick: (delta: number, elapsed: number) => void;
  materials: Record<string, THREE.Material>;
  layers: {
    display: THREE.Object3D;
    chassis: THREE.Object3D;
    internals: THREE.Object3D;
    backPlate: THREE.Object3D;
    cameraModule: THREE.Object3D;
  };
}

/**
 * Creates a rounded rectangular 2D Shape with precise corner fillets
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const w = width;
  const h = height;
  const r = Math.min(radius, w / 2, h / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

/**
 * Creates high resolution procedural display canvas texture with OLED UI, Dynamic Island, time, and widgets
 */
function createDisplayTexture(): { texture: THREE.CanvasTexture; updateTime: (timeStr: string) => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 1179;
  canvas.height = 2556;
  const ctx = canvas.getContext('2d')!;

  function draw(timeStr: string = '9:41') {
    // Deep OLED True Black background
    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Glowing organic ambient wallpaper gradient
    const grad = ctx.createRadialGradient(
      canvas.width * 0.45, canvas.height * 0.48, 100,
      canvas.width * 0.5, canvas.height * 0.5, 900
    );
    grad.addColorStop(0, 'rgba(88, 86, 214, 0.45)');
    grad.addColorStop(0.35, 'rgba(52, 120, 246, 0.25)');
    grad.addColorStop(0.7, 'rgba(255, 45, 85, 0.15)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle mesh glow orb at top
    const topGlow = ctx.createRadialGradient(canvas.width * 0.5, 400, 50, canvas.width * 0.5, 400, 600);
    topGlow.addColorStop(0, 'rgba(255, 149, 0, 0.2)');
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, canvas.width, 1000);

    // Status bar & Lock screen UI
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';

    // Lock icon
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 280, 18, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.stroke();

    // Date
    ctx.font = '500 48px -apple-system, BlinkMacSystemFont, "Geist", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText('Saturday, August 15', canvas.width / 2, 380);

    // Large Time
    ctx.font = '600 240px -apple-system, BlinkMacSystemFont, "Geist", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.letterSpacing = '-4px';
    ctx.fillText(timeStr, canvas.width / 2, 630);

    // Widget Row
    const widgetY = 730;
    // Widget 1: Battery
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 260, widgetY, 240, 90, 24);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '500 32px sans-serif';
    ctx.fillText('⚡ 98% Battery', canvas.width / 2 - 140, widgetY + 56);

    // Widget 2: Weather
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 + 20, widgetY, 240, 90, 24);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText('☀️ 24° Sunny', canvas.width / 2 + 140, widgetY + 56);

    // Dynamic Island Expanded UI Preview
    const diY = 110;
    const diW = 340;
    const diH = 88;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect((canvas.width - diW) / 2, diY, diW, diH, 44);
    ctx.fill();

    // Dual camera apertures inside Dynamic Island
    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.arc(canvas.width / 2 + 80, diY + diH / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#030508';
    ctx.beginPath();
    ctx.arc(canvas.width / 2 - 40, diY + diH / 2, 22, 0, Math.PI * 2);
    ctx.fill();

    // Bottom Quick action buttons
    // Flashlight button
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(160, canvas.height - 240, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '36px sans-serif';
    ctx.fillText('🔦', 160, canvas.height - 228);

    // Camera button
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(canvas.width - 160, canvas.height - 240, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText('📷', canvas.width - 160, canvas.height - 228);

    // Bottom Home Indicator Bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.roundRect((canvas.width - 380) / 2, canvas.height - 80, 380, 12, 6);
    ctx.fill();
  }

  draw();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.needsUpdate = true;

  return {
    texture,
    updateTime: (t) => {
      draw(t);
      texture.needsUpdate = true;
    }
  };
}

/**
 * Creates procedural brushed metal / micro-scratch texture
 */
function createBrushedMetalNormalMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(canvas.width, canvas.height);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    // Subtle anisotropic horizontal streaks
    const noise = (Math.random() - 0.5) * 16;
    data[i] = 128 + noise;     // Normal X
    data[i + 1] = 128 + noise * 0.2; // Normal Y
    data[i + 2] = 255;         // Normal Z
    data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

/**
 * Main procedural Three.js Smartphone Pro model factory
 */
export function createSmartphoneModel(initialColor: keyof typeof SMARTPHONE_COLORS = 'titanium'): SmartphoneRuntime {
  const root = new THREE.Group();
  root.name = 'Smartphone_Pro_Root';

  const colorProfile = SMARTPHONE_COLORS[initialColor] || SMARTPHONE_COLORS.titanium;

  // 1. Dimensions based on real flagship phone specs (scaled in Three.js units)
  const W = 7.15;      // Width ~ 71.5 mm
  const H = 14.75;     // Height ~ 147.5 mm
  const D = 0.785;     // Depth ~ 7.85 mm
  const R = 0.95;      // Corner Radius
  const BEVEL = 0.045; // Edge bevel radius

  // Layer groups for explosion view
  const groupDisplay = new THREE.Group();
  groupDisplay.name = 'Layer_Display';

  const groupChassis = new THREE.Group();
  groupChassis.name = 'Layer_Chassis';

  const groupInternals = new THREE.Group();
  groupInternals.name = 'Layer_Internals';

  const groupBackPlate = new THREE.Group();
  groupBackPlate.name = 'Layer_BackPlate';

  const groupCameraModule = new THREE.Group();
  groupCameraModule.name = 'Layer_CameraModule';

  root.add(groupDisplay);
  root.add(groupChassis);
  root.add(groupInternals);
  root.add(groupBackPlate);
  root.add(groupCameraModule);

  // 2. Procedural Textures
  const brushedNormal = createBrushedMetalNormalMap();
  const displayTextureBundle = createDisplayTexture();

  // 3. Materials
  const matFrame = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorProfile.frameColor),
    metalness: colorProfile.metalness,
    roughness: colorProfile.roughness,
    normalMap: brushedNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    clearcoat: 0.15,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.5,
  });

  const matBackGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorProfile.backGlassColor),
    metalness: 0.12,
    roughness: colorProfile.backRoughness,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
    reflectivity: 0.75,
    envMapIntensity: 1.1,
  });

  const matDisplayGlass = new THREE.MeshPhysicalMaterial({
    map: displayTextureBundle.texture,
    metalness: 0.05,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    reflectivity: 0.95,
    envMapIntensity: 1.6,
  });

  const matCameraPlateau = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorProfile.plateauColor),
    metalness: 0.25,
    roughness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.4,
  });

  const matLensRing = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorProfile.lensRingColor),
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.2,
    envMapIntensity: 1.6,
  });

  const matSapphireLens = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#030612'),
    metalness: 0.2,
    roughness: 0.01,
    transmission: 0.7,
    ior: 1.77,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    envMapIntensity: 2.2,
  });

  const matLensInnerAperture = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#05070A'),
    metalness: 0.8,
    roughness: 0.4,
  });

  const matSensorsAndDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#101216'),
    metalness: 0.5,
    roughness: 0.4,
  });

  const matFlashDiffuser = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFF4D6'),
    roughness: 0.3,
    metalness: 0.1,
    emissive: new THREE.Color('#443A22'),
    emissiveIntensity: 0.2,
  });

  const matAntennaBand = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2C2D30'),
    roughness: 0.7,
    metalness: 0.1,
  });

  const matMotherboard = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1A222C'),
    metalness: 0.7,
    roughness: 0.35,
  });

  const matBattery = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#111317'),
    metalness: 0.3,
    roughness: 0.5,
  });

  const materialsMap: Record<string, THREE.Material> = {
    matFrame,
    matBackGlass,
    matDisplayGlass,
    matCameraPlateau,
    matLensRing,
    matSapphireLens,
    matLensInnerAperture,
    matSensorsAndDark,
    matFlashDiffuser,
    matAntennaBand,
    matMotherboard,
    matBattery,
  };

  // ==========================================
  // 1. CHASSIS FRAME (Extruded Rounded Rectangle)
  // ==========================================
  const outerShape = createRoundedRectShape(W, H, R);
  const chassisExtrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: D - BEVEL * 2,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 1,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
  };

  const chassisGeo = new THREE.ExtrudeGeometry(outerShape, chassisExtrudeSettings);
  chassisGeo.center();
  const chassisMesh = new THREE.Mesh(chassisGeo, matFrame);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  groupChassis.add(chassisMesh);

  // Antenna Insulators (4 perimeter bands)
  const bandGeo = new THREE.BoxGeometry(0.08, 0.06, D + 0.005);
  const bandPositions = [
    [-W / 2, H / 2 - 1.8, 0],
    [W / 2, H / 2 - 1.8, 0],
    [-W / 2, -H / 2 + 1.8, 0],
    [W / 2, -H / 2 + 1.8, 0],
  ];
  bandPositions.forEach(([bx, by, bz]) => {
    const band = new THREE.Mesh(bandGeo, matAntennaBand);
    band.position.set(bx, by, bz);
    groupChassis.add(band);
  });

  // Buttons
  // Left: Action Button
  const btnActionGeo = new THREE.BoxGeometry(0.12, 0.65, 0.22);
  const btnAction = new THREE.Mesh(btnActionGeo, matFrame);
  btnAction.position.set(-W / 2 - 0.05, H / 2 - 2.8, 0);
  groupChassis.add(btnAction);

  // Left: Volume Up & Down
  const btnVolGeo = new THREE.BoxGeometry(0.12, 1.1, 0.22);
  const btnVolUp = new THREE.Mesh(btnVolGeo, matFrame);
  btnVolUp.position.set(-W / 2 - 0.05, H / 2 - 4.2, 0);
  const btnVolDown = new THREE.Mesh(btnVolGeo, matFrame);
  btnVolDown.position.set(-W / 2 - 0.05, H / 2 - 5.6, 0);
  groupChassis.add(btnVolUp, btnVolDown);

  // Right: Side / Power Button
  const btnPowerGeo = new THREE.BoxGeometry(0.12, 1.75, 0.22);
  const btnPower = new THREE.Mesh(btnPowerGeo, matFrame);
  btnPower.position.set(W / 2 + 0.05, H / 2 - 4.2, 0);
  groupChassis.add(btnPower);

  // Bottom: USB-C Port Cutout
  const portGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.85, 16);
  portGeo.rotateZ(Math.PI / 2);
  const portMesh = new THREE.Mesh(portGeo, matSensorsAndDark);
  portMesh.position.set(0, -H / 2 - 0.01, 0);
  groupChassis.add(portMesh);

  // Bottom: Laser-drilled speaker / mic holes
  const holeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12);
  holeGeo.rotateX(Math.PI / 2);
  [-1.8, -1.5, -1.2, 1.2, 1.5, 1.8, 2.1, 2.4].forEach((hx) => {
    const hole = new THREE.Mesh(holeGeo, matSensorsAndDark);
    hole.position.set(hx, -H / 2 - 0.01, 0);
    groupChassis.add(hole);
  });

  // ==========================================
  // 2. FRONT DISPLAY & BEZEL
  // ==========================================
  const displayShape = createRoundedRectShape(W - 0.24, H - 0.24, R - 0.1);
  const displayGeo = new THREE.ShapeGeometry(displayShape);
  const displayMesh = new THREE.Mesh(displayGeo, matDisplayGlass);
  displayMesh.position.set(0, 0, D / 2 + 0.002);
  groupDisplay.add(displayMesh);

  // Front dynamic island pill (physical bezel cut)
  const pillShape = createRoundedRectShape(1.15, 0.32, 0.16);
  const pillGeo = new THREE.ShapeGeometry(pillShape);
  const pillMesh = new THREE.Mesh(pillGeo, matSensorsAndDark);
  pillMesh.position.set(0, H / 2 - 0.95, D / 2 + 0.003);
  groupDisplay.add(pillMesh);

  // Front earpiece micro speaker slit
  const slitGeo = new THREE.BoxGeometry(0.9, 0.03, 0.04);
  const slitMesh = new THREE.Mesh(slitGeo, matSensorsAndDark);
  slitMesh.position.set(0, H / 2 - 0.35, D / 2 + 0.003);
  groupDisplay.add(slitMesh);

  // ==========================================
  // 3. REAR FROSTED GLASS & LOGO
  // ==========================================
  const backShape = createRoundedRectShape(W - 0.18, H - 0.18, R - 0.08);
  const backGeo = new THREE.ShapeGeometry(backShape);
  const backMesh = new THREE.Mesh(backGeo, matBackGlass);
  backMesh.rotation.y = Math.PI;
  backMesh.position.set(0, 0, -D / 2 - 0.002);
  backMesh.receiveShadow = true;
  groupBackPlate.add(backMesh);

  // Minimal Pro Logo in Center of Back
  const logoGeo = new THREE.RingGeometry(0.18, 0.36, 32);
  const matLogo = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorProfile.frameColor),
    metalness: 0.9,
    roughness: 0.1,
    clearcoat: 0.8,
  });
  const logoMesh = new THREE.Mesh(logoGeo, matLogo);
  logoMesh.rotation.y = Math.PI;
  logoMesh.position.set(0, 0.2, -D / 2 - 0.004);
  groupBackPlate.add(logoMesh);

  // ==========================================
  // 4. PRO CAMERA ISLAND & TRIPLE SAPPHIRE LENSES
  // ==========================================
  const islandW = 3.35;
  const islandH = 3.55;
  const islandR = 0.72;
  const islandPosX = -W / 2 + islandW / 2 + 0.35;
  const islandPosY = H / 2 - islandH / 2 - 0.35;

  const islandShape = createRoundedRectShape(islandW, islandH, islandR);
  const islandExtrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 6,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06,
  };
  const islandGeo = new THREE.ExtrudeGeometry(islandShape, islandExtrudeSettings);
  islandGeo.center();
  const islandMesh = new THREE.Mesh(islandGeo, matCameraPlateau);
  islandMesh.position.set(islandPosX, islandPosY, -D / 2 - 0.14);
  islandMesh.rotation.y = Math.PI;
  islandMesh.castShadow = true;
  groupCameraModule.add(islandMesh);

  // Helper to build a high-fidelity camera lens barrel
  function createCameraLensBarrel(x: number, y: number, name: string): THREE.Group {
    const lensGroup = new THREE.Group();
    lensGroup.name = name;
    lensGroup.position.set(x, y, -D / 2 - 0.26);
    lensGroup.rotation.x = Math.PI / 2;

    // 1. Titanium Protective Stepped Bezel Ring
    const ringGeo = new THREE.CylinderGeometry(0.72, 0.76, 0.22, 32);
    const ringMesh = new THREE.Mesh(ringGeo, matLensRing);
    ringMesh.castShadow = true;
    lensGroup.add(ringMesh);

    // 2. Inner Chamfer Rim
    const innerRimGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.24, 32);
    const innerRimMesh = new THREE.Mesh(innerRimGeo, matLensInnerAperture);
    lensGroup.add(innerRimMesh);

    // 3. Curved Sapphire Glass Lens
    const sapphireGeo = new THREE.SphereGeometry(0.56, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4);
    const sapphireMesh = new THREE.Mesh(sapphireGeo, matSapphireLens);
    sapphireMesh.position.y = 0.06;
    lensGroup.add(sapphireMesh);

    // 4. Deep Optical Sensor Aperture disc
    const apertureGeo = new THREE.CircleGeometry(0.48, 32);
    apertureGeo.rotateX(-Math.PI / 2);
    const apertureMesh = new THREE.Mesh(apertureGeo, matSensorsAndDark);
    apertureMesh.position.y = 0.02;
    lensGroup.add(apertureMesh);

    return lensGroup;
  }

  // Iconic Triangle Camera Layout
  const lensMain = createCameraLensBarrel(islandPosX + 0.75, islandPosY + 0.85, 'Lens_48MP_Main');
  const lensUltra = createCameraLensBarrel(islandPosX + 0.75, islandPosY - 0.85, 'Lens_12MP_UltraWide');
  const lensTele = createCameraLensBarrel(islandPosX - 0.75, islandPosY, 'Lens_12MP_Telephoto');
  groupCameraModule.add(lensMain, lensUltra, lensTele);

  // True Tone Quad-LED Flash
  const flashGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 24);
  flashGeo.rotateX(Math.PI / 2);
  const flashMesh = new THREE.Mesh(flashGeo, matFlashDiffuser);
  flashMesh.position.set(islandPosX - 0.75, islandPosY + 0.95, -D / 2 - 0.22);
  groupCameraModule.add(flashMesh);

  // LiDAR Scanner Sensor
  const lidarGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24);
  lidarGeo.rotateX(Math.PI / 2);
  const lidarMesh = new THREE.Mesh(lidarGeo, matSensorsAndDark);
  lidarMesh.position.set(islandPosX - 0.75, islandPosY - 0.95, -D / 2 - 0.22);
  groupCameraModule.add(lidarMesh);

  // Rear Microphone Pinpoint Hole
  const micGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.14, 16);
  micGeo.rotateX(Math.PI / 2);
  const micMesh = new THREE.Mesh(micGeo, matSensorsAndDark);
  micMesh.position.set(islandPosX - 0.75, islandPosY - 0.45, -D / 2 - 0.23);
  groupCameraModule.add(micMesh);

  // ==========================================
  // 5. INTERNAL HARDWARE (Visible during Exploded View)
  // ==========================================
  // Logic board / A17 Pro Chip Simulation
  const boardGeo = new THREE.BoxGeometry(W - 0.6, H - 0.6, 0.1);
  const boardMesh = new THREE.Mesh(boardGeo, matMotherboard);
  groupInternals.add(boardMesh);

  // High capacity L-shaped battery cell
  const battGeo = new THREE.BoxGeometry(3.2, 8.5, 0.18);
  const battMesh = new THREE.Mesh(battGeo, matBattery);
  battMesh.position.set(1.2, -1.2, 0.05);
  groupInternals.add(battMesh);

  // Taptic Engine
  const tapticGeo = new THREE.BoxGeometry(2.4, 1.2, 0.18);
  const tapticMesh = new THREE.Mesh(tapticGeo, matFrame);
  tapticMesh.position.set(0, -H / 2 + 1.2, 0.05);
  groupInternals.add(tapticMesh);

  // Hide internals initially until exploded
  groupInternals.visible = false;

  // ==========================================
  // 6. RUNTIME INTERACTIVE CONTROLLER
  // ==========================================
  const runtime: SmartphoneRuntime = {
    group: root,
    materials: materialsMap,
    layers: {
      display: groupDisplay,
      chassis: groupChassis,
      internals: groupInternals,
      backPlate: groupBackPlate,
      cameraModule: groupCameraModule,
    },
    setColor: (colorKey) => {
      const p = SMARTPHONE_COLORS[colorKey] || SMARTPHONE_COLORS.titanium;
      matFrame.color.set(p.frameColor);
      matFrame.metalness = p.metalness;
      matFrame.roughness = p.roughness;

      matBackGlass.color.set(p.backGlassColor);
      matBackGlass.roughness = p.backRoughness;

      matLensRing.color.set(p.lensRingColor);
      matCameraPlateau.color.set(p.plateauColor);
      matLogo.color.set(p.frameColor);
    },
    setExploded: (progress) => {
      const t = Math.max(0, Math.min(1, progress));
      groupInternals.visible = t > 0.01;

      // Smooth mechanical separation along Z axis
      groupDisplay.position.z = t * 2.8;
      groupInternals.position.z = t * 0.4;
      groupInternals.scale.setScalar(1 - (1 - t) * 0.1);
      groupChassis.position.z = 0;
      groupBackPlate.position.z = -t * 2.2;
      groupCameraModule.position.z = -t * 4.2;
    },
    setWireframe: (enabled) => {
      Object.values(materialsMap).forEach((mat) => {
        if ('wireframe' in mat) {
          (mat as any).wireframe = enabled;
        }
      });
    },
    tick: (_delta, elapsed) => {
      // Subtle organic floating breathing motion when idle
      const breath = Math.sin(elapsed * 1.5) * 0.03;
      root.position.y = breath;
    }
  };

  return runtime;
}
