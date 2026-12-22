import { PerspectiveCamera, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

type BlueprintVariant = "matrix" | "hub";

const BlueprintTopology = ({
  variant = "matrix",
  pointerRef,
}: {
  variant: BlueprintVariant;
  pointerRef?: RefObject<{ x: number; y: number }>;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Group>(null);

  const { boxGeo, edgesGeo, lineGeo, nodeGeo, nodes } = useMemo(() => {
    const box = new THREE.BoxGeometry(0.46, 0.28, 0.46);
    const edges = new THREE.EdgesGeometry(box);
    const node = new THREE.SphereGeometry(0.055, 10, 10);

    const pts: Array<[number, number, number]> = [];
    const lineCoords: number[] = [];

    if (variant === "matrix") {
      // Represents modular 30-module / 41-table enterprise architecture
      const layers = [-0.65, 0, 0.65];
      layers.forEach((ly, li) => {
        for (let x = -1; x <= 1; x++) {
          for (let z = -1; z <= 1; z++) {
            if (li === 1 && (x === 0 || z === 0) && !(x === 0 && z === 0)) continue;
            pts.push([x * 0.95, ly, z * 0.95]);
          }
        }
      });
      // Connect vertical & select horizontal links
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i];
          const b = pts[j];
          const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          if (dist > 0.5 && dist < 1.12) {
            lineCoords.push(a[0], a[1], a[2], b[0], b[1], b[2]);
          }
        }
      }
    } else {
      // Radial hub topology for digital shareholder meeting workflows
      pts.push([0, 0.15, 0]);
      const ringCount = 8;
      for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI * 2;
        pts.push([Math.cos(angle) * 1.45, -0.25, Math.sin(angle) * 1.45]);
        lineCoords.push(0, 0.15, 0, Math.cos(angle) * 1.45, -0.25, Math.sin(angle) * 1.45);
        const nextAngle = ((i + 1) / ringCount) * Math.PI * 2;
        lineCoords.push(
          Math.cos(angle) * 1.45,
          -0.25,
          Math.sin(angle) * 1.45,
          Math.cos(nextAngle) * 1.45,
          -0.25,
          Math.sin(nextAngle) * 1.45,
        );
      }
      // Outer elevated verification ring
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const p: [number, number, number] = [
          Math.cos(angle) * 0.92,
          0.62,
          Math.sin(angle) * 0.92,
        ];
        pts.push(p);
        lineCoords.push(0, 0.15, 0, p[0], p[1], p[2]);
      }
    }

    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(lineCoords, 3));

    return {
      boxGeo: box,
      edgesGeo: edges,
      lineGeo: lines,
      nodeGeo: node,
      nodes: pts,
    };
  }, [variant]);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      edgesGeo.dispose();
      lineGeo.dispose();
      nodeGeo.dispose();
    };
  }, [boxGeo, edgesGeo, lineGeo, nodeGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;

    const px = pointerRef?.current?.x ?? 0;
    const py = pointerRef?.current?.y ?? 0;

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, t * 0.18 + px * 0.65, dt * 3.2);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.34 - py * 0.25, dt * 3.2);

    if (pulseRef.current) {
      pulseRef.current.children.forEach((child, idx) => {
        const s = 0.8 + Math.sin(t * 2.4 + idx * 0.7) * 0.35;
        child.scale.setScalar(s);
      });
    }
  });

  return (
    <group ref={groupRef}>
      {/* Connecting encrypted edge topology */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#16170f" transparent opacity={0.28} />
      </lineSegments>

      {/* Modular blueprint blocks */}
      {nodes.map((pos, idx) => {
        const isCore = idx === 0 || (variant === "matrix" && idx % 5 === 0);
        return (
          <group key={idx} position={pos}>
            <mesh geometry={boxGeo} scale={isCore ? 1.1 : 0.78}>
              <meshStandardMaterial
                color={isCore ? "#16170f" : "#dcdbd5"}
                roughness={0.75}
                metalness={0.08}
                transparent
                opacity={isCore ? 0.92 : 0.78}
              />
            </mesh>
            <lineSegments geometry={edgesGeo} scale={isCore ? 1.1 : 0.78}>
              <lineBasicMaterial
                color={isCore ? "#e7e6e1" : "#16170f"}
                transparent
                opacity={isCore ? 0.45 : 0.32}
              />
            </lineSegments>
          </group>
        );
      })}

      {/* Pulsing signal beacon nodes */}
      <group ref={pulseRef}>
        {nodes.slice(0, 6).map((pos, idx) => (
          <mesh key={idx} geometry={nodeGeo} position={[pos[0], pos[1] + 0.22, pos[2]]}>
            <meshBasicMaterial color={idx % 2 === 0 ? "#2451e6" : "#16170f"} />
          </mesh>
        ))}
      </group>

      {/* Ground datum blueprint grid */}
      <gridHelper
        args={[5.0, 10, "#16170f", "#8b8b83"]}
        position={[0, -1.1, 0]}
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
        position={[3.6, 2.35, 4.9]}
        fov={36}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, -0.05, 0)}
      />
      <ambientLight intensity={0.9} color="#f5f4f0" />
      <directionalLight position={[4, 6, 4]} intensity={1.15} color="#ffffff" />
      <BlueprintTopology variant={variant} pointerRef={pointerRef} />
    </View>
  );
};

export default BlueprintScene;
