import { PerspectiveCamera, View, shaderMaterial } from "@react-three/drei";
import { extend, useFrame, type ThreeElement } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

// Custom GLSL shader (precision mediump float in BOTH shaders for Safari/mobile):
// - Dynamically synced to live `state.camera.aspect` every frame so resizing the
//   Zone A Bottom-Right pane (45% -> 72%) NEVER over-zooms or crops the image!
// - Smooth grayscale -> full color reveal + subtle pointer ripple on hover.
const ProjectShaderMaterial = shaderMaterial(
  {
    uTexture: null as THREE.Texture | null,
    uHover: 0,
    uTime: 0,
    uMouse: new THREE.Vector2(0.5, 0.5),
    uImageAspect: 2.08,
    uPlaneAspect: 2.1,
  },
  // Vertex Shader
  `
    precision mediump float;
    varying vec2 vUv;
    uniform float uHover;
    uniform float uTime;
    uniform vec2 uMouse;

    void main() {
      vUv = uv;
      vec3 pos = position;
      float dist = distance(uv, uMouse);
      float ripple = sin(dist * 10.0 - uTime * 3.5) * exp(-dist * 3.5) * uHover * 0.08;
      pos.z += ripple;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader
  `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float uHover;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uImageAspect;
    uniform float uPlaneAspect;

    // Fit cleanly with exact aspect match (zero over-zoom cropping)
    vec2 fitUv(vec2 uv, float imgAspect, float planeAspect) {
      vec2 ratio = vec2(
        min(planeAspect / imgAspect, 1.0),
        min(imgAspect / planeAspect, 1.0)
      );
      return uv * ratio + (1.0 - ratio) * 0.5;
    }

    void main() {
      vec2 uv = fitUv(vUv, uImageAspect, uPlaneAspect);

      // Gentle 3% zoom on hover only
      uv = (uv - 0.5) / (1.0 + uHover * 0.035) + 0.5;

      vec2 dir = vUv - uMouse;
      float dist = length(dir);
      float wave = sin(dist * 14.0 - uTime * 4.0) * exp(-dist * 4.2) * uHover * 0.01;
      vec2 warpedUv = clamp(uv + normalize(dir + 0.0001) * wave, 0.001, 0.999);

      float shift = uHover * 0.0025 * exp(-dist * 2.5);
      float r = texture2D(uTexture, clamp(warpedUv + vec2(shift, 0.0), 0.001, 0.999)).r;
      float g = texture2D(uTexture, warpedUv).g;
      float b = texture2D(uTexture, clamp(warpedUv - vec2(shift, 0.0), 0.001, 0.999)).b;
      vec3 color = vec3(r, g, b);

      float lum = dot(color, vec3(0.299, 0.587, 0.114));
      vec3 gray = vec3(lum * 0.96 + 0.02);
      vec3 finalColor = mix(gray, color, uHover);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `,
);

extend({ ProjectShaderMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    projectShaderMaterial: ThreeElement<typeof ProjectShaderMaterial>;
  }
}

type ShaderPlaneProps = {
  image: string;
  hoveredRef: RefObject<boolean>;
  mouseRef: RefObject<{ x: number; y: number }>;
};

const ShaderPlane = ({ image, hoveredRef, mouseRef }: ShaderPlaneProps) => {
  const matRef = useRef<
    THREE.ShaderMaterial & {
      uHover: number;
      uTime: number;
      uMouse: THREE.Vector2;
      uImageAspect: number;
      uPlaneAspect: number;
      uTexture: THREE.Texture | null;
    }
  >(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 24, 16), []);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(image, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.minFilter = THREE.LinearFilter;
      loaded.magFilter = THREE.LinearFilter;
      setTexture(loaded);
    });
    return () => {
      active = false;
    };
  }, [image]);

  useEffect(() => {
    return () => {
      geo.dispose();
    };
  }, [geo]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const mat = matRef.current;
    const mesh = meshRef.current;
    if (!mat || !mesh) return;

    // Derive exact world-space plane size from Drei View's live camera.aspect every frame!
    // Fixes over-zoom bug when Zone A's Bottom-Right container dynamically resizes 45% -> 72%.
    const cam = state.camera as THREE.PerspectiveCamera;
    const liveAspect = Math.max(0.2, cam.aspect || 2.1);
    const vFovRad = (cam.fov * Math.PI) / 180;
    const livePlaneH = 2 * Math.tan(vFovRad / 2) * cam.position.z;
    const livePlaneW = livePlaneH * liveAspect;

    const targetHover = hoveredRef.current ? 1 : 0;
    mat.uHover = THREE.MathUtils.lerp(mat.uHover, targetHover, dt * 6);
    mat.uTime = state.clock.elapsedTime;
    mat.uMouse.x = THREE.MathUtils.lerp(mat.uMouse.x, mouseRef.current.x, dt * 8);
    mat.uMouse.y = THREE.MathUtils.lerp(mat.uMouse.y, mouseRef.current.y, dt * 8);

    const img = texture?.image as { width?: number; height?: number } | undefined;
    if (img?.width && img?.height) {
      mat.uImageAspect = img.width / img.height;
    }
    mat.uPlaneAspect = liveAspect;

    const rx = hoveredRef.current ? (0.5 - mouseRef.current.y) * 0.05 : 0;
    const ry = hoveredRef.current ? (mouseRef.current.x - 0.5) * 0.05 : 0;
    mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, rx, dt * 6);
    mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, ry, dt * 6);

    const pad = 1 + mat.uHover * 0.02;
    mesh.scale.set(livePlaneW * pad, livePlaneH * pad, 1);
  });

  if (!texture) return null;

  return (
    <mesh ref={meshRef} geometry={geo}>
      <projectShaderMaterial ref={matRef} uTexture={texture} toneMapped={false} />
    </mesh>
  );
};

type ProjectPlaneSceneProps = {
  image: string;
  hoveredRef: RefObject<boolean>;
  mouseRef: RefObject<{ x: number; y: number }>;
};

const ProjectPlaneScene = ({
  image,
  hoveredRef,
  mouseRef,
}: ProjectPlaneSceneProps) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={35} near={0.1} far={20} />
      <ShaderPlane image={image} hoveredRef={hoveredRef} mouseRef={mouseRef} />
    </View>
  );
};

export default ProjectPlaneScene;
