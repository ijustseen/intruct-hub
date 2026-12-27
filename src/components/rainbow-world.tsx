"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface RainbowWorldProps {
  /** Continuous scroll/navigation progress from 0 to (stationCount - 1) */
  progress: number;
  stationCount: number;
  active: boolean;
}

const STATION_SPACING = 20;

const SUNRISE_VERTEX_SHADER = `
  varying vec3 vDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SUNRISE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uProgress;
  varying vec3 vDir;

  vec3 spectralColor(float t) {
    vec3 c0 = vec3(0.50, 0.24, 0.90); // violet
    vec3 c1 = vec3(0.20, 0.52, 0.96); // blue
    vec3 c2 = vec3(0.16, 0.84, 0.78); // cyan
    vec3 c3 = vec3(0.32, 0.86, 0.40); // green
    vec3 c4 = vec3(0.99, 0.88, 0.24); // yellow
    vec3 c5 = vec3(0.99, 0.54, 0.20); // orange
    vec3 c6 = vec3(0.96, 0.26, 0.34); // red

    float s = clamp(t, 0.0, 1.0) * 6.0;
    if (s < 1.0) return mix(c0, c1, s);
    if (s < 2.0) return mix(c1, c2, s - 1.0);
    if (s < 3.0) return mix(c2, c3, s - 2.0);
    if (s < 4.0) return mix(c3, c4, s - 3.0);
    if (s < 5.0) return mix(c4, c5, s - 4.0);
    return mix(c5, c6, s - 5.0);
  }

  void main() {
    vec3 d = normalize(vDir);
    float elev = clamp(d.y, -0.25, 1.0);

    // Rich golden-rose sunrise sky gradient
    vec3 zenith = vec3(0.18, 0.24, 0.54);
    vec3 upperRose = vec3(0.68, 0.42, 0.66);
    vec3 midPeach = vec3(0.98, 0.60, 0.44);
    vec3 horizonGold = vec3(1.00, 0.84, 0.56);
    vec3 belowHorizon = vec3(0.86, 0.68, 0.62);

    vec3 sky = mix(horizonGold, midPeach, smoothstep(0.0, 0.14, max(elev, 0.0)));
    sky = mix(sky, upperRose, smoothstep(0.12, 0.36, max(elev, 0.0)));
    sky = mix(sky, zenith, smoothstep(0.32, 0.82, max(elev, 0.0)));
    if (elev < 0.0) {
      sky = mix(horizonGold, belowHorizon, smoothstep(0.0, -0.18, elev));
    }

    // Low rising sun ahead over the distant garden valley
    vec3 sunDir = normalize(vec3(0.08, 0.145, -0.986));
    float sunDot = max(dot(d, sunDir), 0.0);

    // Soft atmospheric sunrise glow + crepuscular rays
    float sunAngle = atan(d.y - sunDir.y, d.x - sunDir.x);
    float rays = 0.5 + 0.5 * sin(sunAngle * 14.0 + uTime * 0.12);
    float rayMask = pow(sunDot, 5.0) * smoothstep(-0.02, 0.16, d.y);

    float wideGlow = pow(sunDot, 3.5) * 0.42;
    float tightHalo = pow(sunDot, 28.0) * 0.65;
    float sunDisc = smoothstep(0.9968, 0.9991, sunDot) * 1.6;

    sky += vec3(1.0, 0.72, 0.42) * wideGlow;
    sky += vec3(1.0, 0.86, 0.58) * (tightHalo + rayMask * rays * 0.14);
    sky += vec3(1.0, 0.97, 0.86) * sunDisc;

    // Luminous optical double rainbow arching across the sunrise sky
    vec3 bowCenter = normalize(vec3(sin(uProgress * 0.14) * 0.10, -0.14, -1.0));
    float ang = acos(clamp(dot(d, bowCenter), -1.0, 1.0));

    float pDist = (ang - 0.50) / 0.115;
    if (pDist > 0.0 && pDist < 1.0 && d.y > -0.02) {
      float archFade = smoothstep(-0.02, 0.12, d.y);
      float bandProfile = sin(pDist * 3.14159265);
      float shimmer = 0.92 + 0.08 * sin(uTime * 0.7 + d.x * 6.0);
      vec3 bowCol = spectralColor(pDist);
      sky = mix(sky, sky + bowCol * 0.62, bandProfile * archFade * 0.56 * shimmer);
    }

    float sDist = (ang - 0.72) / 0.13;
    if (sDist > 0.0 && sDist < 1.0 && d.y > 0.02) {
      float archFade = smoothstep(0.02, 0.18, d.y);
      float bandProfile = sin(sDist * 3.14159265);
      vec3 bowCol = spectralColor(1.0 - sDist);
      sky = mix(sky, sky + bowCol * 0.42, bandProfile * archFade * 0.24);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

const WATER_VERTEX_SHADER = `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    float w1 = sin(worldPos.x * 0.45 + uTime * 1.05) * 0.07;
    float w2 = cos(worldPos.z * 0.35 - uTime * 1.35) * 0.06;
    worldPos.y += w1 + w2;
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uCamPos;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    float nx = cos(vWorldPos.x * 0.95 + uTime * 1.25) * 0.055 +
               sin(vWorldPos.z * 1.45 - uTime * 1.7) * 0.04;
    float nz = sin(vWorldPos.z * 0.9 - uTime * 1.45) * 0.055 +
               cos(vWorldPos.x * 1.35 + uTime * 1.1) * 0.04;
    vec3 N = normalize(vec3(nx, 1.0, nz));
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 sunDir = normalize(vec3(0.08, 0.145, -0.986));

    // Fresnel blend between tranquil teal water and warm peach-rose sunrise sky
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
    vec3 deepWater = vec3(0.11, 0.32, 0.48);
    vec3 shallowWater = vec3(0.22, 0.52, 0.58);
    vec3 sunriseReflect = vec3(0.99, 0.74, 0.58);

    // Subtle rainbow reflection shimmer on the water
    float rbPhase = fract(vWorldPos.x * 0.04 + vWorldPos.z * 0.015 + uTime * 0.03);
    vec3 rbTint = 0.5 + 0.5 * cos(6.28318 * (rbPhase + vec3(0.0, 0.33, 0.67)));

    vec3 waterCol = mix(deepWater, shallowWater, smoothstep(18.0, 2.0, abs(vWorldPos.x)));
    waterCol = mix(
      waterCol,
      mix(sunriseReflect, rbTint, 0.18),
      clamp(fresnel * 0.85 + 0.16, 0.0, 0.94)
    );

    // Shimmering golden sunrise reflection path on the river
    vec3 H = normalize(sunDir + V);
    float specBroad = pow(max(dot(N, H), 0.0), 24.0) * 0.45;
    float specTight = pow(max(dot(N, H), 0.0), 160.0) * 1.65;
    waterCol += vec3(1.0, 0.84, 0.52) * specBroad + vec3(1.0, 0.96, 0.82) * specTight;

    // Warm sunrise aerial mist blend
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * 0.0072, 2.0));
    vec3 fogColor = vec3(0.96, 0.79, 0.71);
    waterCol = mix(waterCol, fogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(waterCol, 0.95);
  }
