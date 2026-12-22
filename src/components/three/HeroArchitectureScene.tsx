import { PerspectiveCamera, View } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

type SlabConfig = {
  size: [number, number, number];
  baseY: number;
  offsetX: number;
  offsetZ: number;
  color: string;
  roughness: number;
  metalness: number;
  explodeY: number;
  rotateOffset: number;
};

// Layered architectural blocks evoking Idea → System → Production
const SLABS: SlabConfig[] = [
  {
    size: [2.25, 0.22, 2.25],
    baseY: -1.05,
    offsetX: 0,
    offsetZ: 0,
    color: "#22231b",
    roughness: 0.72,
    metalness: 0.15,
    explodeY: -0.95,
    rotateOffset: -0.25,
  },
  {
    size: [1.82, 0.34, 1.82],
    baseY: -0.64,
    offsetX: -0.14,
    offsetZ: 0.1,
    color: "#cac9c1",
    roughness: 0.85,
    metalness: 0.04,
    explodeY: -0.42,
    rotateOffset: 0.18,
  },
  {
    size: [1.46, 0.42, 1.46],
    baseY: -0.16,
    offsetX: 0.16,
    offsetZ: -0.1,
    color: "#dcdbd5",
    roughness: 0.78,
    metalness: 0.05,
    explodeY: 0.15,
    rotateOffset: -0.2,
  },
  {
    size: [1.12, 0.28, 1.12],
    baseY: 0.34,
    offsetX: -0.1,
    offsetZ: -0.08,
    color: "#16170f",
    roughness: 0.55,
    metalness: 0.25,
    explodeY: 0.65,
    rotateOffset: 0.32,
  },
  {
    size: [0.76, 0.52, 0.76],
    baseY: 0.82,
    offsetX: 0.08,
    offsetZ: 0.06,
    color: "#e7e6e1",
    roughness: 0.65,
    metalness: 0.08,
    explodeY: 1.15,
    rotateOffset: -0.35,
  },
];

const ArchitecturalSlab = ({
  config,
  explodeRef,
}: {
  config: SlabConfig;
  explodeRef: RefObject<number>;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { boxGeo, edgesGeo } = useMemo(() => {
    const box = new THREE.BoxGeometry(...config.size);
    const edges = new THREE.EdgesGeometry(box);
    return { boxGeo: box, edgesGeo: edges };
  }, [config.size]);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      edgesGeo.dispose();
    };
  }, [boxGeo, edgesGeo]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const e = explodeRef.current;
    const targetY =
      config.baseY + e * config.explodeY + Math.sin(t * 0.75 + config.baseY * 2) * 0.025;
    const targetRotY = config.rotateOffset * e * 2.4;
    const dt = Math.min(0.05, delta);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, dt * 6);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, dt * 5);
  });

  return (
    <group
      ref={groupRef}
      position={[config.offsetX, config.baseY, config.offsetZ]}
    >
      <mesh geometry={boxGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={config.color}
          roughness={config.roughness}
          metalness={config.metalness}
        />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial
          color={config.color === "#16170f" || config.color === "#22231b" ? "#e7e6e1" : "#16170f"}
          transparent
          opacity={config.color === "#16170f" || config.color === "#22231b" ? 0.38 : 0.3}
        />
      </lineSegments>
    </group>
  );
};

