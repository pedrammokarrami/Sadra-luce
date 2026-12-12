import * as THREE from 'three';
import { mesh } from 'topojson-client';
import landAtlas from 'world-atlas/land-110m.json';

const EARTH_LIGHTS_URL =
  'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png';

function latLngToSphereVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function buildCoastlineGeometry(radius: number): THREE.BufferGeometry {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topo = landAtlas as any;
  const multiLine = mesh(topo, topo.objects.land);
  const positions: number[] = [];

  for (const ring of multiLine.coordinates) {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lng0, lat0] = ring[i];
      const [lng1, lat1] = ring[i + 1];
      // Skip antimeridian wraparound jumps across ±180°
      if (Math.abs(lng1 - lng0) > 90) continue;

      // Subdivide any long arc (>2.5 deg) so lines always hug sphere cleanly outside earthMesh
      const degSpan = Math.hypot(lng1 - lng0, lat1 - lat0);
      const steps = Math.max(1, Math.ceil(degSpan / 2.5));
      for (let s = 0; s < steps; s++) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const p0 = latLngToSphereVec3(
          lat0 + (lat1 - lat0) * t0,
          lng0 + (lng1 - lng0) * t0,
          radius,
        );
        const p1 = latLngToSphereVec3(
          lat0 + (lat1 - lat0) * t1,
          lng0 + (lng1 - lng0) * t1,
          radius,
        );
        positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

function createStarFlareTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const cx = 128;
  const cy = 128;

  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 120);
  glow.addColorStop(0, 'rgba(255, 252, 244, 1.0)');
  glow.addColorStop(0.12, 'rgba(224, 236, 255, 0.78)');
  glow.addColorStop(0.35, 'rgba(130, 178, 255, 0.22)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  const drawSpike = (w: number, h: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, Math.max(w, h));
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.5, 'rgba(180, 215, 255, 0.18)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(w / 128, h / 128);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawSpike(120, 5);
  drawSpike(5, 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface AstraGlobeController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (opts: {
    morph: number;
    yawRad: number;
    zoomOffset: number;
    layerOpacity: number;
  }) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createAstraGlobe(
  onTextureLoaded: () => void,
): AstraGlobeController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 4.35);

  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.z = THREE.MathUtils.degToRad(12);
  tiltGroup.rotation.x = THREE.MathUtils.degToRad(22);
  scene.add(tiltGroup);

  const spinGroup = new THREE.Group();
  tiltGroup.add(spinGroup);

  const fallbackLightsTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  fallbackLightsTex.needsUpdate = true;

  const sharedUniforms = {
    uMorph: { value: 0 },
    uLayerOpacity: { value: 1 },
    uLightsMap: { value: fallbackLightsTex as THREE.Texture },
    uHasLights: { value: 0 },
  };

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const lightsTexture = texLoader.load(EARTH_LIGHTS_URL, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    sharedUniforms.uLightsMap.value = tex;
    sharedUniforms.uHasLights.value = 1;
    onTextureLoaded();
  });

  // 1. Dark Obsidian Globe + Night City Lights + Grazing Blue Horizon Rim Shader
  // Radius 0.985 keeps chord midpoints of wireframe (1.005) & coastlines (1.008) completely outside
  const earthGeo = new THREE.SphereGeometry(0.985, 96, 64);
  const earthMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: sharedUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMorph;
      uniform float uLayerOpacity;
      uniform sampler2D uLightsMap;
      uniform float uHasLights;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(max(0.0001, 1.0 - ndotv), 2.8);

        // Directional sweep across screen space from left (-1.2) to right (+1.2)
        float sweepEdge = mix(-1.25, 1.25, clamp(uMorph * 1.15, 0.0, 1.0));
        float sweepCoord = vNormalWorld.x - vNormalWorld.y * 0.25;
        float revealMask = 1.0 - smoothstep(sweepEdge - 0.35, sweepEdge + 0.35, sweepCoord);

        // Dark graphite core with subtle outer curvature light during wireframe stage (IMG_5180)
        vec3 baseColor = vec3(0.015, 0.018, 0.024) + vec3(0.08, 0.09, 0.11) * fresnel * (1.0 - revealMask);

        // Warm golden NASA city lights blooming behind the sweep (IMG_5179 -> IMG_5178)
        vec3 lightsColor = vec3(0.0);
        if (uHasLights > 0.5) {
          vec3 sampled = texture2D(uLightsMap, vUv).rgb;
          float lum = dot(sampled, vec3(0.299, 0.587, 0.114));
          vec3 warmCity = mix(vec3(1.0, 0.62, 0.25), vec3(1.0, 0.88, 0.68), smoothstep(0.12, 0.85, lum));
          lightsColor = warmCity * smoothstep(0.05, 0.68, lum) * 1.7 * revealMask * smoothstep(0.08, 0.45, uMorph);
        }

        // Thin sapphire-blue atmospheric rim emerging toward upper-right flare (IMG_5178)
        vec3 sunDir = normalize(vec3(0.42, 0.78, 0.15));
        float sunFacing = smoothstep(-0.35, 0.85, dot(normalize(vNormalWorld), sunDir));
        float rimArc = pow(max(0.0001, 1.0 - ndotv), 5.8) * (0.3 + 0.7 * sunFacing);
        vec3 blueRim = mix(vec3(0.24, 0.56, 0.98), vec3(0.68, 0.88, 1.0), rimArc) * rimArc * 2.2 * smoothstep(0.22, 0.92, uMorph);

        vec3 color = baseColor + lightsColor + blueRim;
        gl_FragColor = vec4(color, uLayerOpacity);
      }
    `,
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.renderOrder = 1;
  spinGroup.add(earthMesh);

  // 2. Geodesic Triangular Lattice Wireframe (IMG_5180 -> dissolves on sweep IMG_5179)
  const icoBase = new THREE.IcosahedronGeometry(1.005, 4);
  const wireGeo = new THREE.WireframeGeometry(icoBase);
  icoBase.dispose();

  const wireMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: sharedUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normalize(position));
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMorph;
      uniform float uLayerOpacity;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
        float edgeGlow = mix(0.26, 0.65, pow(max(0.0001, 1.0 - ndotv), 1.2));

        float sweepEdge = mix(-1.25, 1.25, clamp(uMorph * 1.15, 0.0, 1.0));
        float keepWire = smoothstep(sweepEdge - 0.35, sweepEdge + 0.32, vNormalWorld.x - vNormalWorld.y * 0.25);
        float fadeAll = 1.0 - smoothstep(0.72, 0.96, uMorph);

        float alpha = edgeGlow * keepWire * fadeAll * uLayerOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(0.84, 0.87, 0.92, alpha);
      }
    `,
  });
  const wireLines = new THREE.LineSegments(wireGeo, wireMat);
  wireLines.renderOrder = 2;
  spinGroup.add(wireLines);

  // 3. Real Natural Earth Vector Coastlines projected cleanly outside sphere (IMG_5180 & IMG_5179)
  const coastGeo = buildCoastlineGeometry(1.008);
  const coastMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: sharedUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normalize(position));
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMorph;
      uniform float uLayerOpacity;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
        float rimFade = smoothstep(0.02, 0.24, ndotv);

        float sweepEdge = mix(-1.25, 1.25, clamp(uMorph * 1.15, 0.0, 1.0));
        float keepCoast = smoothstep(sweepEdge - 0.28, sweepEdge + 0.28, vNormalWorld.x - vNormalWorld.y * 0.25);
        float fadeAll = 1.0 - smoothstep(0.76, 0.98, uMorph);

        float alpha = 0.9 * rimFade * keepCoast * fadeAll * uLayerOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(0.95, 0.97, 1.0, alpha);
      }
    `,
  });
  const coastLines = new THREE.LineSegments(coastGeo, coastMat);
  coastLines.renderOrder = 3;
  spinGroup.add(coastLines);

  // 4. Outer Atmospheric Halo Shell (Soft sapphire corona around the limb in IMG_5178)
  const atmosGeo = new THREE.SphereGeometry(1.028, 96, 64);
  const atmosMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: sharedUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uMorph;
      uniform float uLayerOpacity;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        float intensity = pow(clamp(0.62 - dot(vNormalWorld, vViewDir), 0.0, 1.0), 4.5);
        vec3 sunDir = normalize(vec3(0.42, 0.78, 0.15));
        float sunBias = smoothstep(-0.3, 0.85, dot(vNormalWorld, sunDir));
        float alpha = intensity * (0.28 + 0.72 * sunBias) * smoothstep(0.25, 0.95, uMorph) * 0.95 * uLayerOpacity;
        gl_FragColor = vec4(0.32, 0.64, 1.0, alpha);
      }
    `,
  });
  const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
  scene.add(atmosMesh);

  // 5. Celestial Star / Sun Flare peeking above upper-right horizon (IMG_5178)
  const flareTex = createStarFlareTexture();
  const flareMat = new THREE.SpriteMaterial({
    map: flareTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flareSprite = new THREE.Sprite(flareMat);
  flareSprite.position.set(0.68, 0.9, -0.3);
  flareSprite.scale.set(0.75, 0.75, 1);
  scene.add(flareSprite);

  let aspectScale = 1;

  return {
    scene,
    camera,
    update: ({ morph, yawRad, zoomOffset, layerOpacity }) => {
      sharedUniforms.uMorph.value = morph;
      sharedUniforms.uLayerOpacity.value = layerOpacity;

      // Start centered on Americas/Atlantic (-0.28 rad) like IMG_5180, rotating smoothly eastward
      spinGroup.rotation.y = -0.28 + yawRad;

      // Wide framing for full geodesic globe (IMG_5180) -> tighter horizon arc (IMG_5178)
      const zoom = THREE.MathUtils.clamp(zoomOffset, 0, 1);
      camera.position.z = THREE.MathUtils.lerp(4.35 * aspectScale, 2.35 * aspectScale, zoom);
      camera.position.y = THREE.MathUtils.lerp(0.0, 0.42, zoom);
      camera.lookAt(0, THREE.MathUtils.lerp(0.0, 0.34, zoom), 0);

      const flareAlpha =
        THREE.MathUtils.smoothstep(morph, 0.52, 0.92) * layerOpacity;
      flareMat.opacity = flareAlpha * 0.95;
      flareSprite.position.set(0.68, THREE.MathUtils.lerp(0.95, 0.92, zoom), -0.25);
    },
    resize: (width, height) => {
      const aspect = Math.max(1, width) / Math.max(1, height);
      aspectScale = aspect < 1 ? Math.min(1.85, 1 / Math.max(0.54, aspect * 1.12)) : 1;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    dispose: () => {
      earthGeo.dispose();
      earthMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      coastGeo.dispose();
      coastMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      flareTex.dispose();
      flareMat.dispose();
      fallbackLightsTex.dispose();
      lightsTexture.dispose();
    },
  };
}
