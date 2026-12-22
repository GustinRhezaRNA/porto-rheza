import { PerspectiveCamera, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type LayerProps = {
  index: number;
  activeIndex: number;
  yBase: number;
};

// 0: Frontend UI planes
// 1: Backend API nodes & beams
// 2: Data & APIs cylinders
// 3: Authentication & Security lattice shield
// 4: Deployment & Infrastructure container blocks
const StackLayer = ({ index, activeIndex, yBase }: LayerProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const isActive = activeIndex === index;
  const hasSelection = activeIndex >= 0;

  const geos = useMemo(() => {
    const baseBox = new THREE.BoxGeometry(2.0, 0.14, 2.0);
    const baseEdges = new THREE.EdgesGeometry(baseBox);
    const uiTile = new THREE.BoxGeometry(0.68, 0.04, 0.48);
    const uiBig = new THREE.BoxGeometry(1.42, 0.04, 0.92);
    const apiNode = new THREE.BoxGeometry(0.32, 0.24, 0.32);
    const dbCyl = new THREE.CylinderGeometry(0.32, 0.32, 0.26, 20);
    const shieldRing = new THREE.OctahedronGeometry(0.46, 0);
    const shieldEdges = new THREE.EdgesGeometry(shieldRing);
    const container = new THREE.BoxGeometry(0.54, 0.28, 0.38);
    return {
      baseBox,
      baseEdges,
      uiTile,
      uiBig,
      apiNode,
      dbCyl,
      shieldRing,
      shieldEdges,
      container,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    const lift = isActive ? 0.32 : hasSelection && index > activeIndex ? 0.16 : hasSelection && index < activeIndex ? -0.14 : 0;
    const targetY = yBase + lift + Math.sin(t * 0.9 + index * 0.9) * (isActive ? 0.04 : 0.015);
    const targetScale = isActive ? 1.12 : hasSelection ? 0.94 : 1.0;

    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, dt * 6);
    g.scale.x = THREE.MathUtils.lerp(g.scale.x, targetScale, dt * 6);
    g.scale.y = THREE.MathUtils.lerp(g.scale.y, targetScale, dt * 6);
    g.scale.z = THREE.MathUtils.lerp(g.scale.z, targetScale, dt * 6);
    g.rotation.y = THREE.MathUtils.lerp(
      g.rotation.y,
      isActive ? 0.18 + Math.sin(t * 0.8) * 0.08 : 0,
      dt * 4,
    );
  });

  const slabColor = isActive ? "#16170f" : hasSelection ? "#d6d5ce" : "#cbc9c1";
  const accentColor = isActive ? "#2451e6" : "#16170f";
  const lineColor = isActive ? "#e7e6e1" : "#16170f";
  const lineOpacity = isActive ? 0.55 : hasSelection ? 0.16 : 0.28;

  return (
    <group ref={groupRef} position={[0, yBase, 0]}>
      {/* Base plate */}
      <mesh geometry={geos.baseBox}>
        <meshStandardMaterial
          color={slabColor}
          roughness={isActive ? 0.45 : 0.82}
          metalness={isActive ? 0.22 : 0.05}
        />
      </mesh>
      <lineSegments geometry={geos.baseEdges}>
        <lineBasicMaterial color={lineColor} transparent opacity={lineOpacity} />
      </lineSegments>

      {/* Layer-specific procedural engineering geometry */}
      {index === 0 && (
        <group position={[0, 0.12, 0]}>
          <mesh geometry={geos.uiBig} position={[0, 0, -0.2]}>
            <meshStandardMaterial color={isActive ? "#e7e6e1" : "#2b2c22"} roughness={0.6} />
          </mesh>
          <mesh geometry={geos.uiTile} position={[-0.36, 0.05, 0.54]}>
            <meshStandardMaterial color={accentColor} roughness={0.4} />
          </mesh>
          <mesh geometry={geos.uiTile} position={[0.36, 0.05, 0.54]}>
            <meshStandardMaterial color={isActive ? "#dcdbd5" : "#8b8b83"} roughness={0.6} />
          </mesh>
        </group>
      )}

      {index === 1 && (
        <group position={[0, 0.18, 0]}>
          {[
            [-0.55, 0, -0.45],
            [0.55, 0, -0.45],
            [-0.55, 0, 0.45],
            [0.55, 0, 0.45],
            [0, 0.08, 0],
          ].map((pos, i) => (
            <mesh key={i} geometry={geos.apiNode} position={pos as [number, number, number]}>
              <meshStandardMaterial
                color={i === 4 ? accentColor : isActive ? "#e7e6e1" : "#3a3b31"}
                roughness={0.5}
              />
            </mesh>
          ))}
        </group>
      )}

      {index === 2 && (
        <group position={[0, 0.18, 0]}>
          {[
            [-0.48, 0, -0.32],
            [0.48, 0, -0.32],
            [0, 0.04, 0.36],
          ].map((pos, i) => (
            <mesh key={i} geometry={geos.dbCyl} position={pos as [number, number, number]}>
              <meshStandardMaterial
                color={i === 2 ? accentColor : isActive ? "#e7e6e1" : "#32332a"}
                roughness={0.5}
                metalness={0.12}
              />
            </mesh>
          ))}
        </group>
      )}

      {index === 3 && (
        <group position={[0, 0.24, 0]}>
          <mesh geometry={geos.shieldRing}>
            <meshStandardMaterial
              color={isActive ? accentColor : "#16170f"}
              roughness={0.35}
              metalness={0.3}
              transparent
              opacity={isActive ? 0.92 : 0.72}
            />
          </mesh>
          <lineSegments geometry={geos.shieldEdges} scale={1.28}>
            <lineBasicMaterial color={isActive ? "#16170f" : "#8b8b83"} transparent opacity={0.55} />
          </lineSegments>
        </group>
      )}

      {index === 4 && (
        <group position={[0, 0.2, 0]}>
          {[
            [-0.5, 0, 0],
            [0.12, 0, -0.24],
            [0.44, 0, 0.34],
            [-0.22, 0.24, 0.28],
          ].map((pos, i) => (
            <mesh key={i} geometry={geos.container} position={pos as [number, number, number]}>
              <meshStandardMaterial
                color={i === 3 ? accentColor : isActive ? "#e7e6e1" : "#2f3027"}
                roughness={0.52}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const StackGroup = ({ activeIndex }: { activeIndex: number }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, 0.58 + Math.sin(t * 0.28) * 0.22, Math.min(1, delta * 3));
  });

  // Top-down order matches service card list:
  // 0 Frontend (top), 1 Backend, 2 Data, 3 Security, 4 Infra (bottom)
  const yPositions = [1.45, 0.72, 0, -0.72, -1.45];

  return (
    <group ref={groupRef}>
      {yPositions.map((y, idx) => (
        <StackLayer key={idx} index={idx} activeIndex={activeIndex} yBase={y} />
      ))}
    </group>
  );
};

type ServicesStackSceneProps = {
  activeIndex: number;
};

const ServicesStackScene = ({ activeIndex }: ServicesStackSceneProps) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[4.6, 2.5, 5.8]}
        fov={34}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.85} color="#f5f4f0" />
      <directionalLight position={[5, 8, 4]} intensity={1.3} color="#ffffff" />
      <directionalLight position={[-4, 1, -4]} intensity={0.35} color="#dcdbd5" />
      <StackGroup activeIndex={activeIndex} />
    </View>
  );
};

export default ServicesStackScene;