`;

function enableShadows(root: THREE.Object3D) {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      for (const mat of materials) {
        if (mat) mat.dispose();
      }
    }
  });
}

export function RainbowWorld({
  progress,
  stationCount,
  active,
}: RainbowWorldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(progress);
  const activeRef = useRef(active);

  useEffect(() => {
    targetProgressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      return;
    }

    const initW = container.clientWidth || window.innerWidth;
    const initH = Math.max(container.clientHeight || window.innerHeight, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf6c9b4, 0.0072);

    // PBR image-based lighting (IBL) via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(56, initW / initH, 0.2, 440);
    camera.position.set(0, 4.4, 12);

    // Warm Golden-Hour Sunrise Lighting
    const hemiLight = new THREE.HemisphereLight(0xffd6c4, 0x2d5a36, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcb8c, 2.55);
    sunLight.position.set(14, 18, -56);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 190;
    sunLight.shadow.camera.left = -48;
    sunLight.shadow.camera.right = 48;
    sunLight.shadow.camera.top = 48;
    sunLight.shadow.camera.bottom = -48;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Soft rose-lavender sunrise sky fill light
    const rimLight = new THREE.DirectionalLight(0xffa6c9, 0.65);
    rimLight.position.set(-24, 22, 18);
    scene.add(rimLight);

    // 1. Sunrise Sky Dome + Low Sun + Optical Double Rainbow
    const skyGeo = new THREE.SphereGeometry(340, 44, 30);
    const skyUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SUNRISE_VERTEX_SHADER,
      fragmentShader: SUNRISE_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 2. Sunrise-Reflective Garden River / Mirror Lake
    const corridorLen = (stationCount + 5) * STATION_SPACING;
    const waterGeo = new THREE.PlaneGeometry(54, corridorLen + 110, 44, 120);
    waterGeo.rotateX(-Math.PI / 2);
    const waterUniforms = {
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
    };
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      uniforms: waterUniforms,
      transparent: true,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(0, -1.6, -corridorLen * 0.42);
    scene.add(waterMesh);

    // 3. Terraced Botanical Garden Hills flanking the river + distant sunrise horizon hills
    const valleyGeo = new THREE.PlaneGeometry(210, corridorLen + 130, 80, 130);
    valleyGeo.rotateX(-Math.PI / 2);
    const vPos = valleyGeo.attributes.position as THREE.BufferAttribute;
    const vColors = new Float32Array(vPos.count * 3);
    const tmpColor = new THREE.Color();

    const getValleyHeight = (x: number, z: number): number => {
      const absX = Math.abs(x);
      if (absX <= 8.5) return -3.4;
      const bank = Math.min((absX - 8.5) / 10.5, 1.0);
      const smoothBank = bank * bank * (3.0 - 2.0 * bank);
      // Gentle garden promenade terrace near the river (|x| 11..19), then rolling garden hills
      const terrace = absX < 20 ? 0.55 : 1.0;
      const rolling =
        (Math.sin(x * 0.07) * Math.cos(z * 0.05) * 3.4 +
          Math.sin(x * 0.16 + z * 0.11) * 1.1) *
        terrace;
      const bgHills = Math.pow(Math.max(absX - 24, 0) / 36, 1.6) * 19.0;
      return -2.2 + smoothBank * (3.4 + rolling) + bgHills;
    };

    for (let i = 0; i < vPos.count; i++) {
      const x = vPos.getX(i);
      const z = vPos.getZ(i);
      const y = getValleyHeight(x, z);
      vPos.setY(i, y);

      // Garden palette: warm stone/sand bank -> manicured lawn -> wildflower meadow -> misty sunrise ridge
      const flowerPatch = Math.sin(x * 0.32) * Math.cos(z * 0.28);
      if (y < -1.0) {
        tmpColor.setRGB(0.68, 0.58, 0.46);
      } else if (y < 4.2) {
        if (flowerPatch > 0.62) {
          // Warm wildflower garden meadow tint
          tmpColor.setRGB(0.46, 0.56, 0.24);
        } else {
          const t = (y + 1.0) / 5.2;
          tmpColor.setRGB(
            0.16 + t * 0.12,
            0.44 + t * 0.15,
            0.18 + t * 0.05,
          );
        }
      } else if (y < 12.0) {
        const t = (y - 4.2) / 7.8;
        tmpColor.setRGB(
          0.24 + t * 0.16,
          0.48 - t * 0.08,
          0.22 + t * 0.12,
        );
      } else {
        tmpColor.setRGB(0.58, 0.50, 0.54);
      }

      vColors[i * 3] = tmpColor.r;
      vColors[i * 3 + 1] = tmpColor.g;
      vColors[i * 3 + 2] = tmpColor.b;
    }
    valleyGeo.setAttribute("color", new THREE.BufferAttribute(vColors, 3));
    valleyGeo.computeVertexNormals();

    const valleyMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.02,
    });
    const valleyMesh = new THREE.Mesh(valleyGeo, valleyMat);
    valleyMesh.position.set(0, 0, -corridorLen * 0.42);
    valleyMesh.receiveShadow = true;
    scene.add(valleyMesh);

    // 4. Drifting Sunrise Blossom Petals & Golden Pollen Motes
    const moteCount = 420;
    const motePos = new Float32Array(moteCount * 3);
    const moteCol = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 48;
      motePos[i * 3 + 1] =
        0.4 + Math.abs((Math.sin(i * 78.233) * 19341.123) % 1) * 18;
      motePos[i * 3 + 2] =
        16 -
        Math.abs((Math.sin(i * 39.425) * 28411.71) % 1) *
          (stationCount * STATION_SPACING + 36);

      // Mix of warm sunrise gold and soft cherry-blossom pink
      if (i % 3 === 0) {
        tmpColor.setRGB(1.0, 0.78, 0.86);
      } else {
        tmpColor.setRGB(1.0, 0.90, 0.65);
      }
      moteCol[i * 3] = tmpColor.r;
      moteCol[i * 3 + 1] = tmpColor.g;
      moteCol[i * 3 + 2] = tmpColor.b;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute("color", new THREE.BufferAttribute(moteCol, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.21,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // 5. Load All 11 Blender-Generated Realistic PBR 3D Models (.glb)
    interface AnimatedProp {
      obj: THREE.Object3D;
      baseY: number;
      baseX: number;
      baseZ: number;
      ampY: number;
      speed: number;
      phase: number;
      driftX?: number;
      rotY?: number;
      orbitRadius?: number;
    }

    const blenderGroup = new THREE.Group();
    scene.add(blenderGroup);
    const animatedProps: AnimatedProp[] = [];
    const loader = new GLTFLoader();
    let disposed = false;

    const loadGlb = (url: string) =>
      new Promise<THREE.Group>((resolve, reject) => {
        loader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
      });

    Promise.all([
      loadGlb("/models/marble_arch.glb"),
      loadGlb("/models/floating_island.glb"),
      loadGlb("/models/blossom_tree.glb"),
      loadGlb("/models/pine_tree.glb"),
      loadGlb("/models/hot_air_balloon.glb"),
      loadGlb("/models/fluffy_cloud.glb"),
      loadGlb("/models/flower_bed.glb"),
      loadGlb("/models/garden_gazebo.glb"),
      loadGlb("/models/stone_lantern.glb"),
      loadGlb("/models/garden_bridge.glb"),
      loadGlb("/models/flock_bird.glb"),
    ])
      .then((loaded) => {
        const [
          archSrc,
          islandSrc,
          blossomSrc,
          pineSrc,
          balloonSrc,
          cloudSrc,
          flowerSrc,
          gazeboSrc,
          lanternSrc,
          bridgeSrc,
          birdSrc,
        ] = loaded;

        if (disposed) {
          loaded.forEach(disposeObjectTree);
          return;
        }

        // A. 8 Ornate Marble & Gold Arches framing each daily news station
        for (let s = 0; s < stationCount; s++) {
          const arch = archSrc.clone(true);
          const hue = (s / stationCount) % 1;
          arch.traverse((child) => {
            if (
              child instanceof THREE.Mesh &&
              child.material instanceof THREE.MeshStandardMaterial &&
              child.material.name.includes("PrismKeystone")
            ) {
              const mat = child.material.clone();
              mat.color.setHSL(hue, 0.85, 0.72);
              mat.emissive.setHSL(hue, 0.9, 0.55);
              mat.emissiveIntensity = 1.45;
              child.material = mat;
            }
          });
          enableShadows(arch);
          const z = -s * STATION_SPACING - 8;
          const x = Math.sin(s * 0.65) * 1.3;
          arch.position.set(x, -1.5, z);
          arch.scale.setScalar(1.18);
          blenderGroup.add(arch);
        }

        // B. Graceful Arched Garden Bridges spanning the river between stations
        for (let b = 0; b < 4; b++) {
          const bridge = bridgeSrc.clone(true);
          enableShadows(bridge);
          const z = -18 - b * (STATION_SPACING * 2);
          bridge.position.set(0, -1.1, z);
          bridge.scale.set(1.18, 1.0, 1.05);
          blenderGroup.add(bridge);
        }

        // C. Lush Riverside & Hillside Botanical Gardens (Flower Beds + Glowing Stone Lanterns)
        const totalSpan = stationCount * STATION_SPACING + 26;
        for (let i = 0; i < 48; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 8 - (i / 48) * totalSpan;
          const row = i % 3;
          const x = side * (10.8 + row * 4.2 + ((i * 5) % 4) * 0.7);
          const worldZOffset = z + corridorLen * 0.42;
          const groundY = getValleyHeight(x, worldZOffset);

          const bed = flowerSrc.clone(true);
          enableShadows(bed);
          bed.position.set(x, Math.max(groundY - 0.12, -0.7), z);
          bed.rotation.y = i * 0.9;
          bed.scale.setScalar(0.85 + (i % 4) * 0.18);
          blenderGroup.add(bed);
        }

        for (let i = 0; i < 32; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 6 - (i / 32) * totalSpan;
          const x = side * 9.8;
          const worldZOffset = z + corridorLen * 0.42;
          const groundY = getValleyHeight(x, worldZOffset);

          const lantern = lanternSrc.clone(true);
          enableShadows(lantern);
          lantern.position.set(x, Math.max(groundY - 0.05, -0.9), z);
          lantern.scale.setScalar(0.95);
          blenderGroup.add(lantern);
        }

        // D. Romantic Garden Gazebos nestled along overlooks & background garden hills
        for (let i = 0; i < 12; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = -2 - (i / 12) * totalSpan;
          const x = side * (15.5 + (i % 3) * 6.5);
          const worldZOffset = z + corridorLen * 0.42;
          const groundY = getValleyHeight(x, worldZOffset);

          const gazebo = gazeboSrc.clone(true);
          enableShadows(gazebo);
          gazebo.position.set(x, Math.max(groundY - 0.2, 0.2), z);
          gazebo.rotation.y = i * 0.6;
          gazebo.scale.setScalar(0.95 + (i % 3) * 0.14);
          blenderGroup.add(gazebo);
        }

        // E. Dense Background Cherry-Blossom & Alpine Pine Garden Groves
        for (let i = 0; i < 68; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 12 - (i / 68) * (totalSpan + 22);
          const x = side * (12.2 + ((i * 11) % 28));
          const worldZOffset = z + corridorLen * 0.42;
          const groundY = getValleyHeight(x, worldZOffset);

          const tree =
            i % 2 === 0 ? blossomSrc.clone(true) : pineSrc.clone(true);
          enableShadows(tree);
          const scale = 0.85 + ((i * 7) % 6) * 0.2;
          tree.scale.setScalar(scale);
          tree.position.set(x, Math.max(groundY - 0.25, 0.0), z);
          tree.rotation.y = i * 1.7;
          blenderGroup.add(tree);
        }

        // F. Floating Sky Islands crowned with Blossom Trees, Pines & Flower Beds
        for (let i = 0; i < 16; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 2 - (i / 16) * (stationCount * STATION_SPACING + 12);
          const x = side * (13.0 + ((i * 7) % 13));
          const y = 5.2 + ((i * 5) % 8) * 0.95;
          const islandScale = 0.88 + ((i * 3) % 5) * 0.16;

          const islandCluster = new THREE.Group();
          const island = islandSrc.clone(true);
          enableShadows(island);
          islandCluster.add(island);

          const mainTree =
            i % 3 === 0 ? pineSrc.clone(true) : blossomSrc.clone(true);
          enableShadows(mainTree);
          mainTree.position.set(0.25, 0.72, -0.15);
          mainTree.rotation.y = i * 1.3;
          mainTree.scale.setScalar(0.88);
          islandCluster.add(mainTree);

          const sideTree =
            i % 3 === 0 ? blossomSrc.clone(true) : pineSrc.clone(true);
          enableShadows(sideTree);
          sideTree.position.set(-0.95, 0.68, 0.45);
          sideTree.rotation.y = i * 2.1;
          sideTree.scale.setScalar(0.62);
          islandCluster.add(sideTree);

          const miniBed = flowerSrc.clone(true);
          miniBed.position.set(0.55, 0.56, 0.78);
          miniBed.scale.setScalar(0.45);
          islandCluster.add(miniBed);

          islandCluster.position.set(x, y, z);
          islandCluster.scale.setScalar(islandScale);
          blenderGroup.add(islandCluster);

          animatedProps.push({
            obj: islandCluster,
            baseX: x,
            baseY: y,
            baseZ: z,
            ampY: 0.4 + (i % 3) * 0.14,
            speed: 0.42 + (i % 4) * 0.12,
            phase: i * 1.1,
            rotY: 0.0008 * side,
          });
        }

        // G. Rainbow Hot-Air Balloons rising through the golden sunrise sky
        for (let i = 0; i < 12; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const balloon = balloonSrc.clone(true);
          enableShadows(balloon);
          const x = side * (11.5 + ((i * 9) % 20));
          const y = 10.5 + ((i * 4) % 7) * 1.3;
          const z = -4 - i * (STATION_SPACING * 0.82);
          const scale = 0.95 + (i % 3) * 0.28;
          balloon.scale.setScalar(scale);
          balloon.position.set(x, y, z);
          blenderGroup.add(balloon);

          animatedProps.push({
            obj: balloon,
            baseX: x,
            baseY: y,
            baseZ: z,
            ampY: 0.95,
            speed: 0.34 + (i % 3) * 0.1,
            phase: i * 1.5,
            rotY: 0.0022 * side,
          });
        }

        // H. Rose-Gold Sunrise Cumulus Clouds drifting overhead
        for (let i = 0; i < 22; i++) {
          const cloud = cloudSrc.clone(true);
          cloud.traverse((child) => {
            if (
              child instanceof THREE.Mesh &&
              child.material instanceof THREE.MeshStandardMaterial
            ) {
              const mat = child.material.clone();
              mat.color.setRGB(1.0, 0.88, 0.84);
              mat.emissive.setRGB(1.0, 0.68, 0.56);
              mat.emissiveIntensity = 0.24;
              child.material = mat;
            }
          });
          const side = i % 2 === 0 ? -1 : 1;
          const x = side * (6 + ((i * 13) % 38));
          const y = 18.5 + ((i * 5) % 9) * 1.6;
          const z = 4 - (i / 22) * (stationCount * STATION_SPACING + 48);
          cloud.scale.set(
            1.9 + (i % 4) * 0.65,
            1.15 + (i % 3) * 0.35,
            1.6 + (i % 3) * 0.5,
          );
          cloud.position.set(x, y, z);
          cloud.rotation.y = (i * 0.8) % Math.PI;
          blenderGroup.add(cloud);

          animatedProps.push({
            obj: cloud,
            baseX: x,
            baseY: y,
            baseZ: z,
            ampY: 0.24,
            speed: 0.18,
            phase: i * 0.9,
            driftX: 1.6,
          });
        }

        // I. Soaring Flocks of Sunrise Birds circling gently over the gardens
        for (let i = 0; i < 18; i++) {
          const bird = birdSrc.clone(true);
          const x = ((i % 2 === 0 ? -1 : 1) * (4 + (i % 5) * 3.5));
          const y = 8.5 + (i % 6) * 1.4;
          const z = -10 - (i / 18) * (stationCount * STATION_SPACING);
          bird.scale.setScalar(0.52 + (i % 3) * 0.14);
          bird.position.set(x, y, z);
          blenderGroup.add(bird);

          animatedProps.push({
            obj: bird,
            baseX: x,
            baseY: y,
            baseZ: z,
            ampY: 0.55,
            speed: 0.55 + (i % 4) * 0.12,
            phase: i * 1.3,
            orbitRadius: 4.5 + (i % 4) * 1.8,
          });
        }
      })
      .catch(() => {
        // Scene remains rich with sunrise sky, double rainbow, water, and valley
      });

    // Smooth pointer parallax
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const handlePointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.y = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = Math.max(container.clientHeight || window.innerHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", handleResize);

    // Animation loop
    let rafId = 0;
    let smoothProgress = targetProgressRef.current;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.075;
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.055;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.055;

      const targetZ = 10 - smoothProgress * STATION_SPACING;
      const camX =
        Math.sin(smoothProgress * 0.65) * 1.2 + pointer.smoothX * 1.6;
      const camY =
        4.3 + Math.sin(elapsed * 0.6) * 0.22 - pointer.smoothY * 0.8;

      camera.position.set(camX, camY, targetZ);
      camera.lookAt(
        Math.sin((smoothProgress + 0.65) * 0.65) * 1.3 + pointer.smoothX * 0.35,
        3.9 - pointer.smoothY * 0.25,
        targetZ - 26,
      );

      // Keep sky & sunrise shadow frustum centered around camera
      skyDome.position.copy(camera.position);
      sunLight.position.set(camX + 14, 18, targetZ - 56);
      sunLight.target.position.set(camX, 0, targetZ - 14);
      sunLight.target.updateMatrixWorld();

      // Update shaders
      skyUniforms.uTime.value = elapsed;
      skyUniforms.uProgress.value = smoothProgress;
      waterUniforms.uTime.value = elapsed;
      waterUniforms.uCamPos.value.copy(camera.position);

      // Animate Blender 3D models
      if (activeRef.current) {
        for (const prop of animatedProps) {
          prop.obj.position.y =
            prop.baseY + Math.sin(elapsed * prop.speed + prop.phase) * prop.ampY;
          if (prop.orbitRadius) {
            const angle = elapsed * prop.speed * 0.45 + prop.phase;
            prop.obj.position.x =
              prop.baseX + Math.cos(angle) * prop.orbitRadius;
            prop.obj.position.z =
              prop.baseZ + Math.sin(angle) * prop.orbitRadius;
            prop.obj.rotation.y = -angle;
          } else {
            if (prop.driftX) {
              prop.obj.position.x =
                prop.baseX +
                Math.sin(elapsed * 0.08 + prop.phase) * prop.driftX;
            }
            if (prop.rotY) {
              prop.obj.rotation.y += prop.rotY;
            }
          }
        }
        motes.position.y = Math.sin(elapsed * 0.45) * 0.35;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      disposeObjectTree(blenderGroup);
      skyGeo.dispose();
      skyMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      valleyGeo.dispose();
      valleyMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stationCount]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="rainbow-fallback-bg fixed inset-0 h-full w-full overflow-hidden"
    />
  );
}
