import { PerspectiveCamera, View, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

const BUST_URL = "/models/marble-bust/marble_bust_01_1k.gltf";

type HeroArchitectureSceneProps = {
  pointerRef: RefObject<{ x: number; y: number }>;
};

// Real CC0 sculpted classical marble bust (Poly Haven marble_bust_01) framed in
// museum chiaroscuro lighting with a fluted pedestal and subtle brass meridian halo.
const MarbleBustMesh = () => {
  const { scene } = useGLTF(BUST_URL);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && mat.isMeshStandardMaterial) {
          const tuned = mat.clone();
          // Warm Pentelic marble balance under chiaroscuro spotlighting
          tuned.color = new THREE.Color("#f3ede2");
          tuned.roughness = 0.62;
          tuned.metalness = 0.04;
          mesh.material = tuned;
        }
      }
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    return () => {
      cloned.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };
  }, [cloned]);

  // Model bounds: y in [-0.028, 0.487], centered cleanly on the pedestal
  return (
    <primitive
      object={cloned}
      scale={4.85}
      position={[-0.06, -1.28, 0]}
    />
  );
};

// Lightweight marble silhouette shown briefly while the 1k glTF streams in
const BustLoadingPlinth = () => (
  <group position={[0, -0.1, 0]}>
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.52, 24, 24]} />
      <meshStandardMaterial color="#e6dfd1" roughness={0.65} metalness={0.05} />
    </mesh>
    <mesh position={[0, -0.58, 0]}>
      <cylinderGeometry args={[0.42, 0.72, 0.9, 24]} />
      <meshStandardMaterial color="#ded6c6" roughness={0.68} metalness={0.05} />
    </mesh>
  </group>
);

const ClassicalBustDiorama = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const assemblyRef = useRef<THREE.Group>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const sp = Math.min(1, Math.max(0, heroScrollState.progress * 3.5));

    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;

    if (assemblyRef.current) {
      // Gentle heroic museum turntable + cursor gaze + scroll turn
      const targetRotY = -0.18 + px * 0.42 + sp * 0.65 + Math.sin(t * 0.35) * 0.08;
      const targetRotX = 0.04 + py * 0.14 - sp * 0.1;
      const targetPosY = 0.14 + Math.sin(t * 0.65) * 0.03;

      assemblyRef.current.rotation.y = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.y,
        targetRotY,
        dt * 4,
      );
      assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.x,
        targetRotX,
        dt * 4,
      );
      assemblyRef.current.position.y = THREE.MathUtils.lerp(
        assemblyRef.current.position.y,
        targetPosY,
        dt * 3,
      );
    }

    // Slow classical celestial meridian rings behind the sculpture
    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z = t * 0.09;
      outerHaloRef.current.rotation.y = Math.sin(t * 0.25) * 0.18;
    }
    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.z = -t * 0.13;
      innerHaloRef.current.rotation.x = 0.38 + Math.cos(t * 0.22) * 0.1;
    }

    // Chiaroscuro gallery spotlight sweeps softly across the marble face with cursor
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        2.6 + px * 2.4,
        dt * 5,
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        2.4 - py * 1.4,
        dt * 5,
      );
    }
  });

  return (
    <group>
      {/* Museum Chiaroscuro Lighting Rig: warm key, muted cerulean sky fill, burnished gold rim */}
      <ambientLight intensity={0.36} color="#f5ebd8" />
      <pointLight
        ref={keyLightRef}
        position={[2.8, 2.5, 3.4]}
        intensity={18}
        distance={14}
        decay={1.8}
        color="#ffe8c7"
      />
      <directionalLight
        position={[-4.5, 2.2, 2.2]}
        intensity={0.95}
        color="#9db5c4"
      />
      <directionalLight
        position={[0.6, 3.2, -3.8]}
        intensity={1.75}
        color="#d4a559"
      />

      <group ref={assemblyRef} position={[0, 0.14, 0]}>
        {/* Sculpted Classical Marble Bust */}
        <Suspense fallback={<BustLoadingPlinth />}>
          <MarbleBustMesh />
        </Suspense>

        {/* Classical Fluted Obsidian Pedestal Base + Burnished Gold Collar */}
        <group position={[0, -1.5, 0]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.76, 0.84, 0.18, 32]} />
            <meshStandardMaterial color="#241f1a" roughness={0.48} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.75, 0.022, 16, 48]} />
            <meshStandardMaterial color="#c49a52" roughness={0.26} metalness={0.86} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.92, 0.96, 0.18, 32]} />
            <meshStandardMaterial color="#191613" roughness={0.55} metalness={0.2} />
          </mesh>
        </group>

        {/* Subtle Burnished-Gold Celestial Armillary Halo framing the sculpture */}
        <mesh ref={outerHaloRef} position={[0, 0.18, -0.45]}>
          <torusGeometry args={[1.68, 0.014, 16, 84]} />
          <meshStandardMaterial
            color="#c49a52"
            roughness={0.28}
            metalness={0.88}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh ref={innerHaloRef} position={[0, 0.18, -0.45]}>
          <torusGeometry args={[1.38, 0.009, 12, 72]} />
          <meshStandardMaterial
            color="#e5c88c"
            roughness={0.32}
            metalness={0.82}
            transparent
            opacity={0.48}
          />
        </mesh>
      </group>
    </group>
  );
};

useGLTF.preload(BUST_URL);

const HeroArchitectureScene = ({ pointerRef }: HeroArchitectureSceneProps) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[0, 0.06, 6.05]}
        fov={35}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0.05, 0)}
      />
      <ClassicalBustDiorama pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
