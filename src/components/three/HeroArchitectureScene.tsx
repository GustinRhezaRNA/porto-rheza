import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

// Clean architectural studio hardware plinth (zero fake code/terminal slop):
// Sculpted anodized aluminum & warm matte obsidian precision blocks arranged as
// a balanced industrial counterweight that rotates & separates cleanly on scroll.
const StudioMonolith = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const topSlabRef = useRef<THREE.Mesh>(null);
  const midCoreRef = useRef<THREE.Mesh>(null);
  const sideBarRef = useRef<THREE.Mesh>(null);
  const accentCubeRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const scale = size.width < 420 ? 0.8 : 1.0;

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (!g) return;

    const hp = heroScrollState.progress;
    const spread = Math.min(1, hp * 2.2);
    const p = pointerRef.current;

    g.rotation.y = THREE.MathUtils.lerp(
      g.rotation.y,
      -0.45 + p.x * 0.45 + hp * 1.4 + Math.sin(t * 0.35) * 0.08,
      dt * 3.5,
    );
    g.rotation.x = THREE.MathUtils.lerp(
      g.rotation.x,
      0.14 - p.y * 0.22 + spread * 0.08,
      dt * 3.5,
    );
    g.position.y = Math.sin(t * 0.7) * 0.04;

    if (topSlabRef.current) {
      topSlabRef.current.position.y = THREE.MathUtils.lerp(
        topSlabRef.current.position.y,
        0.74 + spread * 0.45,
        dt * 5,
      );
    }
    if (midCoreRef.current) {
      midCoreRef.current.position.x = THREE.MathUtils.lerp(
        midCoreRef.current.position.x,
        0.24 + spread * 0.32,
        dt * 5,
      );
    }
    if (sideBarRef.current) {
      sideBarRef.current.position.x = THREE.MathUtils.lerp(
        sideBarRef.current.position.x,
        -0.42 - spread * 0.28,
        dt * 5,
      );
    }
    if (accentCubeRef.current) {
      accentCubeRef.current.position.y = 0.26 + spread * 0.55;
      accentCubeRef.current.rotation.y = t * 0.8;
    }
  });

  return (
    <group ref={rootRef} scale={scale}>
      {/* Grounded matte stone base plinth */}
      <RoundedBox args={[2.3, 0.36, 1.7]} radius={0.04} smoothness={4} position={[0, -0.78, 0]}>
        <meshStandardMaterial color="#d2d1c9" roughness={0.82} metalness={0.08} />
      </RoundedBox>

      {/* Dark anodized lower cantilever */}
      <RoundedBox args={[1.65, 0.32, 1.15]} radius={0.03} smoothness={4} position={[-0.2, -0.34, 0.14]}>
        <meshStandardMaterial color="#181913" roughness={0.42} metalness={0.35} />
      </RoundedBox>

      {/* Vertical brushed aluminum spine */}
      <RoundedBox
        ref={sideBarRef}
        args={[0.52, 1.52, 0.72]}
        radius={0.03}
        smoothness={4}
        position={[-0.42, 0.1, -0.18]}
      >
        <meshStandardMaterial color="#c8c7bf" roughness={0.28} metalness={0.72} />
      </RoundedBox>

      {/* Precision matte charcoal core */}
      <RoundedBox
        ref={midCoreRef}
        args={[1.18, 0.42, 0.96]}
        radius={0.03}
        smoothness={4}
        position={[0.24, 0.04, 0.16]}
      >
        <meshStandardMaterial color="#1f2018" roughness={0.38} metalness={0.45} />
      </RoundedBox>

      {/* Upper warm concrete bridge */}
      <RoundedBox
        ref={topSlabRef}
        args={[1.48, 0.44, 0.82]}
        radius={0.03}
        smoothness={4}
        position={[-0.08, 0.74, -0.05]}
      >
        <meshStandardMaterial color="#ddddd5" roughness={0.76} metalness={0.06} />
      </RoundedBox>

      {/* Single restrained cobalt architectural datum cube (matches /editorial-system.jpg) */}
      <RoundedBox
        ref={accentCubeRef}
        args={[0.18, 0.18, 0.18]}
        radius={0.015}
        smoothness={3}
        position={[0.72, 0.26, 0.5]}
      >
        <meshStandardMaterial color="#2451e6" roughness={0.3} metalness={0.25} />
      </RoundedBox>
    </group>
  );
};

type HeroArchitectureSceneProps = {
  pointerRef: RefObject<{ x: number; y: number }>;
};

const HeroArchitectureScene = ({ pointerRef }: HeroArchitectureSceneProps) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[3.4, 1.85, 4.9]}
        fov={34}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.9} color="#f7f6f2" />
      <directionalLight position={[5, 8, 5]} intensity={1.55} color="#ffffff" />
      <directionalLight position={[-5, 2, -4]} intensity={0.45} color="#dcdbd5" />
      <StudioMonolith pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
