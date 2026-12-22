import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// 5 recognizable engineered hardware/software models — zero generic abstract cubes!
// 0: Frontend  → Minimalist Desktop Browser Monitor
// 1: Backend   → 1U Rack Server Blade with LEDs & vents
// 2: Data/APIs → Stacked Database Storage Platter Vault
// 3: Security  → Precision Metallic Padlock
// 4: Infra     → Corrugated Cloud Container Pod

const BrowserMonitorModel = () => (
  <group>
    {/* Stand base */}
    <RoundedBox args={[0.95, 0.06, 0.65]} radius={0.02} position={[0, -0.92, 0]}>
      <meshStandardMaterial color="#b8b7af" roughness={0.35} metalness={0.6} />
    </RoundedBox>
    {/* Stand neck */}
    <mesh position={[0, -0.58, -0.18]} rotation={[0.12, 0, 0]}>
      <boxGeometry args={[0.18, 0.68, 0.06]} />
      <meshStandardMaterial color="#c4c3bb" roughness={0.35} metalness={0.6} />
    </mesh>
    {/* Monitor bezel */}
    <RoundedBox args={[2.55, 1.58, 0.1]} radius={0.04} position={[0, 0.16, 0]}>
      <meshStandardMaterial color="#16170f" roughness={0.32} metalness={0.45} />
    </RoundedBox>
    {/* Bright screen surface */}
    <mesh position={[0, 0.16, 0.055]}>
      <planeGeometry args={[2.36, 1.38]} />
      <meshStandardMaterial color="#efeee9" roughness={0.25} />
    </mesh>
    {/* UI Header Bar */}
    <mesh position={[0, 0.68, 0.06]}>
      <planeGeometry args={[2.16, 0.18]} />
      <meshBasicMaterial color="#16170f" />
    </mesh>
    {/* Hero card + cobalt CTA */}
    <mesh position={[-0.45, 0.12, 0.06]}>
      <planeGeometry args={[1.22, 0.72]} />
      <meshBasicMaterial color="#d4d3cb" />
    </mesh>
    <mesh position={[-0.78, -0.08, 0.065]}>
      <planeGeometry args={[0.42, 0.12]} />
      <meshBasicMaterial color="#2451e6" />
    </mesh>
    {/* Right UI cards */}
    <mesh position={[0.64, 0.28, 0.06]}>
      <planeGeometry args={[0.82, 0.36]} />
      <meshBasicMaterial color="#c7c6be" />
    </mesh>
    <mesh position={[0.64, -0.14, 0.06]}>
      <planeGeometry args={[0.82, 0.34]} />
      <meshBasicMaterial color="#16170f" />
    </mesh>
  </group>
);

const ServerRackModel = () => (
  <group>
    {[0.68, 0, -0.68].map((y, idx) => (
      <group key={idx} position={[0, y, 0]}>
        <RoundedBox args={[2.45, 0.56, 1.55]} radius={0.03}>
          <meshStandardMaterial
            color={idx === 1 ? "#16170f" : "#c7c6be"}
            roughness={0.4}
            metalness={0.55}
          />
        </RoundedBox>
        {/* Front drive bays */}
        {[-0.82, -0.28, 0.26].map((x, b) => (
          <RoundedBox key={b} args={[0.46, 0.32, 0.08]} radius={0.01} position={[x, 0, 0.78]}>
            <meshStandardMaterial color={idx === 1 ? "#2b2c23" : "#16170f"} roughness={0.5} />
          </RoundedBox>
        ))}
        {/* Status LEDs */}
        <mesh position={[0.88, 0.08, 0.8]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshBasicMaterial color={idx === 1 ? "#2451e6" : "#16170f"} />
        </mesh>
        <mesh position={[1.02, 0.08, 0.8]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color="#5bbd6e" />
        </mesh>
      </group>
    ))}
    {/* Side vertical rack rails */}
    {[-1.26, 1.26].map((x, i) => (
      <mesh key={i} position={[x, 0, 0.65]}>
        <boxGeometry args={[0.08, 2.15, 0.14]} />
        <meshStandardMaterial color="#16170f" roughness={0.45} metalness={0.6} />
      </mesh>
    ))}
  </group>
);

const DatabaseVaultModel = () => (
  <group>
    {[0.68, 0.02, -0.64].map((y, idx) => (
      <group key={idx} position={[0, y, 0]}>
        <mesh>
          <cylinderGeometry args={[1.18, 1.18, 0.42, 40]} />
          <meshStandardMaterial
            color={idx === 0 ? "#16170f" : "#cccac2"}
            roughness={0.38}
            metalness={0.5}
          />
        </mesh>
        {/* Top metallic platter rim */}
        <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.06, 40]} />
          <meshBasicMaterial color={idx === 1 ? "#2451e6" : "#8b8b83"} />
        </mesh>
        {/* Glowing read indicator */}
        <mesh position={[0, 0, 1.19]}>
          <boxGeometry args={[0.26, 0.06, 0.04]} />
          <meshBasicMaterial color={idx === 0 ? "#2451e6" : "#16170f"} />
        </mesh>
      </group>
    ))}
    {/* Central vertical spindle */}
    <mesh>
      <cylinderGeometry args={[0.28, 0.28, 2.05, 24]} />
      <meshStandardMaterial color="#16170f" roughness={0.35} metalness={0.65} />
    </mesh>
  </group>
);

