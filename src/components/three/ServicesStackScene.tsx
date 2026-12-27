import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// 5 Classical Greek architectural & mythological artifacts mirroring each discipline:
// 0: Frontend  -> Ionic Capital & Golden Ratio Frame (proportion & craft)
// 1: Backend   -> Fluted Doric Pillar (structural foundation)
// 2: Data/APIs -> Brass Armillary Sphere (relational orbits & data flow)
// 3: Security  -> Aegis Medallion Shield (protection & access control)
// 4: Infra     -> Marble Triumphal Arch (resilient path to production)

const MARBLE = "#efe9dd";
const MARBLE_SHADE = "#d8cfc0";
const OBSIDIAN = "#1b1713";
const GOLD = "#c49a52";
const GOLD_LIGHT = "#dfc080";

const IonicCapitalModel = () => (
  <group>
    {/* Top Abacus slab */}
    <RoundedBox args={[2.35, 0.24, 1.12]} radius={0.03} position={[0, 0.72, 0]}>
      <meshStandardMaterial color={MARBLE} roughness={0.55} metalness={0.05} />
    </RoundedBox>
    {/* Gold frieze trim */}
    <mesh position={[0, 0.56, 0]}>
      <boxGeometry args={[2.16, 0.06, 1.02]} />
      <meshStandardMaterial color={GOLD} roughness={0.28} metalness={0.85} />
    </mesh>
    {/* Left & Right Ionic Volutes (Spiral Scrolls) */}
    {[-0.95, 0.95].map((x, idx) => (
      <group key={idx} position={[x, 0.28, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.96, 32]} />
          <meshStandardMaterial color={MARBLE} roughness={0.52} metalness={0.05} />
        </mesh>
        {/* Front & back golden spiral ring inset */}
        {[-0.485, 0.485].map((z, side) => (
          <group key={side} position={[0, 0, z]}>
            <mesh>
              <torusGeometry args={[0.24, 0.025, 12, 32]} />
              <meshStandardMaterial color={GOLD} roughness={0.28} metalness={0.85} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.12, 0.02, 10, 24]} />
              <meshStandardMaterial color={OBSIDIAN} roughness={0.45} metalness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    ))}
    {/* Central echinus bridge */}
    <mesh position={[0, 0.28, 0]}>
      <boxGeometry args={[1.45, 0.52, 0.88]} />
      <meshStandardMaterial color={MARBLE_SHADE} roughness={0.58} metalness={0.05} />
    </mesh>
    {/* Upper fluted necking column */}
    <mesh position={[0, -0.44, 0]}>
      <cylinderGeometry args={[0.62, 0.66, 0.92, 24]} />
      <meshStandardMaterial color={MARBLE} roughness={0.55} metalness={0.05} />
    </mesh>
    {/* Gold collar + plinth base */}
    <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.67, 0.03, 12, 36]} />
      <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.88} />
    </mesh>
    <RoundedBox args={[1.75, 0.2, 1.75]} radius={0.02} position={[0, -1.04, 0]}>
      <meshStandardMaterial color={OBSIDIAN} roughness={0.5} metalness={0.25} />
    </RoundedBox>
  </group>
);

const DoricPillarModel = () => {
  const flutes = useMemo(() => {
    const count = 12;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: Math.cos(a) * 0.54, z: Math.sin(a) * 0.54, a };
    });
  }, []);

  return (
    <group>
      {/* Abacus & Echinus capital */}
      <RoundedBox args={[1.56, 0.18, 1.56]} radius={0.02} position={[0, 1.06, 0]}>
        <meshStandardMaterial color={MARBLE} roughness={0.52} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.72, 0.52, 0.22, 32]} />
        <meshStandardMaterial color={MARBLE_SHADE} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.54, 0.028, 12, 36]} />
        <meshStandardMaterial color={GOLD} roughness={0.26} metalness={0.88} />
      </mesh>

      {/* Main Doric shaft */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.5, 0.58, 1.62, 24]} />
        <meshStandardMaterial color={MARBLE} roughness={0.56} metalness={0.05} />
      </mesh>

      {/* Architectural fluting ribs */}
      {flutes.map((f, i) => (
        <mesh key={i} position={[f.x, -0.06, f.z]}>
          <cylinderGeometry args={[0.045, 0.052, 1.58, 8]} />
          <meshStandardMaterial color={MARBLE_SHADE} roughness={0.62} metalness={0.04} />
        </mesh>
      ))}

      {/* Stepped Stylobate base */}
      <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.64, 0.045, 12, 36]} />
        <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.85} />
      </mesh>
      <RoundedBox args={[1.5, 0.16, 1.5]} radius={0.02} position={[0, -1.04, 0]}>
        <meshStandardMaterial color={MARBLE_SHADE} roughness={0.58} metalness={0.05} />
      </RoundedBox>
      <RoundedBox args={[1.82, 0.16, 1.82]} radius={0.02} position={[0, -1.2, 0]}>
        <meshStandardMaterial color={OBSIDIAN} roughness={0.5} metalness={0.22} />
      </RoundedBox>
    </group>
  );
};

