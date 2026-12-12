import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Upload, RotateCcw, Box } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { createStudioRenderer, probeWebGL, scheduleAfterDraw } from '../three/webglCapabilities';

type CameraPresetKey = 'overview' | 'pool' | 'horizon' | 'courtyard';

const CAMERA_PRESETS: Record<CameraPresetKey, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [16, 10.5, 16], target: [0, 1.2, 0] },
  pool: { pos: [9.5, 4.2, 11.5], target: [1.5, 0.8, 3.0] },
  horizon: { pos: [-14, 3.8, 9], target: [1, 1.4, -1] },
  courtyard: { pos: [2.5, 3.2, 12.5], target: [0, 1.5, 0] },
};

function createStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#DED5C5';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 89) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(140,133,123,0.12)' : 'rgba(247,244,238,0.16)';
    ctx.fillRect(x, y, 3, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Builds a composite 10-part architectural Concept Massing model of LUC Villa.
 * Clearly presented as conceptual massing (not a final as-built CAD asset).
 */
function buildConceptVillaGroup(stoneTex: THREE.CanvasTexture): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const matIvoryPlaster = track(
    new THREE.MeshStandardMaterial({ color: '#EAE2D4', roughness: 0.78, metalness: 0.02 }),
  );
  const matTravertine = track(
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: stoneTex,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );
  const matCedar = track(
    new THREE.MeshStandardMaterial({ color: '#8A5D3B', roughness: 0.56, metalness: 0.05 }),
  );
  const matDarkBronze = track(
    new THREE.MeshStandardMaterial({ color: '#24292E', roughness: 0.35, metalness: 0.75 }),
  );
  const matWarmInterior = track(
    new THREE.MeshStandardMaterial({
      color: '#E5B87D',
      emissive: '#C98A42',
      emissiveIntensity: 0.45,
      roughness: 0.6,
    }),
  );
  const matGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: '#8FB2BF',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.48,
      clearcoat: 1.0,
    }),
  );
  const matWater = track(
    new THREE.MeshPhysicalMaterial({
      color: '#256570',
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    }),
  );
  const matDesertCliff = track(
    new THREE.MeshStandardMaterial({ color: '#9E896D', roughness: 0.92, metalness: 0.02 }),
  );

  // 1. Coastal Limestone Base Plateau
  const baseGeo = track(new THREE.BoxGeometry(22, 1.2, 16));
  const base = new THREE.Mesh(baseGeo, matDesertCliff);
  base.position.set(0, -0.6, 0);
  base.receiveShadow = true;
  group.add(base);

  // 2. Main Travertine Terrace Deck (offset >= 0.02 to prevent Z-fighting)
  const deckGeo = track(new THREE.BoxGeometry(16.5, 0.35, 11.2));
  const deck = new THREE.Mesh(deckGeo, matTravertine);
  deck.position.set(0, 0.18, 0.2);
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // 3. Primary Living & Dining Pavilion (Center-Left)
  const livingWallGeo = track(new THREE.BoxGeometry(6.8, 3.1, 4.4));
  const livingVolume = new THREE.Mesh(livingWallGeo, matIvoryPlaster);
  livingVolume.position.set(-2.4, 1.9, -2.0);
  livingVolume.castShadow = true;
  livingVolume.receiveShadow = true;
  group.add(livingVolume);

  // Warm recessed interior backing + Glass Glazing Band on Living Pavilion
  const glowBackGeo = track(new THREE.BoxGeometry(5.3, 2.3, 0.1));
  const glowBack = new THREE.Mesh(glowBackGeo, matWarmInterior);
  glowBack.position.set(-2.4, 1.6, 0.1);
  group.add(glowBack);

  const glassGeo = track(new THREE.BoxGeometry(5.6, 2.5, 0.14));
  const livingGlass = new THREE.Mesh(glassGeo, matGlass);
  livingGlass.position.set(-2.4, 1.65, 0.24);
  group.add(livingGlass);

  // Dark bronze mullions
  const mullionGeo = track(new THREE.BoxGeometry(0.1, 2.55, 0.22));
  [-5.1, -2.4, 0.35].forEach((mx) => {
    const m = new THREE.Mesh(mullionGeo, matDarkBronze);
    m.position.set(mx, 1.65, 0.24);
    group.add(m);
  });

  // 5. Cantilevered Architectural Roof Canopy with bronze fascia edge
  const roofGeo = track(new THREE.BoxGeometry(12.8, 0.32, 6.2));
  const roof = new THREE.Mesh(roofGeo, matIvoryPlaster);
  roof.position.set(-0.2, 3.62, -1.3);
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  const fasciaGeo = track(new THREE.BoxGeometry(12.88, 0.08, 6.26));
  const fascia = new THREE.Mesh(fasciaGeo, matDarkBronze);
  fascia.position.set(-0.2, 3.82, -1.3);
  group.add(fascia);

  // 6. Bedroom Wing (2 Suites on Right/East Side)
  const bedroomGeo = track(new THREE.BoxGeometry(5.2, 2.8, 5.2));
  const bedroomWing = new THREE.Mesh(bedroomGeo, matIvoryPlaster);
  bedroomWing.position.set(4.1, 1.75, -1.6);
  bedroomWing.castShadow = true;
  bedroomWing.receiveShadow = true;
  group.add(bedroomWing);

  const bedGlassGeo = track(new THREE.BoxGeometry(3.8, 2.1, 0.14));
  const bedGlass = new THREE.Mesh(bedGlassGeo, matGlass);
  bedGlass.position.set(4.1, 1.55, 1.02);
  group.add(bedGlass);

  // 7. Outdoor Swimming Pool Basin & Water Surface
  const poolFrameGeo = track(new THREE.BoxGeometry(7.2, 0.28, 3.4));
  const poolFrame = new THREE.Mesh(poolFrameGeo, matDarkBronze);
  poolFrame.position.set(-1.5, 0.36, 3.2);
  group.add(poolFrame);

  const waterGeo = track(new THREE.BoxGeometry(6.8, 0.08, 3.0));
  const poolWater = new THREE.Mesh(waterGeo, matWater);
  poolWater.position.set(-1.5, 0.48, 3.2);
  group.add(poolWater);

  // 8. Cedar Steam Sauna Pavilion (Body + Sloped Roof + Front Glass)
  const saunaGeo = track(new THREE.BoxGeometry(2.6, 2.1, 2.4));
  const saunaCabin = new THREE.Mesh(saunaGeo, matCedar);
  saunaCabin.position.set(4.8, 1.4, 3.0);
  saunaCabin.castShadow = true;
  saunaCabin.receiveShadow = true;
  group.add(saunaCabin);

  const saunaRoofGeo = track(new THREE.BoxGeometry(3.0, 0.14, 2.9));
  const saunaRoof = new THREE.Mesh(saunaRoofGeo, matDarkBronze);
  saunaRoof.position.set(4.8, 2.52, 3.0);
  saunaRoof.rotation.z = -0.1;
  saunaRoof.castShadow = true;
  group.add(saunaRoof);

  const saunaGlassGeo = track(new THREE.BoxGeometry(0.1, 1.5, 1.6));
  const saunaGlass = new THREE.Mesh(saunaGlassGeo, matGlass);
  saunaGlass.position.set(3.48, 1.35, 3.0);
  group.add(saunaGlass);

  // 9. Cedar Slatted Pergola Louvers
  const louverGeo = track(new THREE.BoxGeometry(0.12, 0.14, 3.6));
  for (let i = 0; i < 8; i++) {
    const louver = new THREE.Mesh(louverGeo, matCedar);
    louver.position.set(-5.2 + i * 0.72, 3.45, 1.4);
    louver.castShadow = true;
    group.add(louver);
  }

  // 10. Terrace Steps
  const stepGeo = track(new THREE.BoxGeometry(3.2, 0.16, 0.7));
  const stepMesh = new THREE.Mesh(stepGeo, matTravertine);
  stepMesh.position.set(-5.6, 0.1, 6.1);
  group.add(stepMesh);

  return { group, disposables };
}