const HeroSculpture = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const explodeRef = useRef(0);
  const { size } = useThree();

  const scale = size.width < 420 ? 0.8 : 0.96;

  const pillarGeo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.012, 3.6, 8), []);
  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.095, 0), []);
  const ringGeo1 = useMemo(() => new THREE.TorusGeometry(1.85, 0.01, 8, 96), []);
  const ringGeo2 = useMemo(() => new THREE.TorusGeometry(1.42, 0.008, 8, 72), []);

  useEffect(() => {
    return () => {
      pillarGeo.dispose();
      nodeGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
    };
  }, [pillarGeo, nodeGeo, ringGeo1, ringGeo2]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (!g) return;

    // 3-phase pinned scroll progress (0 → 1):
    // 0.00–0.32 IDEA (assembled monolith)
    // 0.32–0.70 SYSTEM (peak exploded 5-layer separation)
    // 0.70–1.00 PRODUCTION (re-locked precision orbit)
    const hp = heroScrollState.progress;
    const targetExplode = Math.pow(Math.sin(Math.min(1, Math.max(0, hp)) * Math.PI), 0.9);
    explodeRef.current = THREE.MathUtils.lerp(explodeRef.current, targetExplode, dt * 6);

    // Camera choreography orbital sweep locked on origin
    const camAngle = 0.62 + hp * 1.45;
    const camRadius = 6.5 - targetExplode * 0.45 + Math.sin(hp * Math.PI) * 0.75;
    const camY = 2.1 + hp * 1.35 + targetExplode * 0.5;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, Math.sin(camAngle) * camRadius, dt * 4.5);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, Math.cos(camAngle) * camRadius, dt * 4.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, dt * 4.5);
    state.camera.lookAt(0, 0, 0);

    const p = pointerRef.current;
    const targetRotY = t * 0.14 + p.x * 0.48 + hp * 1.2;
    const targetRotX = 0.12 - p.y * 0.22;

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, dt * 3.8);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, dt * 3.8);

    if (ringRef.current) {
      const rScale = 1 + explodeRef.current * 0.24;
      ringRef.current.scale.setScalar(rScale);
      ringRef.current.rotation.z = t * 0.16 + hp * 2.2;
      ringRef.current.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.35) * 0.12 + hp * 0.45;
    }
    if (ring2Ref.current) {
      const r2Scale = 1 + explodeRef.current * 0.32;
      ring2Ref.current.scale.setScalar(r2Scale);
      ring2Ref.current.rotation.y = -t * 0.24 - hp * 2.5;
      ring2Ref.current.rotation.z = Math.PI / 3.1;
    }
  });

  return (
    <group ref={rootRef} scale={scale}>
      {SLABS.map((slab, idx) => (
        <ArchitecturalSlab key={idx} config={slab} explodeRef={explodeRef} />
      ))}

      {[
        [-0.95, 0, -0.95],
        [0.95, 0, 0.95],
        [-0.95, 0, 0.95],
        [0.95, 0, -0.95],
      ].map((pos, idx) => (
        <mesh key={idx} geometry={pillarGeo} position={pos as [number, number, number]}>
          <meshBasicMaterial color="#16170f" transparent opacity={0.18} />
        </mesh>
      ))}

      <mesh ref={ringRef} geometry={ringGeo1}>
        <meshBasicMaterial color="#16170f" transparent opacity={0.35} />
      </mesh>
      <mesh ref={ring2Ref} geometry={ringGeo2}>
        <meshBasicMaterial color="#2451e6" transparent opacity={0.32} />
      </mesh>

      <mesh geometry={nodeGeo} position={[1.82, 0.42, 0.18]}>
        <meshStandardMaterial color="#2451e6" roughness={0.32} metalness={0.22} />
      </mesh>
      <mesh geometry={nodeGeo} position={[-1.44, -0.25, 0.88]}>
        <meshStandardMaterial color="#16170f" roughness={0.4} metalness={0.25} />
      </mesh>

      <gridHelper
        args={[5.6, 11, "#16170f", "#8b8b83"]}
        position={[0, -1.7, 0]}
        onUpdate={(self) => {
          const mats = Array.isArray(self.material) ? self.material : [self.material];
          mats.forEach((m) => {
            m.transparent = true;
            m.opacity = 0.14;
          });
        }}
      />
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
        position={[3.8, 2.35, 5.4]}
        fov={35}
        near={0.1}
        far={50}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.85} color="#f5f4f0" />
      <directionalLight position={[5, 8, 5]} intensity={1.4} color="#ffffff" />
      <directionalLight position={[-4, -2, -4]} intensity={0.35} color="#d6d5ce" />
      <HeroSculpture pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