const ArmillarySphereModel = () => (
  <group>
    {/* Central Marble Core (Earth / Canonical Schema) */}
    <mesh>
      <sphereGeometry args={[0.42, 32, 32]} />
      <meshStandardMaterial color={MARBLE} roughness={0.48} metalness={0.08} />
    </mesh>
    {/* Equatorial Brass Ring */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.08, 0.045, 16, 64]} />
      <meshStandardMaterial color={GOLD} roughness={0.26} metalness={0.88} />
    </mesh>
    {/* Meridian Ring 1 */}
    <mesh rotation={[0.45, 0.3, 0]}>
      <torusGeometry args={[1.18, 0.036, 16, 64]} />
      <meshStandardMaterial color={GOLD_LIGHT} roughness={0.3} metalness={0.84} />
    </mesh>
    {/* Meridian Ring 2 (Obsidian contrast) */}
    <mesh rotation={[-0.65, 1.1, 0.35]}>
      <torusGeometry args={[0.88, 0.038, 16, 56]} />
      <meshStandardMaterial color={OBSIDIAN} roughness={0.4} metalness={0.45} />
    </mesh>
    {/* Diagonal Ecliptic Axis Rod */}
    <mesh rotation={[0, 0, 0.42]}>
      <cylinderGeometry args={[0.028, 0.028, 2.55, 16]} />
      <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.88} />
    </mesh>
    {/* Orbiting data nodes */}
    {[
      [1.08, 0, 0],
      [-0.78, 0.68, 0.4],
      [0.32, -0.84, 0.65],
    ].map(([x, y, z], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color={i === 0 ? GOLD_LIGHT : OBSIDIAN} roughness={0.3} metalness={0.7} />
      </mesh>
    ))}
  </group>
);

const AegisShieldModel = () => {
  const rivets = useMemo(() => {
    const count = 8;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return { x: Math.cos(a) * 0.88, y: Math.sin(a) * 0.88 };
    });
  }, []);

  return (
    <group rotation={[0.08, -0.18, 0]}>
      {/* Main Hoplon Shield Disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.14, 1.06, 0.16, 48]} />
        <meshStandardMaterial color={OBSIDIAN} roughness={0.42} metalness={0.45} />
      </mesh>
      {/* Outer Burnished Gold Rim */}
      <mesh position={[0, 0, 0.06]}>
        <torusGeometry args={[1.1, 0.075, 16, 56]} />
        <meshStandardMaterial color={GOLD} roughness={0.24} metalness={0.9} />
      </mesh>
      {/* Inner Marble Ring */}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[0.66, 0.032, 12, 48]} />
        <meshStandardMaterial color={MARBLE} roughness={0.48} metalness={0.12} />
      </mesh>
      {/* Central Boss (Umbo) */}
      <mesh position={[0, 0, 0.1]}>
        <sphereGeometry args={[0.34, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={GOLD_LIGHT} roughness={0.22} metalness={0.9} />
      </mesh>
      {/* 8 Radial Gold Rivets */}
      {rivets.map((r, i) => (
        <mesh key={i} position={[r.x, r.y, 0.1]}>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color={GOLD_LIGHT} roughness={0.25} metalness={0.88} />
        </mesh>
      ))}
    </group>
  );
};

