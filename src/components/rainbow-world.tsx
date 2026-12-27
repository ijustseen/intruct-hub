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

const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uProgress;
  varying vec3 vDir;

  vec3 spectralColor(float t) {
    // Realistic optical rainbow spectrum: 0 = violet, 1 = red
    vec3 c0 = vec3(0.45, 0.20, 0.88); // violet
    vec3 c1 = vec3(0.16, 0.48, 0.96); // blue
    vec3 c2 = vec3(0.14, 0.82, 0.78); // cyan
    vec3 c3 = vec3(0.28, 0.86, 0.36); // green
    vec3 c4 = vec3(0.99, 0.88, 0.22); // yellow
    vec3 c5 = vec3(0.99, 0.54, 0.16); // orange
    vec3 c6 = vec3(0.94, 0.22, 0.28); // red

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
    float elev = clamp(d.y, -0.2, 1.0);

    // Realistic golden-hour / bright daylight Rayleigh sky gradient
    vec3 zenith = vec3(0.19, 0.50, 0.88);
    vec3 midSky = vec3(0.48, 0.76, 0.96);
    vec3 horizon = vec3(0.99, 0.90, 0.82);
    vec3 belowHorizon = vec3(0.76, 0.86, 0.94);

    vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.28, max(elev, 0.0)));
    sky = mix(sky, zenith, smoothstep(0.22, 0.85, max(elev, 0.0)));
    if (elev < 0.0) {
      sky = mix(horizon, belowHorizon, smoothstep(0.0, -0.18, elev));
    }

    // Warm golden sun disc + atmospheric Mie scattering halo
    vec3 sunDir = normalize(vec3(0.42, 0.36, -0.83));
    float sunDot = max(dot(d, sunDir), 0.0);
    float sunHalo = pow(sunDot, 7.0) * 0.38 + pow(sunDot, 48.0) * 0.45;
    float sunDisc = smoothstep(0.9975, 0.9993, sunDot) * 1.4;
    sky += vec3(1.0, 0.92, 0.76) * sunHalo + vec3(1.0, 0.98, 0.90) * sunDisc;

    // Realistic optical primary + secondary double rainbow spanning ahead (-Z)
    vec3 bowCenter = normalize(vec3(sin(uProgress * 0.15) * 0.12, -0.14, -1.0));
    float ang = acos(clamp(dot(d, bowCenter), -1.0, 1.0));

    // Primary bow around ~0.58 rad (33 deg visual framing)
    float pDist = (ang - 0.52) / 0.11;
    if (pDist > 0.0 && pDist < 1.0 && d.y > -0.02) {
      float archFade = smoothstep(-0.02, 0.12, d.y);
      float bandProfile = sin(pDist * 3.14159265);
      float shimmer = 0.92 + 0.08 * sin(uTime * 0.7 + d.x * 6.0);
      vec3 bowCol = spectralColor(pDist);
      sky = mix(sky, sky + bowCol * 0.65, bandProfile * archFade * 0.58 * shimmer);
    }

    // Fainter inverted secondary rainbow outside the primary bow
    float sDist = (ang - 0.74) / 0.13;
    if (sDist > 0.0 && sDist < 1.0 && d.y > 0.02) {
      float archFade = smoothstep(0.02, 0.18, d.y);
      float bandProfile = sin(sDist * 3.14159265);
      vec3 bowCol = spectralColor(1.0 - sDist);
      sky = mix(sky, sky + bowCol * 0.45, bandProfile * archFade * 0.24);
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
    float w1 = sin(worldPos.x * 0.45 + uTime * 1.1) * 0.08;
    float w2 = cos(worldPos.z * 0.35 - uTime * 1.4) * 0.07;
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
    // Procedural micro-wave normal perturbation
    float nx = cos(vWorldPos.x * 0.9 + uTime * 1.3) * 0.055 +
               sin(vWorldPos.z * 1.4 - uTime * 1.8) * 0.04;
    float nz = sin(vWorldPos.z * 0.85 - uTime * 1.5) * 0.055 +
               cos(vWorldPos.x * 1.3 + uTime * 1.1) * 0.04;
    vec3 N = normalize(vec3(nx, 1.0, nz));
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 sunDir = normalize(vec3(0.42, 0.36, -0.83));

    // Fresnel reflection between turquoise water depth and bright sky
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    vec3 deepWater = vec3(0.08, 0.42, 0.58);
    vec3 shallowWater = vec3(0.16, 0.64, 0.72);
    vec3 skyReflect = vec3(0.76, 0.90, 0.99);

    // Subtle rainbow reflection shimmer on the water
    float rbPhase = fract(vWorldPos.x * 0.04 + vWorldPos.z * 0.015 + uTime * 0.03);
    vec3 rbTint = 0.5 + 0.5 * cos(6.28318 * (rbPhase + vec3(0.0, 0.33, 0.67)));

    vec3 waterCol = mix(deepWater, shallowWater, smoothstep(18.0, 2.0, abs(vWorldPos.x)));
    waterCol = mix(waterCol, mix(skyReflect, rbTint, 0.22), clamp(fresnel * 0.85 + 0.12, 0.0, 0.92));

    // Sun specular sparkle
    vec3 H = normalize(sunDir + V);
    float spec = pow(max(dot(N, H), 0.0), 140.0);
    waterCol += vec3(1.0, 0.96, 0.84) * spec * 1.35;

    // Distance atmospheric fog blend
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * 0.0082, 2.0));
    vec3 fogColor = vec3(0.86, 0.93, 1.0);
    waterCol = mix(waterCol, fogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(waterCol, 0.94);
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
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xdceeff, 0.0082);

    // PBR image-based lighting (IBL) via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(56, initW / initH, 0.2, 420);
    camera.position.set(0, 4.4, 12);

    // Realistic Daylight Lighting
    const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x3b6e44, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sunLight.position.set(28, 36, -24);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 180;
    sunLight.shadow.camera.left = -45;
    sunLight.shadow.camera.right = 45;
    sunLight.shadow.camera.top = 45;
    sunLight.shadow.camera.bottom = -45;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    scene.add(sunLight.target);

    // 1. Physically-Inspired Atmospheric Sky + Sun + Double Rainbow
    const skyGeo = new THREE.SphereGeometry(320, 40, 28);
    const skyUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 2. Realistic Shimmering Sunlit River / Mirror Lake
    const corridorLen = (stationCount + 5) * STATION_SPACING;
    const waterGeo = new THREE.PlaneGeometry(54, corridorLen + 80, 44, 120);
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

    // 3. Sculpted Rolling Emerald & Wildflower Valley Hills flanking the river
    const valleyGeo = new THREE.PlaneGeometry(180, corridorLen + 100, 72, 120);
    valleyGeo.rotateX(-Math.PI / 2);
    const vPos = valleyGeo.attributes.position as THREE.BufferAttribute;
    const vColors = new Float32Array(vPos.count * 3);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < vPos.count; i++) {
      const x = vPos.getX(i);
      const z = vPos.getZ(i);
      const absX = Math.abs(x);

      // Carve a calm river channel down the center (|x| < 11)
      let y = -3.4;
      if (absX > 9.5) {
        const bank = Math.min((absX - 9.5) / 14.0, 1.0);
        const smoothBank = bank * bank * (3.0 - 2.0 * bank);
        const rolling =
          Math.sin(x * 0.065) * Math.cos(z * 0.045) * 4.2 +
          Math.sin(x * 0.14 + z * 0.09) * 1.45;
        const mountainRise = Math.pow(Math.max(absX - 24, 0) / 38, 1.65) * 18.0;
        y = -2.4 + smoothBank * (4.4 + rolling) + mountainRise;
      }
      vPos.setY(i, y);

      // Realistic elevation coloring: sandy riverbank -> lush meadow -> sunlit ridge -> alpine stone
      if (y < -1.1) {
        tmpColor.setRGB(0.62, 0.56, 0.44);
      } else if (y < 4.5) {
        const t = (y + 1.1) / 5.6;
        tmpColor.setRGB(
          0.16 + t * 0.12,
          0.42 + t * 0.14,
          0.17 + t * 0.05,
        );
      } else if (y < 12.0) {
        const t = (y - 4.5) / 7.5;
        tmpColor.setRGB(
          0.26 + t * 0.14,
          0.52 - t * 0.08,
          0.21 + t * 0.12,
        );
      } else {
        tmpColor.setRGB(0.56, 0.56, 0.59);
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

    // 4. Warm Sunlit Pollen / Bokeh Motes
    const moteCount = 320;
    const motePos = new Float32Array(moteCount * 3);
    const moteCol = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 42;
      motePos[i * 3 + 1] =
        0.5 + Math.abs((Math.sin(i * 78.233) * 19341.123) % 1) * 18;
      motePos[i * 3 + 2] =
        14 -
        Math.abs((Math.sin(i * 39.425) * 28411.71) % 1) *
          (stationCount * STATION_SPACING + 30);

      tmpColor.setHSL((0.12 + (i % 7) * 0.13) % 1, 0.72, 0.85);
      moteCol[i * 3] = tmpColor.r;
      moteCol[i * 3 + 1] = tmpColor.g;
      moteCol[i * 3 + 2] = tmpColor.b;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute("color", new THREE.BufferAttribute(moteCol, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.19,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // 5. Load Blender-Generated Realistic PBR 3D Models (.glb)
    interface AnimatedProp {
      obj: THREE.Object3D;
      baseY: number;
      baseX: number;
      ampY: number;
      speed: number;
      phase: number;
      driftX?: number;
      rotY?: number;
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
    ])
      .then(([archSrc, islandSrc, blossomSrc, pineSrc, balloonSrc, cloudSrc]) => {
        if (disposed) {
          [archSrc, islandSrc, blossomSrc, pineSrc, balloonSrc, cloudSrc].forEach(
            disposeObjectTree,
          );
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
              mat.emissiveIntensity = 1.4;
              child.material = mat;
            }
          });
          enableShadows(arch);
          const z = -s * STATION_SPACING - 8;
          const x = Math.sin(s * 0.65) * 1.4;
          arch.position.set(x, -1.5, z);
          arch.scale.setScalar(1.18);
          blenderGroup.add(arch);
        }

        // B. Floating Sky Islands crowned with Blender Blossom & Pine Trees
        for (let i = 0; i < 16; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 2 - (i / 16) * (stationCount * STATION_SPACING + 10);
          const x = side * (12.5 + ((i * 7) % 12));
          const y = 3.2 + ((i * 5) % 8) * 0.9;
          const islandScale = 0.85 + ((i * 3) % 5) * 0.16;

          const islandCluster = new THREE.Group();
          const island = islandSrc.clone(true);
          enableShadows(island);
          islandCluster.add(island);

          // Plant a cherry blossom tree and/or alpine pine atop the island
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

          islandCluster.position.set(x, y, z);
          islandCluster.scale.setScalar(islandScale);
          blenderGroup.add(islandCluster);

          animatedProps.push({
            obj: islandCluster,
            baseX: x,
            baseY: y,
            ampY: 0.42 + (i % 3) * 0.14,
            speed: 0.45 + (i % 4) * 0.12,
            phase: i * 1.1,
            rotY: 0.0008 * side,
          });
        }

        // C. Trees planted along the sunlit green valley hills
        for (let i = 0; i < 36; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const z = 8 - (i / 36) * (stationCount * STATION_SPACING + 20);
          const x = side * (13.5 + ((i * 11) % 16));
          const tree =
            i % 3 === 1 ? blossomSrc.clone(true) : pineSrc.clone(true);
          enableShadows(tree);
          const scale = 0.95 + ((i * 7) % 6) * 0.18;
          tree.scale.setScalar(scale);
          tree.position.set(x, 1.4 + ((i * 3) % 4) * 0.6, z);
          tree.rotation.y = i * 1.7;
          blenderGroup.add(tree);
        }

        // D. Rainbow Hot-Air Balloons drifting across the sky
        for (let i = 0; i < 10; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const balloon = balloonSrc.clone(true);
          enableShadows(balloon);
          const x = side * (11 + ((i * 9) % 18));
          const y = 9.5 + ((i * 4) % 7) * 1.3;
          const z = -6 - i * (STATION_SPACING * 0.95);
          const scale = 0.95 + (i % 3) * 0.28;
          balloon.scale.setScalar(scale);
          balloon.position.set(x, y, z);
          blenderGroup.add(balloon);

          animatedProps.push({
            obj: balloon,
            baseX: x,
            baseY: y,
            ampY: 0.95,
            speed: 0.35 + (i % 3) * 0.1,
            phase: i * 1.5,
            rotY: 0.0022 * side,
          });
        }

        // E. Sculpted Cumulus Clouds drifting overhead
        for (let i = 0; i < 18; i++) {
          const cloud = cloudSrc.clone(true);
          const side = i % 2 === 0 ? -1 : 1;
          const x = side * (8 + ((i * 13) % 34));
          const y = 18 + ((i * 5) % 9) * 1.6;
          const z = 4 - (i / 18) * (stationCount * STATION_SPACING + 40);
          cloud.scale.set(
            1.8 + (i % 4) * 0.6,
            1.2 + (i % 3) * 0.35,
            1.6 + (i % 3) * 0.5,
          );
          cloud.position.set(x, y, z);
          cloud.rotation.y = (i * 0.8) % Math.PI;
          blenderGroup.add(cloud);

          animatedProps.push({
            obj: cloud,
            baseX: x,
            baseY: y,
            ampY: 0.25,
            speed: 0.2,
            phase: i * 0.9,
            driftX: 1.4,
          });
        }
      })
      .catch(() => {
        // Scene remains vibrant with realistic sky, rainbow, water, and valley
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

      // Keep sky & shadow frustum centered around camera
      skyDome.position.copy(camera.position);
      sunLight.position.set(camX + 28, 36, targetZ - 24);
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
          if (prop.driftX) {
            prop.obj.position.x =
              prop.baseX +
              Math.sin(elapsed * 0.08 + prop.phase) * prop.driftX;
          }
          if (prop.rotY) {
            prop.obj.rotation.y += prop.rotY;
          }
        }
        motes.position.y = Math.sin(elapsed * 0.4) * 0.3;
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
