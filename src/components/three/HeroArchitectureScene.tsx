import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

type KeyDef = {
  x: number;
  z: number;
  w: number;
  color: string;
  colIndex: number;
  rowIndex: number;
};

// Authentic 65% CNC Mechanical Keyboard layout (5 rows, sculpted keycaps)
function buildKeyboardLayout(): KeyDef[] {
  const keys: KeyDef[] = [];
  const unit = 0.255;
  const gap = 0.022;
  const step = unit + gap;
  const totalUnits = 15; // 15u wide 65% board (14u + 1u nav column)
  const startX = -((totalUnits * step - gap) / 2);
  const startZ = -((5 * step - gap) / 2);

  // [widthInUnits, variant] per row
  // variants: 'alpha' (warm off-white), 'mod' (matte obsidian), 'accent' (cobalt Esc/Enter)
  const rows: Array<Array<[number, "alpha" | "mod" | "accent"]>> = [
    // Row 0: Esc + 1..0 - = Backspace + (space for rotary knob on col 14)
    [
      [1, "accent"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"],
      [2, "mod"],
    ],
    // Row 1: Tab + QWERTYUIOP [] \ + PgUp
    [
      [1.5, "mod"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"],
      [1.5, "mod"],
      [1, "mod"],
    ],
    // Row 2: Caps + ASDFGHJKL ; ' + Enter + PgDn
    [
      [1.75, "mod"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"],
      [2.25, "accent"],
      [1, "mod"],
    ],
    // Row 3: Shift + ZXCVBNM , . / + Shift + Up + End
    [
      [2.25, "mod"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"], [1, "alpha"],
      [1.75, "mod"],
      [1, "mod"],
      [1, "mod"],
    ],
    // Row 4: Ctrl Win Alt + Spacebar (6.25u) + Alt Fn + Left Down Right
    [
      [1.25, "mod"],
      [1.25, "mod"],
      [1.25, "mod"],
      [6.25, "mod"],
      [1, "mod"],
      [1, "mod"],
      [1, "mod"],
      [1, "mod"],
      [1, "mod"],
    ],
  ];

  const palette = {
    alpha: "#efeee8",
    mod: "#1b1c15",
    accent: "#2451e6",
  };

  rows.forEach((row, r) => {
    let cursorU = 0;
    row.forEach(([wUnits, kind], c) => {
      const realW = wUnits * step - gap;
      const x = startX + cursorU * step + realW / 2;
      const z = startZ + r * step + unit / 2;
      keys.push({
        x,
        z,
        w: realW,
        color: palette[kind],
        colIndex: c,
        rowIndex: r,
      });
      cursorU += wUnits;
    });
  });

  return keys;
}

// Sculpted CNC 65% Mechanical Keyboard with Knurled Rotary Knob & Coiled USB-C Cable
const MechanicalKeyboardModel = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const knobRef = useRef<THREE.Group>(null);
  const keyRefs = useRef<Array<THREE.Mesh | null>>([]);
  const { size } = useThree();

  const keys = useMemo(() => buildKeyboardLayout(), []);

  // Coiled aviator USB-C cable emerging from top-left rear port
  const cableGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // Plug lead going straight back from rear-left port
    pts.push(new THREE.Vector3(-1.42, 0.04, -0.78));
    pts.push(new THREE.Vector3(-1.42, 0.04, -1.08));
    pts.push(new THREE.Vector3(-1.26, 0.04, -1.24));
    // Helical coil section running along the back edge
    const coils = 16;
    const stepsPerCoil = 10;
    const total = coils * stepsPerCoil;
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const angle = t * coils * Math.PI * 2;
      const x = -1.16 + t * 1.68;
      const y = 0.06 + Math.sin(angle) * 0.075;
      const z = -1.26 + Math.cos(angle) * 0.075;
      pts.push(new THREE.Vector3(x, y, z));
    }
    // Tail exiting gently rightward
    pts.push(new THREE.Vector3(0.76, 0.04, -1.26));
    pts.push(new THREE.Vector3(1.15, 0.03, -1.32));
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 180, 0.024, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      cableGeo.dispose();
    };
  }, [cableGeo]);

  const scale = size.width < 420 ? 0.78 : 1.02;

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (!g) return;

    const hp = heroScrollState.progress;
    const p = pointerRef.current;

    // Tactile product-showcase angle + subtle pointer tilt + scroll orbit
    const targetRotY = -0.34 + p.x * 0.34 + hp * 0.95 + Math.sin(t * 0.35) * 0.05;
    const targetRotX = 0.42 - p.y * 0.18 + Math.min(0.25, hp * 0.7);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, dt * 4);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, dt * 4);
    g.position.y = Math.sin(t * 0.8) * 0.035;

    // Knurled rotary encoder knob spins live with page scroll!
    if (knobRef.current) {
      knobRef.current.rotation.y = THREE.MathUtils.lerp(
        knobRef.current.rotation.y,
        hp * Math.PI * 6 + t * 0.25,
        dt * 6,
      );
    }

    // Tactile typing ripple across keycaps reacting to cursor position
    const cursorX = p.x * 2.1;
    const cursorZ = p.y * 0.9;
    const activePointer = Math.abs(p.x) > 0.02 || Math.abs(p.y) > 0.02;
    const waveCenter = Math.sin(t * 1.1) * 1.6;

    keyRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const k = keys[idx];
      if (!k) return;

      let press: number;
      if (activePointer) {
        const dist = Math.hypot(k.x - cursorX, k.z - cursorZ);
        press = Math.max(0, 1 - dist / 0.65) * 0.055;
      } else {
        // Gentle idle mechanical typing cadence ripple
        const dist = Math.abs(k.x - waveCenter);
        press = Math.max(0, 1 - dist / 0.45) * 0.026;
      }

      const targetY = 0.145 - press;
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetY, dt * 12);
    });
  });

  return (
    <group ref={rootRef} scale={scale} position={[0, -0.05, 0.08]}>
      {/* CNC Brushed Aluminum Chassis Base (subtle 6-degree ergonomic incline) */}
      <group rotation={[0.09, 0, 0]}>
        {/* Lower anodized weight & body */}
        <RoundedBox args={[4.42, 0.22, 1.66]} radius={0.055} smoothness={4} position={[0, -0.02, 0]}>
          <meshStandardMaterial color="#c9c8c0" roughness={0.32} metalness={0.68} />
        </RoundedBox>

        {/* Dark matte switch plate recessed inside the aluminum bezel */}
        <RoundedBox args={[4.18, 0.06, 1.44]} radius={0.025} smoothness={3} position={[0, 0.075, 0]}>
          <meshStandardMaterial color="#141510" roughness={0.65} metalness={0.25} />
        </RoundedBox>

        {/* Subtle anodized chamfer accent strip along the front lip */}
        <mesh position={[0, 0.01, 0.832]}>
          <boxGeometry args={[1.1, 0.024, 0.01]} />
          <meshStandardMaterial color="#16170f" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Sculpted PBT Keycaps */}
        {keys.map((k, idx) => (
          <RoundedBox
            key={idx}
            ref={(el) => {
              keyRefs.current[idx] = el;
            }}
            args={[k.w, 0.125, 0.24]}
            radius={0.024}
            smoothness={3}
            position={[k.x, 0.145, k.z]}
          >
            <meshStandardMaterial
              color={k.color}
              roughness={k.color === "#efeee8" ? 0.62 : 0.48}
              metalness={k.color === "#2451e6" ? 0.18 : 0.08}
            />
          </RoundedBox>
        ))}

        {/* Top-Right Knurled Aluminum Rotary Encoder Knob */}
        <group ref={knobRef} position={[1.93, 0.16, -0.555]}>
          <mesh>
            <cylinderGeometry args={[0.135, 0.145, 0.18, 28]} />
            <meshStandardMaterial color="#181913" roughness={0.28} metalness={0.78} />
          </mesh>
          {/* Top machined cap + white index tick mark */}
          <mesh position={[0, 0.092, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.01, 28]} />
            <meshStandardMaterial color="#2a2b22" roughness={0.22} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.1, 0.065]}>
            <boxGeometry args={[0.02, 0.01, 0.065]} />
            <meshBasicMaterial color="#efeee8" />
          </mesh>
        </group>

        {/* Rear USB-C Aluminum Housing + Coiled Aviator Cable */}
        <RoundedBox args={[0.18, 0.09, 0.14]} radius={0.02} position={[-1.42, 0.04, -0.84]}>
          <meshStandardMaterial color="#181913" roughness={0.35} metalness={0.65} />
        </RoundedBox>
        {/* Metallic aviator connector barrel */}
        <mesh position={[0.68, 0.04, -1.26]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.34, 18]} />
          <meshStandardMaterial color="#c4c3bb" roughness={0.24} metalness={0.86} />
        </mesh>
        <mesh geometry={cableGeo}>
          <meshStandardMaterial color="#23241c" roughness={0.72} metalness={0.12} />
        </mesh>
      </group>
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
        position={[0.4, 2.35, 4.9]}
        fov={32}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0, -0.05, 0)}
      />
      <ambientLight intensity={0.95} color="#f7f6f2" />
      <directionalLight position={[4, 8, 5]} intensity={1.65} color="#ffffff" />
      <directionalLight position={[-5, 3, -3]} intensity={0.55} color="#dcdbd5" />
      <MechanicalKeyboardModel pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
