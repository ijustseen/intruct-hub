"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface RainbowWorldProps {
  /** Continuous scroll/navigation progress from 0 to (stationCount - 1) */
  progress: number;
  stationCount: number;
  active: boolean;
}

const STATION_SPACING = 18;

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uHueShift;
  varying vec3 vWorldPosition;

  vec3 hsl2rgb(vec3 c) {
    vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float y = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float angle = atan(dir.z, dir.x) / 6.2831853 + 0.5;

    float wave = sin(angle * 12.566 + uTime * 0.35 + dir.y * 3.0) * 0.06;
    float hue = fract(y * 0.58 + angle * 0.28 + uHueShift + uTime * 0.025 + wave);

    float sat = mix(0.82, 0.68, smoothstep(0.35, 0.9, y));
    float light = mix(0.62, 0.78, smoothstep(0.15, 0.85, y));

    vec3 color = hsl2rgb(vec3(hue, sat, light));

    // Soft sunlit horizon glow
    float horizon = exp(-abs(dir.y - 0.04) * 5.5);
    color = mix(color, vec3(1.0, 0.95, 0.98), horizon * 0.42);

    gl_FragColor = vec4(color, 1.0);
  }
`;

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf8d7ff, 0.0115);

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || window.innerWidth) /
        Math.max(container.clientHeight || window.innerHeight, 1),
      0.1,
      360,
    );
    camera.position.set(0, 2.8, 10);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.25);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff4e8, 1.5);
    sunLight.position.set(16, 28, 18);
    scene.add(sunLight);

    const fillLight = new THREE.PointLight(0xff77dd, 2.5, 90);
    fillLight.position.set(-10, 8, 5);
    scene.add(fillLight);

    const mintLight = new THREE.PointLight(0x55ffe0, 2.2, 90);
    mintLight.position.set(10, 6, -20);
    scene.add(mintLight);

    // 1. Rainbow Sky Dome
    const skyGeo = new THREE.SphereGeometry(220, 32, 24);
    const skyUniforms = {
      uTime: { value: 0 },
      uHueShift: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 2. Sweeping Rainbow Wave Terrain / Ribbon
    const corridorLength = (stationCount + 4) * STATION_SPACING;
    const floorGeo = new THREE.PlaneGeometry(76, corridorLength, 48, 120);
    floorGeo.rotateX(-Math.PI / 2);

    const floorPos = floorGeo.attributes.position as THREE.BufferAttribute;
    const floorColors = new Float32Array(floorPos.count * 3);
    const baseY = new Float32Array(floorPos.count);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < floorPos.count; i++) {
      const x = floorPos.getX(i);
      const z = floorPos.getZ(i);
      // Valley in the center, rolling rainbow hills on the sides
      const edgeLift = Math.pow(Math.abs(x) / 22, 1.8) * 3.8;
      const hill =
        Math.sin(x * 0.16) * Math.cos(z * 0.08) * 1.4 + edgeLift;
      baseY[i] = hill;
      floorPos.setY(i, hill);

      const hue = (((x * 0.015 + z * 0.008) % 1) + 1) % 1;
      tmpColor.setHSL(hue, 0.85, 0.62);
      floorColors[i * 3] = tmpColor.r;
      floorColors[i * 3 + 1] = tmpColor.g;
      floorColors[i * 3 + 2] = tmpColor.b;
    }
    floorGeo.setAttribute("color", new THREE.BufferAttribute(floorColors, 3));
    floorGeo.computeVertexNormals();

    const floorMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.28,
      metalness: 0.18,
      transparent: true,
      opacity: 0.9,
      flatShading: true,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -3.8, -corridorLength * 0.42);
    scene.add(floorMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const floorWire = new THREE.Mesh(floorGeo, wireMat);
    floorWire.position.copy(floorMesh.position);
    floorWire.position.y += 0.04;
    scene.add(floorWire);

    // 3. Rainbow Arch Gates (one per news station + entrance)
    const archGroup = new THREE.Group();
    const archGeos: THREE.BufferGeometry[] = [];
    const archMats: THREE.Material[] = [];

    const bandRadii = [11.2, 10.1, 9.0, 7.9];
    const bandGeoList = bandRadii.map(
      (r) => new THREE.TorusGeometry(r, 0.34, 14, 56, Math.PI),
    );
    archGeos.push(...bandGeoList);

    for (let s = 0; s < stationCount + 1; s++) {
      const z = -s * STATION_SPACING - 6;
      const gate = new THREE.Group();
      gate.position.set(Math.sin(s * 0.7) * 1.4, -2.8, z);

      bandGeoList.forEach((geo, bIdx) => {
        const hue = (s / stationCount + bIdx * 0.14) % 1;
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color().setHSL(hue, 0.92, 0.62),
          emissive: new THREE.Color().setHSL(hue, 0.95, 0.45),
          emissiveIntensity: 0.55,
          roughness: 0.2,
          metalness: 0.25,
        });
        archMats.push(mat);
        const mesh = new THREE.Mesh(geo, mat);
        gate.add(mesh);
      });

      archGroup.add(gate);
    }
    scene.add(archGroup);

    // 4. Floating Iridescent Crystals
    interface FloatingCrystal {
      mesh: THREE.Mesh;
      baseY: number;
      speed: number;
      phase: number;
      rotSpeed: THREE.Vector3;
    }

    const crystals: FloatingCrystal[] = [];
    const crystalGeos = [
      new THREE.OctahedronGeometry(1.1, 0),
      new THREE.IcosahedronGeometry(0.95, 0),
      new THREE.DodecahedronGeometry(0.85, 0),
    ];
    const crystalMats: THREE.Material[] = [];

    for (let i = 0; i < 54; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (7.5 + ((i * 37) % 18));
      const y = 1.0 + ((i * 19) % 14);
      const z = 4 - (i / 54) * (stationCount * STATION_SPACING + 24);
      const hue = (i * 0.073) % 1;

      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(hue, 0.92, 0.68),
        emissive: new THREE.Color().setHSL(hue, 0.9, 0.42),
        emissiveIntensity: 0.42,
        roughness: 0.14,
        metalness: 0.32,
        flatShading: true,
      });
      crystalMats.push(mat);

      const mesh = new THREE.Mesh(crystalGeos[i % crystalGeos.length], mat);
      const scale = 0.55 + ((i * 13) % 10) * 0.14;
      mesh.scale.setScalar(scale);
      mesh.position.set(x, y, z);
      scene.add(mesh);

      crystals.push({
        mesh,
        baseY: y,
        speed: 0.55 + (i % 5) * 0.18,
        phase: i * 0.8,
        rotSpeed: new THREE.Vector3(
          0.004 + (i % 3) * 0.002,
          0.006 + (i % 4) * 0.002,
          0.003 + (i % 2) * 0.002,
        ),
      });
    }

    // 5. Sparkling Rainbow Dust Particles
    const particleCount = 650;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 46;
      pPositions[i * 3 + 1] = Math.abs((Math.sin(i * 78.233) * 19341.123) % 1) * 24 - 2;
      pPositions[i * 3 + 2] =
        12 - Math.abs((Math.sin(i * 39.425) * 28411.71) % 1) * (stationCount * STATION_SPACING + 40);

      tmpColor.setHSL((i / particleCount) % 1, 0.95, 0.78);
      pColors[i * 3] = tmpColor.r;
      pColors[i * 3 + 1] = tmpColor.g;
      pColors[i * 3 + 2] = tmpColor.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.28,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer parallax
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

      smoothProgress += (targetProgressRef.current - smoothProgress) * 0.08;
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.06;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.06;

      // Update sky uniforms
      skyUniforms.uTime.value = elapsed;
      skyUniforms.uHueShift.value = smoothProgress * 0.085;

      // Animate camera smoothly down the rainbow corridor
      const targetZ = 8 - smoothProgress * STATION_SPACING;
      const swayX = Math.sin(smoothProgress * 0.7) * 1.1 + pointer.smoothX * 1.45;
      const swayY = 2.6 + Math.sin(elapsed * 0.7) * 0.28 - pointer.smoothY * 0.75;

      camera.position.set(swayX, swayY, targetZ);
      camera.lookAt(
        Math.sin((smoothProgress + 0.6) * 0.7) * 1.2 + pointer.smoothX * 0.4,
        2.3 - pointer.smoothY * 0.3,
        targetZ - 24,
      );

      skyDome.position.copy(camera.position);
      fillLight.position.set(swayX - 9, 8, targetZ - 6);
      mintLight.position.set(swayX + 9, 6, targetZ - 18);

      // Gentle wave motion on rainbow floor
      if (activeRef.current) {
        for (let i = 0; i < floorPos.count; i++) {
          const x = floorPos.getX(i);
          const z = floorPos.getZ(i);
          const wave = Math.sin(elapsed * 1.25 + z * 0.14 + x * 0.12) * 0.36;
          floorPos.setY(i, baseY[i] + wave);
        }
        floorPos.needsUpdate = true;
      }

      // Float & rotate crystals
      for (const item of crystals) {
        item.mesh.position.y =
          item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.75;
        item.mesh.rotation.x += item.rotSpeed.x;
        item.mesh.rotation.y += item.rotSpeed.y;
        item.mesh.rotation.z += item.rotSpeed.z;
      }

      // Drift particles gently
      particles.rotation.z = Math.sin(elapsed * 0.12) * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      skyGeo.dispose();
      skyMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      wireMat.dispose();
      archGeos.forEach((g) => g.dispose());
      archMats.forEach((m) => m.dispose());
      crystalGeos.forEach((g) => g.dispose());
      crystalMats.forEach((m) => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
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