const SecurityLockModel = () => {
  const shackleGeo = useMemo(
    () => new THREE.TorusGeometry(0.56, 0.13, 18, 48, Math.PI),
    [],
  );
  return (
    <group position={[0, -0.22, 0]}>
      {/* Metallic shackle arch */}
      <mesh geometry={shackleGeo} position={[0, 0.62, 0]}>
        <meshStandardMaterial color="#c8c7bf" roughness={0.25} metalness={0.8} />
      </mesh>
      {/* Left/right shackle legs */}
      {[-0.56, 0.56].map((x, i) => (
        <mesh key={i} position={[x, 0.42, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.48, 18]} />
          <meshStandardMaterial color="#c8c7bf" roughness={0.25} metalness={0.8} />
        </mesh>
      ))}
      {/* Solid anodized lock body */}
      <RoundedBox args={[1.68, 1.42, 0.56]} radius={0.14} smoothness={5} position={[0, -0.28, 0]}>
        <meshStandardMaterial color="#16170f" roughness={0.35} metalness={0.45} />
      </RoundedBox>
      {/* Precision brushed faceplate */}
      <RoundedBox args={[1.3, 1.04, 0.04]} radius={0.08} position={[0, -0.28, 0.29]}>
        <meshStandardMaterial color="#27281f" roughness={0.4} metalness={0.5} />
      </RoundedBox>
      {/* Cobalt keyhole */}
      <mesh position={[0, -0.18, 0.32]}>
        <cylinderGeometry args={[0.13, 0.13, 0.04, 24]} />
        <meshBasicMaterial color="#2451e6" />
      </mesh>
      <mesh position={[0, -0.4, 0.32]}>
        <boxGeometry args={[0.1, 0.32, 0.04]} />
        <meshBasicMaterial color="#2451e6" />
      </mesh>
    </group>
  );
};

const ContainerClusterModel = () => (
  <group>
    {[
      { pos: [-0.56, -0.34, 0.12] as [number, number, number], col: "#16170f" },
      { pos: [0.68, -0.34, -0.18] as [number, number, number], col: "#cac9c1" },
      { pos: [0.06, 0.42, -0.02] as [number, number, number], col: "#2451e6" },
    ].map((c, idx) => (
      <group key={idx} position={c.pos}>
        <RoundedBox args={[1.18, 0.68, 0.88]} radius={0.03}>
          <meshStandardMaterial color={c.col} roughness={0.45} metalness={0.35} />
        </RoundedBox>
        {/* Corrugated ribs */}
        {[-0.36, -0.12, 0.12, 0.36].map((rx, r) => (
          <mesh key={r} position={[rx, 0, 0.445]}>
            <boxGeometry args={[0.06, 0.56, 0.025]} />
            <meshStandardMaterial
              color={c.col === "#cac9c1" ? "#b3b2aa" : "#ffffff"}
              transparent
              opacity={c.col === "#cac9c1" ? 0.8 : 0.18}
            />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

const ActiveHardwareModel = ({ activeIndex }: { activeIndex: number }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(0.05, delta);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, Math.sin(t * 0.45) * 0.36 + 0.18, dt * 3.5);
    g.position.y = Math.sin(t * 0.9) * 0.06;
  });

  return (
    <group ref={groupRef}>
      {activeIndex === 0 && <BrowserMonitorModel />}
      {activeIndex === 1 && <ServerRackModel />}
      {activeIndex === 2 && <DatabaseVaultModel />}
      {activeIndex === 3 && <SecurityLockModel />}
      {activeIndex === 4 && <ContainerClusterModel />}
    </group>
  );
};

const ServicesStackScene = ({ activeIndex }: { activeIndex: number }) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[2.4, 1.35, 5.1]}
        fov={35}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.9} color="#f7f6f2" />
      <directionalLight position={[5, 7, 5]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-4, 1, -4]} intensity={0.45} color="#dcdbd5" />
      <ActiveHardwareModel activeIndex={activeIndex} />
    </View>
  );
};

export default ServicesStackScene;
