import { useEffect, useRef, useState } from 'react';
import type * as CesiumType from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { SITE_CONFIG, SITE_IMAGES } from '../config/siteConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { computeCameraPoseAtProgress, CameraPose } from '../utils/earthJourney';
import { probeWebGL, scheduleAfterDraw } from '../three/webglCapabilities';
import { AstraGlobeController, createAstraGlobe } from '../three/astraGlobe';

gsap.registerPlugin(ScrollTrigger);

interface EarthToLucExperienceProps {
  onDiscover: () => void;
  onSkip: () => void;
}

const ESRI_WORLD_IMAGERY_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const EARTH_LIGHTS_URL =
  'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png';

const GLOBAL_CLOUDS_URL =
  'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png';

function createBokehParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 244, 224, 0.85)');
  grad.addColorStop(0.45, 'rgba(233, 225, 211, 0.35)');
  grad.addColorStop(1, 'rgba(233, 225, 211, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sunHourToJulianDate(
  sunHourUtc: number,
  CesiumMod: typeof CesiumType,
): CesiumType.JulianDate {
  const hours = Math.floor(sunHourUtc);
  const mins = Math.floor((sunHourUtc - hours) * 60);
  const secs = Math.floor(((sunHourUtc - hours) * 60 - mins) * 60);
  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return CesiumMod.JulianDate.fromIso8601(`2026-03-21T${hh}:${mm}:${ss}Z`);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function EarthToLucExperience({ onDiscover, onSkip }: EarthToLucExperienceProps) {
  const { language, t } = useLanguage();
  const scrollWrapperRef = useRef<HTMLElement | null>(null);
  const cesiumMountRef = useRef<HTMLDivElement | null>(null);
  const threeOverlayRef = useRef<HTMLDivElement | null>(null);
  const creditContainerRef = useRef<HTMLDivElement | null>(null);

  const villaLayerRef = useRef<HTMLDivElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollPromptRef = useRef<HTMLDivElement | null>(null);
  const conceptBadgeRef = useRef<HTMLDivElement | null>(null);
  const hazeLayerRef = useRef<HTMLDivElement | null>(null);

  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fallbackPose, setFallbackPose] = useState<CameraPose>(() =>
    computeCameraPoseAtProgress(
      0,
      SITE_CONFIG.location.exactCoordinates.lat,
      SITE_CONFIG.location.exactCoordinates.lng,
    ),
  );

  const targetLat = SITE_CONFIG.location.exactCoordinates.lat;
  const targetLng = SITE_CONFIG.location.exactCoordinates.lng;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setReducedMotion(true);
      return;
    }

    const { supported, isSoftwareGl } = probeWebGL();
    if (!supported) {
      setWebglSupported(false);
    }

    const isMobileViewport = window.innerWidth < 768;
    const wrapper = scrollWrapperRef.current;
    if (!wrapper) return;

    let CesiumLib: typeof CesiumType | null = null;
    let viewer: CesiumType.Viewer | null = null;
    let baseSatelliteLayer: CesiumType.ImageryLayer | null = null;
    let nightLightsLayer: CesiumType.ImageryLayer | null = null;
    let cloudLayer: CesiumType.ImageryLayer | null = null;
    let cesiumLoading = false;
    let disposed = false;
    let currentProgress = 0;
    let lastCesiumProgress = -1;

    const syncCesiumCamera = (progress: number) => {
      if (!CesiumLib || !viewer || viewer.isDestroyed()) return;
      if (
        lastCesiumProgress < 0 ||
        (progress >= 0.145 && Math.abs(progress - lastCesiumProgress) > 0.0002)
      ) {
        const cesiumProgress = progress < 0.145 ? 0.18 : progress;
        lastCesiumProgress = progress < 0.145 ? 0 : progress;
        const cesiumPose = computeCameraPoseAtProgress(cesiumProgress, targetLat, targetLng);
        viewer.clock.currentTime = sunHourToJulianDate(cesiumPose.sunHourUtc, CesiumLib);
        viewer.camera.setView({
          destination: CesiumLib.Cartesian3.fromDegrees(
            cesiumPose.lng,
            cesiumPose.lat,
            cesiumPose.altitudeMeters,
          ),
          orientation: {
            heading: CesiumLib.Math.toRadians(cesiumPose.headingDeg),
            pitch: CesiumLib.Math.toRadians(cesiumPose.pitchDeg),
            roll: 0,
          },
        });
        if (cloudLayer) cloudLayer.alpha = cesiumPose.cloudOpacity;
        if (nightLightsLayer) nightLightsLayer.alpha = cesiumPose.nightLightsOpacity;
        viewer.scene.requestRender();
      }
    };

    const ensureCesiumInitialized = async () => {
      if (!supported || !cesiumMountRef.current || viewer || cesiumLoading || disposed) return;
      cesiumLoading = true;
      try {
        const Cesium = await import('cesium');
        if (disposed || !cesiumMountRef.current) return;
        CesiumLib = Cesium;

        const imageryProvider = new Cesium.UrlTemplateImageryProvider({
          url: ESRI_WORLD_IMAGERY_URL,
          maximumLevel: 17,
          credit: new Cesium.Credit('Esri, Maxar, Earthstar Geographics'),
        });

        baseSatelliteLayer = new Cesium.ImageryLayer(imageryProvider, {
          dayAlpha: 1.0,
          nightAlpha: 0.08,
        });
        baseSatelliteLayer.contrast = 1.14;
        baseSatelliteLayer.saturation = 1.18;
        baseSatelliteLayer.gamma = 0.94;

        viewer = new Cesium.Viewer(cesiumMountRef.current, {
          baseLayer: baseSatelliteLayer,
          baseLayerPicker: false,
          terrainProvider: new Cesium.EllipsoidTerrainProvider(),
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          infoBox: false,
          selectionIndicator: false,
          vrButton: false,
          requestRenderMode: true,
          maximumRenderTimeChange: Infinity,
          creditContainer: creditContainerRef.current ?? undefined,
          contextOptions: {
            webgl: {
              alpha: false,
              antialias: !isMobileViewport && !isSoftwareGl,
              powerPreference: 'default',
            },
          },
        });

        viewer.resolutionScale = isSoftwareGl
          ? 0.8
          : isMobileViewport
            ? 1.0
            : Math.min(window.devicePixelRatio || 1, 1.75);
        viewer.scene.globe.maximumScreenSpaceError = isSoftwareGl
          ? 2.4
          : isMobileViewport
            ? 2.5
            : 1.5;
        viewer.scene.globe.tileCacheSize = isMobileViewport ? 32 : 80;

        const ctrl = viewer.scene.screenSpaceCameraController;
        ctrl.enableInputs = false;
        ctrl.enableZoom = false;
        ctrl.enableRotate = false;
        ctrl.enableTilt = false;
        ctrl.enableLook = false;

        viewer.scene.globe.enableLighting = true;
        viewer.scene.globe.dynamicAtmosphereLighting = true;
        viewer.scene.globe.dynamicAtmosphereLightingFromSun = true;
        viewer.scene.globe.atmosphereLightIntensity = 18.0;
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#030B14');

        if (viewer.scene.skyAtmosphere) {
          viewer.scene.skyAtmosphere.show = true;
          viewer.scene.skyAtmosphere.atmosphereLightIntensity = 18.0;
          viewer.scene.skyAtmosphere.hueShift = -0.02;
          viewer.scene.skyAtmosphere.saturationShift = 0.22;
          viewer.scene.skyAtmosphere.brightnessShift = 0.08;
        }
        if (viewer.scene.skyBox) {
          viewer.scene.skyBox.show = true;
        }
        viewer.scene.fog.enabled = true;
        viewer.scene.fog.density = 0.00014;
        viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#010306');

        // Keep mobile VRAM light: load auxiliary night/cloud layers only on desktop/non-constrained GPUs
        if (!isMobileViewport) {
          Cesium.SingleTileImageryProvider.fromUrl(EARTH_LIGHTS_URL)
            .then((nightProv) => {
              if (disposed || !viewer || viewer.isDestroyed()) return;
              nightLightsLayer = viewer.imageryLayers.addImageryProvider(nightProv);
              nightLightsLayer.dayAlpha = 0.0;
              nightLightsLayer.nightAlpha = 0.95;
              nightLightsLayer.alpha = 0.92;
              nightLightsLayer.brightness = 1.45;
              if (cloudLayer) {
                viewer.imageryLayers.raiseToTop(cloudLayer);
              }
              if (currentProgress >= 0.145) viewer.scene.requestRender();
            })
            .catch(() => {
              // Graceful fallback
            });

          Cesium.SingleTileImageryProvider.fromUrl(GLOBAL_CLOUDS_URL)
            .then((cloudProv) => {
              if (disposed || !viewer || viewer.isDestroyed()) return;
              cloudLayer = viewer.imageryLayers.addImageryProvider(cloudProv);
              cloudLayer.alpha = 0.85;
              cloudLayer.dayAlpha = 1.0;
              cloudLayer.nightAlpha = 0.14;
              if (currentProgress >= 0.145) viewer.scene.requestRender();
            })
            .catch(() => {
              // Silently ignore
            });
        }

        // Exact subtle nadir target ring at LUC Villa's coordinates (visible 450m–95km)
        const closeApproachCondition = new Cesium.DistanceDisplayCondition(450, 95_000);
        viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(targetLng, targetLat, 8),
          point: {
            pixelSize: 7,
            color: Cesium.Color.fromCssColorString('#F7F4EE'),
            outlineColor: Cesium.Color.fromCssColorString('#0F2C3F'),
            outlineWidth: 2,
            distanceDisplayCondition: closeApproachCondition,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          ellipse: {
            semiMajorAxis: 70,
            semiMinorAxis: 70,
            height: 0,
            material: Cesium.Color.fromCssColorString('#F7F4EE').withAlpha(0.16),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString('#F7F4EE').withAlpha(0.75),
            distanceDisplayCondition: closeApproachCondition,
          },
        });

        let tileRenderTimer = 0;
        const tileDebounceMs = isSoftwareGl ? 800 : 280;
        const removeTileListener = viewer.scene.globe.tileLoadProgressEvent.addEventListener(
          (queuedCount: number) => {
            if (disposed || !viewer || viewer.isDestroyed() || currentProgress < 0.145) return;
            if (queuedCount === 0) {
              viewer.scene.requestRender();
            } else if (!tileRenderTimer) {
              tileRenderTimer = window.setTimeout(() => {
                tileRenderTimer = 0;
                if (!disposed && viewer && !viewer.isDestroyed() && currentProgress >= 0.145) {
                  viewer.scene.requestRender();
                }
              }, tileDebounceMs);
            }
          },
        );
        const origDestroy = viewer.destroy.bind(viewer);
        viewer.destroy = () => {
          if (tileRenderTimer) clearTimeout(tileRenderTimer);
          removeTileListener();
          origDestroy();
        };

        lastCesiumProgress = -1;
        syncCesiumCamera(currentProgress);
      } catch {
        setWebglSupported(false);
        viewer = null;
      } finally {
        cesiumLoading = false;
      }
    };

    // 2. Three.js Spinning Astra Geodesic-to-Cosmic Earth + Coastal Bokeh Overlay
    let threeRenderer: THREE.WebGLRenderer | null = null;
    let astraGlobe: AstraGlobeController | null = null;
    let bokehScene: THREE.Scene | null = null;
    let bokehCamera: THREE.PerspectiveCamera | null = null;
    let bokehMat: THREE.PointsMaterial | null = null;
    let bokehPoints: THREE.Points | null = null;
    let bokehGeo: THREE.BufferGeometry | null = null;
    let bokehTex: THREE.CanvasTexture | null = null;
    let activeThreeMode: 'astra' | 'bokeh' = 'astra';
    let astraBgAlpha = 1;
    let threeBusy = false;
    let threeDirty = false;
    let threeFrameId = 0;
    const threeTimers: number[] = [];

    const drawThreeNow = () => {
      if (!threeRenderer || disposed) return;
      if (activeThreeMode === 'astra' && astraGlobe) {
        threeRenderer.setClearColor(0x000000, astraBgAlpha);
        threeRenderer.render(astraGlobe.scene, astraGlobe.camera);
      } else if (bokehScene && bokehCamera) {
        threeRenderer.setClearColor(0x000000, 0);
        threeRenderer.render(bokehScene, bokehCamera);
      }
    };

    const requestThreeRender = () => {
      if (!threeRenderer || disposed) return;
      if (!isSoftwareGl) {
        drawThreeNow();
        return;
      }
      if (threeBusy) {
        threeDirty = true;
        return;
      }
      threeBusy = true;
      threeFrameId = requestAnimationFrame(() => {
        threeDirty = false;
        if (!threeRenderer || disposed) {
          threeBusy = false;
          return;
        }
        drawThreeNow();
        scheduleAfterDraw(
          threeRenderer,
          () => {
            threeBusy = false;
            if (threeDirty) requestThreeRender();
          },
          (id) => threeTimers.push(id),
        );
      });
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setWebglSupported(false);
    };

    if (supported && threeOverlayRef.current) {
      try {
        const overlayEl = threeOverlayRef.current;
        threeRenderer = new THREE.WebGLRenderer({
          antialias: !isMobileViewport && !isSoftwareGl,
          powerPreference: 'default',
          alpha: true,
        });
        threeRenderer.domElement.addEventListener('webglcontextlost', onContextLost);
        threeRenderer.outputColorSpace = THREE.SRGBColorSpace;
        threeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        threeRenderer.toneMappingExposure = 1.08;
        threeRenderer.shadowMap.enabled = false;
        threeRenderer.setPixelRatio(
          isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2),
        );
        const w0 = overlayEl.clientWidth || window.innerWidth || 1;
        const h0 = overlayEl.clientHeight || window.innerHeight || 1;
        threeRenderer.setSize(w0, h0);
        threeRenderer.setClearColor(0x000000, 1);
        threeRenderer.domElement.style.display = 'block';
        threeRenderer.domElement.style.width = '100%';
        threeRenderer.domElement.style.height = '100%';
        overlayEl.appendChild(threeRenderer.domElement);

        astraGlobe = createAstraGlobe(() => {
          if (!disposed) requestThreeRender();
        });
        astraGlobe.resize(w0, h0);

        bokehScene = new THREE.Scene();
        bokehCamera = new THREE.PerspectiveCamera(45, w0 / h0, 0.1, 50);
        bokehCamera.position.z = 6;
        bokehTex = createBokehParticleTexture();
        const count = isMobileViewport ? 36 : 84;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 14;
          positions[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 8;
          positions[i * 3 + 2] = (((i * 29) % 100) / 100 - 0.5) * 5;
        }
        bokehGeo = new THREE.BufferGeometry();
        bokehGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        bokehMat = new THREE.PointsMaterial({
          map: bokehTex,
          size: 0.48,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        bokehPoints = new THREE.Points(bokehGeo, bokehMat);
        bokehScene.add(bokehPoints);
      } catch {
        setWebglSupported(false);
        threeRenderer = null;
      }
    }

    const updateAstraOnly = (progress: number, ambientElapsedSec: number) => {
      if (progress >= 0.26 || !astraGlobe) return;
      activeThreeMode = 'astra';
      const idleCycle = isSoftwareGl
        ? 0
        : 0.5 - 0.5 * Math.cos(Math.min(Math.PI * 2, (ambientElapsedSec % 12) * ((Math.PI * 2) / 12)));
      const scrollMorph = smoothstep(0.015, 0.145, progress);
      const scrollFade = 1 - smoothstep(0.0, 0.05, progress);
      const effectiveMorph = Math.max(scrollMorph, idleCycle * scrollFade);

      const ambientSpin = isSoftwareGl ? 0 : ambientElapsedSec * 0.16;
      const yawRad = ambientSpin + smoothstep(0.0, 0.24, progress) * 2.15;
      const zoomOffset = smoothstep(0.03, 0.22, progress);
      const layerOpacity = 1 - smoothstep(0.15, 0.25, progress);

      astraBgAlpha = layerOpacity;
      astraGlobe.update({
        morph: effectiveMorph,
        yawRad,
        zoomOffset,
        layerOpacity,
      });
      requestThreeRender();
    };

    // 3. Apply Camera Pose & Astra Morph directly from Scroll Progress
    const applyScrollProgress = (progress: number, ambientElapsedSec = 0) => {
      currentProgress = progress;
      const pose = computeCameraPoseAtProgress(progress, targetLat, targetLng);

      if (progress >= 0.008 && !viewer && !cesiumLoading && supported) {
        void ensureCesiumInitialized();
      }

      if (viewer && !viewer.isDestroyed()) {
        syncCesiumCamera(progress);
      } else {
        setFallbackPose(pose);
      }

      if (progress < 0.26 && astraGlobe) {
        updateAstraOnly(progress, ambientElapsedSec);
      } else if (bokehMat && bokehPoints) {
        activeThreeMode = 'bokeh';
        astraBgAlpha = 0;
        const hazeStrength =
          progress > 0.86 && progress < 0.98
            ? Math.sin(((progress - 0.86) / 0.12) * Math.PI) * 0.45
            : 0;
        bokehMat.opacity = hazeStrength;
        bokehPoints.rotation.y = (progress - 0.86) * 0.6;
        bokehPoints.position.z = (progress - 0.86) * 3.5;
        requestThreeRender();
      }

      if (hazeLayerRef.current) {
        const seamHaze =
          progress > 0.89 && progress < 0.96
            ? Math.sin(((progress - 0.89) / 0.07) * Math.PI) * 0.35
            : 0;
        hazeLayerRef.current.style.opacity = String(seamHaze);
      }

      if (villaLayerRef.current) {
        villaLayerRef.current.style.opacity = String(pose.villaBlendOpacity);
        villaLayerRef.current.style.transform = `scale(${pose.villaScale.toFixed(4)})`;
        villaLayerRef.current.style.filter =
          pose.villaBlurPx > 0.05 ? `blur(${pose.villaBlurPx.toFixed(2)}px)` : 'none';
      }

      if (revealLayerRef.current) {
        revealLayerRef.current.style.opacity = String(pose.revealOpacity);
        revealLayerRef.current.style.transform = `translateY(${((1 - pose.revealOpacity) * 18).toFixed(1)}px)`;
        revealLayerRef.current.style.pointerEvents = pose.revealOpacity > 0.65 ? 'auto' : 'none';
      }

      if (scrollPromptRef.current) {
        const promptAlpha = Math.max(0, 1 - progress / 0.09);
        scrollPromptRef.current.style.opacity = String(promptAlpha);
      }

      if (conceptBadgeRef.current) {
        const badgeAlpha = progress >= 0.9 ? Math.min(1, (progress - 0.9) / 0.05) : 0;
        conceptBadgeRef.current.style.opacity = String(badgeAlpha);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(progress * 1000) / 10}%`;
      }
    };

    applyScrollProgress(0, 0);

    // Pre-warm CesiumJS lazily after the Astra globe's first frame paints cleanly
    const warmTimer = window.setTimeout(() => {
      if (!disposed) {
        void ensureCesiumInitialized();
      }
    }, isMobileViewport ? 900 : 250);

    // Lightweight 30fps Astra-only idle spin (zero Cesium calls!) on hardware GPUs
    let spinRafId = 0;
    const startMs = performance.now();
    if (supported && !isSoftwareGl && threeRenderer && astraGlobe) {
      let lastRenderMs = 0;
      const tickSpin = (now: number) => {
        if (disposed) return;
        spinRafId = requestAnimationFrame(tickSpin);
        if (document.hidden || currentProgress >= 0.25) return;
        if (now - lastRenderMs < 33) return;
        lastRenderMs = now;
        updateAstraOnly(currentProgress, (now - startMs) / 1000);
      };
      spinRafId = requestAnimationFrame(tickSpin);
    }

    const st = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top top',
      end: 'bottom bottom',
      scrub: isSoftwareGl ? false : 0.45,
      onUpdate: (self) => {
        applyScrollProgress(self.progress, (performance.now() - startMs) / 1000);
      },
    });

    let lastSizeW = 0;
    let lastSizeH = 0;
    const handleResize = (refreshScrollTrigger = true) => {
      if (refreshScrollTrigger) ScrollTrigger.refresh();
      const overlay = threeOverlayRef.current;
      const w = overlay?.clientWidth || window.innerWidth || 1;
      const h = overlay?.clientHeight || window.innerHeight || 1;
      const sizeChanged = w !== lastSizeW || h !== lastSizeH;
      if (!sizeChanged && !refreshScrollTrigger) return;
      lastSizeW = w;
      lastSizeH = h;

      if (viewer && !viewer.isDestroyed()) {
        viewer.resize();
        if (currentProgress >= 0.145) viewer.scene.requestRender();
      }
      if (overlay && threeRenderer && sizeChanged) {
        if (astraGlobe) astraGlobe.resize(w, h);
        if (bokehCamera) {
          bokehCamera.aspect = w / h;
          bokehCamera.updateProjectionMatrix();
        }
        threeRenderer.setSize(w, h);
        requestThreeRender();
      }
    };
    const onWindowResize = () => handleResize(true);
    window.addEventListener('resize', onWindowResize);
    const resizeObs =
      typeof ResizeObserver !== 'undefined' && threeOverlayRef.current
        ? new ResizeObserver(() => handleResize(false))
        : null;
    if (resizeObs && threeOverlayRef.current) {
      resizeObs.observe(threeOverlayRef.current);
    }

    return () => {
      disposed = true;
      clearTimeout(warmTimer);
      cancelAnimationFrame(spinRafId);
      st.kill();
      resizeObs?.disconnect();
      window.removeEventListener('resize', onWindowResize);
      cancelAnimationFrame(threeFrameId);
      threeTimers.forEach((id) => clearTimeout(id));
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
      }
      if (astraGlobe) astraGlobe.dispose();
      if (bokehGeo) bokehGeo.dispose();
      if (bokehMat) bokehMat.dispose();
      if (bokehTex) bokehTex.dispose();
      if (threeRenderer) {
        threeRenderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        if (threeRenderer.domElement.parentElement === threeOverlayRef.current) {
          threeOverlayRef.current?.removeChild(threeRenderer.domElement);
        }
        threeRenderer.dispose();
      }
    };
  }, [targetLat, targetLng]);

  if (reducedMotion) {
    return (
      <section
        aria-label="Earth to LUC"
        data-testid="earth-to-luc-stage"
        className="relative w-full h-screen min-h-[680px] overflow-hidden bg-[#000000] text-[#F7F4EE]"
      >
        <img
          src={SITE_IMAGES.heroVilla}
          alt={t.earth.conceptualLabel}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06131D]/85 via-[#06131D]/35 to-[#06131D]/55" />

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#E9E1D3]/85 mb-4">
            {t.earth.conceptualLabel} · 26.7352° N, 55.8398° E
          </p>
          <h1 className="font-editorial text-6xl sm:text-8xl tracking-[0.18em] text-[#F7F4EE] mb-4">
            LUC
          </h1>
          <p className="text-lg sm:text-2xl text-[#E9E1D3] mb-2 font-light">
            {t.earth.persianSlogan}
          </p>
          <p className="text-sm sm:text-base text-[#F7F4EE]/85 mb-8 max-w-lg">
            {t.earth.englishSlogan}
          </p>
          <button
            type="button"
            onClick={onDiscover}
            className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors cursor-pointer"
          >
            <span>{t.earth.discoverLuc}</span>
            {language === 'fa' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={scrollWrapperRef}
      aria-label="Earth to LUC Scroll Journey"
      data-testid="earth-to-luc-stage"
      className="relative w-full h-[460vh] md:h-[540vh] bg-[#000000]"
    >
      <div className="sticky top-0 w-full h-screen min-h-[640px] overflow-hidden bg-[#000000] text-[#F7F4EE]">
        {/* 1. CesiumJS Photorealistic Satellite Globe */}
        {webglSupported ? (
          <div
            ref={cesiumMountRef}
            data-testid="cesium-globe-mount"
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
        ) : (
          <div
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
              transform: `scale(${(1 + (1 - fallbackPose.villaBlendOpacity) * 0.08).toFixed(3)})`,
            }}
          >
            <img
              src={SITE_IMAGES.desertCanyon}
              alt={t.common.location}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#01050A]/45" />
          </div>
        )}

        {/* 2. Three.js Spinning Astra Geodesic-to-Night Globe & Final Coastal Bokeh Overlay */}
        {webglSupported && (
          <div
            ref={threeOverlayRef}
            data-testid="astra-globe-overlay"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          />
        )}

        {/* 3. Subtle Atmospheric Sunlight Veil across the Vertical Satellite -> Villa Blend */}
        <div
          ref={hazeLayerRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-[#FFEEDB]/25 via-[#E9E1D3]/35 to-[#06131D]/30"
          style={{ opacity: 0 }}
        />

        {/* 4. Scene 07 — Crisp Blend into Conceptual LUC Villa Visualization */}
        <div
          ref={villaLayerRef}
          data-testid="villa-transition-layer"
          className="absolute inset-0 pointer-events-none z-10 will-change-transform"
          style={{ opacity: 0 }}
        >
          <img
            src={SITE_IMAGES.heroVilla}
            alt={t.earth.conceptualLabel}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06131D]/85 via-[#06131D]/25 to-[#06131D]/45" />
        </div>

        {/* Top-Right Quiet Skip Intro Control */}
        <div className="absolute top-20 md:top-24 end-4 md:end-10 z-30 flex items-center gap-3">
          {!webglSupported && (
            <span className="text-[11px] text-[#E9E1D3]/75">{t.earth.webglFallbackNote}</span>
          )}
          <button
            type="button"
            onClick={onSkip}
            data-testid="skip-intro-btn"
            className="px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#E9E1D3]/90 hover:text-[#F7F4EE] border border-[#F7F4EE]/25 bg-[#02070D]/60 hover:bg-[#02070D]/85 transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.common.skipIntro}
          </button>
        </div>

        {/* Scene 07–08 Transparent Conceptual Visualization Label */}
        <div
          ref={conceptBadgeRef}
          data-testid="conceptual-viz-badge"
          className="absolute bottom-20 md:bottom-7 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-2rem)]"
          style={{ opacity: 0 }}
        >
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#E9E1D3]/90 bg-[#02070D]/55 px-3 py-1.5 border border-[#F7F4EE]/15 text-center whitespace-nowrap truncate">
            {t.earth.conceptualLabel} · 26.7352° N, 55.8398° E
          </p>
        </div>

        {/* Scene 08 — LUC Brand Reveal */}
        <div
          ref={revealLayerRef}
          data-testid="luc-brand-reveal"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <p className="text-xs uppercase tracking-[0.35em] text-[#E9E1D3]/90 mb-4 drop-shadow-[0_2px_10px_rgba(2,7,13,0.75)]">
            QESHM ISLAND · PERSIAN GULF
          </p>
          <h1 className="font-editorial text-6xl sm:text-8xl font-normal tracking-[0.18em] text-[#F7F4EE] mb-4 drop-shadow-[0_4px_20px_rgba(2,7,13,0.7)]">
            LUC
          </h1>
          <p className="text-lg sm:text-2xl text-[#F7F4EE] mb-2 font-light drop-shadow-[0_2px_14px_rgba(2,7,13,0.85)]">
            {t.earth.persianSlogan}
          </p>
          <p className="text-sm sm:text-base text-[#F7F4EE]/95 mb-8 max-w-lg drop-shadow-[0_2px_12px_rgba(2,7,13,0.85)]">
            {t.earth.englishSlogan}
          </p>
          <button
            type="button"
            onClick={onDiscover}
            data-testid="discover-luc-btn"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] bg-[#F7F4EE] text-[#0F2C3F] hover:bg-[#E9E1D3] transition-colors cursor-pointer"
          >
            <span>{t.earth.discoverLuc}</span>
            {language === 'fa' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Scene 01 — Subtle Initial Scroll Instruction */}
        <div
          ref={scrollPromptRef}
          data-testid="scroll-to-descend-cue"
          className="absolute bottom-14 left-0 right-0 z-20 flex flex-col items-center justify-center gap-3 pointer-events-none"
        >
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#E9E1D3]/90">
            {t.earth.scrollInstruction}
          </span>
          <span aria-hidden="true" className="w-px h-7 bg-gradient-to-b from-[#E9E1D3]/80 to-transparent" />
        </div>

        {/* Minimal Satellite Imagery Credit */}
        <div
          ref={creditContainerRef}
          className="cesium-luc-credit absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 text-[10px] text-[#E9E1D3]/45 pointer-events-none max-w-[220px] truncate text-center"
        />

        {/* Minimal 2px Scroll Progress Hairline */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F7F4EE]/12 z-30 pointer-events-none">
          <div
            ref={progressBarRef}
            data-testid="earth-scroll-progress"
            className="h-full bg-[#E9E1D3]"
            style={{ width: '0%' }}
          />
        </div>
      </div>
    </section>
  );
}
