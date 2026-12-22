import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

type BlueprintVariant = "matrix" | "hub";

// Recognizable 3D Client ↔ Server ↔ Database network topology (NDA-safe!)
// - "matrix": Enterprise Ops platform (Client terminal + 3-tier Server Rack + DB Vault)
// - "hub":    E-RUPS platform (Central Governance Server + Radial Voting Terminals)
const EnterpriseDiagram = ({
  pointerRef,
}: {
  pointerRef?: RefObject<{ x: number; y: number }>;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const packetRef = useRef<THREE.Mesh>(null);
  const packet2Ref = useRef<THREE.Mesh>(null);

  const { curve1, curve2, tubeGeo1, tubeGeo2 } = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.65, -0.1, 0.2),
      new THREE.Vector3(-0.85, 0.45, 0.05),
      new THREE.Vector3(0, 0.1, 0),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(0.85, 0.4, -0.05),
      new THREE.Vector3(1.65, -0.1, 0.15),
    ]);
    return {
      curve1: c1,
      curve2: c2,
      tubeGeo1: new THREE.TubeGeometry(c1, 24, 0.024, 8, false),
      tubeGeo2: new THREE.TubeGeometry(c2, 24, 0.024, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      tubeGeo1.dispose();
      tubeGeo2.dispose();
    };
  }, [tubeGeo1, tubeGeo2]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (g) {
      const px = pointerRef?.current?.x ?? 0;
      const py = pointerRef?.current?.y ?? 0;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, Math.sin(t * 0.35) * 0.18 + px * 0.42, dt * 3.5);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.08 - py * 0.18, dt * 3.5);
    }
    if (packetRef.current) {
      packetRef.current.position.copy(curve1.getPoint((t * 0.45) % 1));
    }
    if (packet2Ref.current) {
      packet2Ref.current.position.copy(curve2.getPoint((t * 0.45 + 0.5) % 1));
    }
  });

  return (
    <group ref={groupRef}>
      {/* LEFT: Client Laptop / Terminal */}
      <group position={[-1.65, -0.22, 0.2]}>
        <RoundedBox args={[0.92, 0.06, 0.64]} radius={0.02}>
          <meshStandardMaterial color="#c4c3bb" roughness={0.35} metalness={0.55} />
        </RoundedBox>
        <group position={[0, 0.34, -0.3]} rotation={[-0.18, 0, 0]}>
          <RoundedBox args={[0.92, 0.62, 0.04]} radius={0.02}>
            <meshStandardMaterial color="#16170f" roughness={0.35} metalness={0.45} />
          </RoundedBox>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.8, 0.5]} />
            <meshBasicMaterial color="#e7e6e1" />
          </mesh>
        </group>
      </group>

      {/* CENTER: Core NestJS Server Tower */}
      <group position={[0, 0.1, 0]}>
        <RoundedBox args={[0.96, 1.38, 0.78]} radius={0.05}>
          <meshStandardMaterial color="#16170f" roughness={0.4} metalness={0.5} />
        </RoundedBox>
        {[0.38, 0.05, -0.28].map((sy, i) => (
          <group key={i} position={[0, sy, 0.4]}>
            <mesh>
              <boxGeometry args={[0.72, 0.18, 0.02]} />
              <meshStandardMaterial color="#2a2b22" roughness={0.5} />
            </mesh>
            <mesh position={[0.28, 0, 0.02]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshBasicMaterial color={i === 0 ? "#2451e6" : "#5bbd6e"} />
            </mesh>
          </group>
        ))}
      </group>

      {/* RIGHT: PostgreSQL + Redis Stacked Vault */}
      <group position={[1.65, -0.1, 0.15]}>
        {[0.32, -0.02, -0.36].map((dy, i) => (
          <group key={i} position={[0, dy, 0]}>
            <mesh>
              <cylinderGeometry args={[0.48, 0.48, 0.24, 32]} />
              <meshStandardMaterial color={i === 0 ? "#16170f" : "#c7c6be"} roughness={0.4} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.36, 0.42, 32]} />
              <meshBasicMaterial color={i === 1 ? "#2451e6" : "#8b8b83"} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Data cables & pulsing packets */}
      <mesh geometry={tubeGeo1}>
        <meshStandardMaterial color="#16170f" roughness={0.4} transparent opacity={0.45} />
      </mesh>
      <mesh geometry={tubeGeo2}>
        <meshStandardMaterial color="#16170f" roughness={0.4} transparent opacity={0.45} />
      </mesh>
      <mesh ref={packetRef}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color="#2451e6" />
      </mesh>
      <mesh ref={packet2Ref}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color="#2451e6" />
      </mesh>
    </group>
  );
};

const HubDiagram = ({
  pointerRef,
}: {
  pointerRef?: RefObject<{ x: number; y: number }>;
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;
    const px = pointerRef?.current?.x ?? 0;
    const py = pointerRef?.current?.y ?? 0;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, t * 0.18 + px * 0.5, dt * 3.2);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.24 - py * 0.2, dt * 3.2);
  });

  const seats = 6;
  return (
    <group ref={groupRef}>
      {/* Central conference governance podium */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.72, 0.8, 0.34, 32]} />
        <meshStandardMaterial color="#16170f" roughness={0.38} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.42, 24]} />
        <meshStandardMaterial color="#2451e6" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}>
        <ringGeometry args={[1.42, 1.46, 64]} />
        <meshBasicMaterial color="#16170f" transparent opacity={0.28} />
      </mesh>

      {/* 6 Shareholder voting terminal screens around the ring */}
      {Array.from({ length: seats }).map((_, i) => {
        const angle = (i / seats) * Math.PI * 2;
        const x = Math.cos(angle) * 1.44;
        const z = Math.sin(angle) * 1.44;
        return (
          <group key={i} position={[x, -0.04, z]} rotation={[0, -angle + Math.PI / 2, 0]}>
            <RoundedBox args={[0.52, 0.36, 0.04]} radius={0.02}>
              <meshStandardMaterial color="#16170f" roughness={0.35} metalness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0, 0.024]}>
              <planeGeometry args={[0.42, 0.26]} />
              <meshBasicMaterial color={i % 2 === 0 ? "#efeee9" : "#d4d3cb"} />
            </mesh>
            {/* Base */}
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.18, 0.1, 0.18]} />
              <meshStandardMaterial color="#b8b7af" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

type BlueprintSceneProps = {
  variant?: BlueprintVariant;
  pointerRef?: RefObject<{ x: number; y: number }>;
};

const BlueprintScene = ({
  variant = "matrix",
  pointerRef,
}: BlueprintSceneProps) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[0, 1.85, 5.2]}
        fov={36}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.95} color="#f7f6f2" />
      <directionalLight position={[4, 6, 5]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-4, 1, -3]} intensity={0.4} color="#dcdbd5" />
      {variant === "matrix" ? (
        <EnterpriseDiagram pointerRef={pointerRef} />
      ) : (
        <HubDiagram pointerRef={pointerRef} />
      )}
    </View>
  );
};

export default BlueprintScene;