export function VillaViewer3D() {
  const { t } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeGroupRef = useRef<THREE.Object3D | null>(null);
  const conceptGroupRef = useRef<THREE.Object3D | null>(null);

  const [webglSupported, setWebglSupported] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('overview');
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Target preset transition ref (damped inside on-demand loop)
  const targetCamRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    active: false,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = probeWebGL();
    if (!supported) {
      setWebglSupported(false);
      return;
    }

    const renderer = createStudioRenderer(container, isSoftwareGl);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglSupported(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E9E1D3');
    scene.fog = new THREE.Fog('#E9E1D3', 28, 70);
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.2,
      120,
    );
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 6;
    controls.maxDistance = 32;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controlsRef.current = controls;

    // Warm desert sun key + cool coastal sky fill
    const keyLight = new THREE.DirectionalLight('#FFEEDB', 2.0);
    keyLight.position.set(14, 18, 11);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#DCEBF2', '#A89B87', 0.85);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#9CC3D1', 0.65);
    rimLight.position.set(-14, 8, -12);
    scene.add(rimLight);

    // Subtle sea horizon plane beneath cliff
    const seaGeo = new THREE.PlaneGeometry(140, 140);
    const seaMat = new THREE.MeshStandardMaterial({
      color: '#19445A',
      roughness: 0.25,
      metalness: 0.12,
    });
    const seaPlane = new THREE.Mesh(seaGeo, seaMat);
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.y = -1.25;
    scene.add(seaPlane);

    // Build Concept Architectural Massing
    const stoneTex = createStoneTexture();
    stoneTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const { group: conceptGroup, disposables } = buildConceptVillaGroup(stoneTex);
    conceptGroupRef.current = conceptGroup;
    activeGroupRef.current = conceptGroup;
    scene.add(conceptGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced On-Demand Render Loop
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const timers: number[] = [];
    const registerTimer = (id: number) => timers.push(id);

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;

        if (targetCamRef.current.active) {
          const alpha = isSoftwareGl ? 1 : 0.14;
          camera.position.lerp(targetCamRef.current.pos, alpha);
          controls.target.lerp(targetCamRef.current.target, alpha);
          if (
            camera.position.distanceTo(targetCamRef.current.pos) < 0.05 &&
            controls.target.distanceTo(targetCamRef.current.target) < 0.05
          ) {
            camera.position.copy(targetCamRef.current.pos);
            controls.target.copy(targetCamRef.current.target);
            targetCamRef.current.active = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };

        if (isSoftwareGl) {
          scheduleAfterDraw(renderer, done, registerTimer);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;

    controls.addEventListener('start', () => {
      targetCamRef.current.active = false;
    });
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      seaGeo.dispose();
      seaMat.dispose();
      stoneTex.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePreset = (key: CameraPresetKey) => {
    setActivePreset(key);
    const p = CAMERA_PRESETS[key];
    targetCamRef.current.pos.set(...p.pos);
    targetCamRef.current.target.set(...p.target);
    targetCamRef.current.active = true;
    requestRenderRef.current?.();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sceneRef.current) return;
    setLoadError(null);

    const url = URL.createObjectURL(file);
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        URL.revokeObjectURL(url);
        const scene = sceneRef.current!;
        if (activeGroupRef.current) {
          scene.remove(activeGroupRef.current);
        }

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 14 / maxDim;

        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        scene.add(model);
        activeGroupRef.current = model;
        setCustomModelName(file.name);
        handlePreset('overview');
        requestRenderRef.current?.();
      },
      undefined,
      () => {
        URL.revokeObjectURL(url);
        setLoadError(t.villa.loadError);
      },
    );
  };

  const handleResetToConcept = () => {
    if (!sceneRef.current || !conceptGroupRef.current) return;
    if (activeGroupRef.current && activeGroupRef.current !== conceptGroupRef.current) {
      sceneRef.current.remove(activeGroupRef.current);
    }
    sceneRef.current.add(conceptGroupRef.current);
    activeGroupRef.current = conceptGroupRef.current;
    setCustomModelName(null);
    setLoadError(null);
    handlePreset('overview');
  };

  return (
    <div className="border border-[#1E2022]/12 bg-[#E9E1D3]">
      {/* Viewer Viewport */}
      <div className="relative w-full h-[420px] md:h-[540px] overflow-hidden">
        {webglSupported ? (
          <div ref={mountRef} data-testid="villa-3d-canvas" className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#E9E1D3] text-[#1E2022]">
            <Box className="w-8 h-8 mb-3 text-[#0F2C3F]" />
            <p className="text-sm font-medium">{t.earth.webglFallbackNote}</p>
          </div>
        )}

        {/* Top-left Status Indicator (No backdrop-blur over WebGL) */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-[#0F2C3F]/90 text-[#F7F4EE] px-3.5 py-2 text-xs">
            {customModelName
              ? `${t.villa.loadedModelPrefix} ${customModelName}`
              : t.villa.viewerConceptNotice}
          </div>
        </div>
      </div>

      {/* Bottom Dock Controls (Solid ivory bar below canvas — zero viewport occlusion) */}
      <div className="bg-[#F7F4EE] border-t border-[#1E2022]/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Camera View Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['overview', 'pool', 'horizon', 'courtyard'] as CameraPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePreset(key)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePreset === key
                  ? 'bg-[#0F2C3F] text-[#F7F4EE]'
                  : 'bg-[#E9E1D3]/60 text-[#1E2022] hover:bg-[#E9E1D3]'
              }`}
            >
              {t.villa.cameraPresets[key]}
            </button>
          ))}
        </div>

        {/* GLB / GLTF Upload & Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium border border-[#0F2C3F] text-[#0F2C3F] hover:bg-[#0F2C3F] hover:text-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{t.villa.uploadGlbLabel}</span>
            <input
              type="file"
              accept=".glb,.gltf"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>

          {customModelName && (
            <button
              type="button"
              onClick={handleResetToConcept}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E2022]/80 hover:text-[#0F2C3F] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.villa.resetToConcept}</span>
            </button>
          )}
        </div>
      </div>

      {loadError && (
        <div className="px-4 py-2.5 bg-[#0F2C3F] text-[#F7F4EE] text-xs">{loadError}</div>
      )}
    </div>
  );
}