const TriumphalArchModel = () => (
  <group>
    {/* Entablature Attic Crown */}
    <RoundedBox args={[2.36, 0.34, 0.96]} radius={0.02} position={[0, 0.94, 0]}>
      <meshStandardMaterial color={MARBLE} roughness={0.52} metalness={0.05} />
    </RoundedBox>
    <mesh position={[0, 0.74, 0]}>
      <boxGeometry args={[2.46, 0.07, 1.04]} />
      <meshStandardMaterial color={GOLD} roughness={0.26} metalness={0.88} />
    </mesh>
    {/* Left & Right Marble Piers */}
    {[-0.86, 0.86].map((x, idx) => (
      <group key={idx} position={[x, -0.14, 0]}>
        <RoundedBox args={[0.58, 1.66, 0.86]} radius={0.02}>
          <meshStandardMaterial color={MARBLE} roughness={0.56} metalness={0.05} />
        </RoundedBox>
        <mesh position={[0, 0.72, 0.44]}>
          <boxGeometry args={[0.42, 0.06, 0.04]} />
          <meshStandardMaterial color={GOLD} roughness={0.26} metalness={0.86} />
        </mesh>
      </group>
    ))}
    {/* Semi-circular Classical Arch */}
    <mesh position={[0, 0.08, 0]}>
      <torusGeometry args={[0.58, 0.14, 16, 36, Math.PI]} />
      <meshStandardMaterial color={MARBLE_SHADE} roughness={0.52} metalness={0.06} />
    </mesh>
    {/* Burnished Gold Keystone at Crown of Arch */}
    <RoundedBox args={[0.24, 0.3, 0.94]} radius={0.02} position={[0, 0.62, 0]}>
      <meshStandardMaterial color={GOLD} roughness={0.24} metalness={0.9} />
    </RoundedBox>
    {/* Stepped Obsidian Plinth */}
    <RoundedBox args={[2.56, 0.2, 1.18]} radius={0.02} position={[0, -1.06, 0]}>
      <meshStandardMaterial color={OBSIDIAN} roughness={0.5} metalness={0.24} />
    </RoundedBox>
  </group>
);

const MODELS = [
  IonicCapitalModel,
  DoricPillarModel,
  ArmillarySphereModel,
  AegisShieldModel,
  TriumphalArchModel,
];

const ServiceDiorama = ({ activeIndex }: { activeIndex: number }) => {
  const groupRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;

    groupRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const active = idx === activeIndex;
      const targetScale = active ? 1 : 0.001;
      const nextScale = THREE.MathUtils.lerp(grp.scale.x, targetScale, dt * 7);
      grp.scale.setScalar(nextScale);
      grp.visible = nextScale > 0.02;

      if (active) {
        grp.rotation.y = THREE.MathUtils.lerp(
          grp.rotation.y,
          Math.sin(t * 0.55) * 0.48 + 0.28,
          dt * 3,
        );
        grp.rotation.x = THREE.MathUtils.lerp(
          grp.rotation.x,
          0.14 + Math.cos(t * 0.4) * 0.06,
          dt * 3,
        );
        grp.position.y = Math.sin(t * 0.9) * 0.05;
      }
    });
  });

  return (
    <group>
      <ambientLight intensity={0.78} color="#fff7e8" />
      <directionalLight position={[4.5, 5.5, 4.5]} intensity={1.45} color="#ffedd4" />
      <directionalLight position={[-4.5, 1.8, 2.5]} intensity={0.7} color="#b4c5d0" />
      <directionalLight position={[0, -3.5, -4]} intensity={0.65} color="#d6ad60" />

      {MODELS.map((ModelComp, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          scale={idx === 0 ? 1 : 0.001}
        >
          <ModelComp />
        </group>
      ))}
    </group>
  );
};

const ServicesStackScene = ({ activeIndex }: { activeIndex: number }) => {
  return (
    <View className="pointer-events-none absolute inset-0 h-full w-full">
      <PerspectiveCamera
        makeDefault
        position={[0, 0.2, 5.0]}
        fov={36}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ServiceDiorama activeIndex={activeIndex} />
    </View>
  );
};

export default ServicesStackScene;
