import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

type KeyKind = "alpha" | "mod" | "accent";

type KeyDef = {
  x: number;
  z: number;
  w: number;
  kind: KeyKind;
  label: string;
  sub?: string;
  align?: "left" | "center";
  uStart: number;
  uWidth: number;
  row: number;
};

// Exact Royal Kludge RK65 66-key + top-right rotary encoder layout
// Recolored to match porto-rheza's warm editorial monochrome palette:
// - Case: warm off-white stone (#e7e6e1) + dark recessed plate (#282923)
// - Modifiers: crisp warm ivory (#f2f1ec)
// - Alphas: warm architectural slate (#54544c)
// - RK65 Signature Accent Cluster (Esc, Enter, Spacebar, Arrows): deep obsidian (#16170f)
function buildRK65Layout(): KeyDef[] {
  const unit = 0.252;
  const gap = 0.02;
  const step = unit + gap;
  const totalU = 16; // 15u main block + 1u right nav/knob column (exact RK65 proportions)
  const boardW = totalU * step - gap;
  const boardD = 5 * step - gap;
  const startX = -boardW / 2;
  const startZ = -boardD / 2;

  type Spec = [number, KeyKind, string, string?, ("left" | "center")?, number?];

  // Each row specifies [uWidth, kind, label, sub?, align?, extraGapBeforeInU?]
  const rows: Spec[][] = [
    // Row 0: Esc, 1..0, -, =, Backspace (2u), [gap for rotary knob at u=15]
    [
      [1, "accent", "Esc", undefined, "left"],
      [1, "alpha", "1", "!"],
      [1, "alpha", "2", "@"],
      [1, "alpha", "3", "#"],
      [1, "alpha", "4", "$"],
      [1, "alpha", "5", "%"],
      [1, "alpha", "6", "^"],
      [1, "alpha", "7", "&"],
      [1, "alpha", "8", "*"],
      [1, "alpha", "9", "("],
      [1, "alpha", "0", ")"],
      [1, "alpha", "-", "_"],
      [1, "alpha", "=", "+"],
      [2, "mod", "← Backspace", undefined, "center"],
    ],
    // Row 1: Tab (1.5u), Q..], \ (1.5u), Del (1u)
    [
      [1.5, "mod", "Tab", "⇥", "left"],
      [1, "alpha", "Q"],
      [1, "alpha", "W"],
      [1, "alpha", "E"],
      [1, "alpha", "R"],
      [1, "alpha", "T"],
      [1, "alpha", "Y"],
      [1, "alpha", "U"],
      [1, "alpha", "I"],
      [1, "alpha", "O"],
      [1, "alpha", "P"],
      [1, "alpha", "[", "{"],
      [1, "alpha", "]", "}"],
      [1.5, "alpha", "\\", "|"],
      [1, "mod", "Del", undefined, "center"],
    ],
    // Row 2: Caps Lock (1.75u), A..', Enter (2.25u), PgUp (1u)
    [
      [1.75, "mod", "Caps Lock", undefined, "left"],
      [1, "alpha", "A"],
      [1, "alpha", "S"],
      [1, "alpha", "D"],
      [1, "alpha", "F"],
      [1, "alpha", "G"],
      [1, "alpha", "H"],
      [1, "alpha", "J"],
      [1, "alpha", "K"],
      [1, "alpha", "L"],
      [1, "alpha", ";", ":"],
      [1, "alpha", "'", '"'],
      [2.25, "accent", "↵ Enter", undefined, "center"],
      [1, "mod", "PgUp", undefined, "center"],
    ],
    // Row 3: Shift (2.25u), Z../, R-Shift (1.75u), Up (1u), PgDn (1u)
    [
      [2.25, "mod", "⇧ Shift", undefined, "left"],
      [1, "alpha", "Z"],
      [1, "alpha", "X"],
      [1, "alpha", "C"],
      [1, "alpha", "V"],
      [1, "alpha", "B"],
      [1, "alpha", "N"],
      [1, "alpha", "M"],
      [1, "alpha", ",", "<"],
      [1, "alpha", ".", ">"],
      [1, "alpha", "/", "?"],
      [1.75, "mod", "⇧ Shift", undefined, "center"],
      [1, "accent", "↑", undefined, "center"],
      [1, "mod", "PgDn", undefined, "center"],
    ],
    // Row 4: Ctrl(1.25), Win(1.25), Alt(1.25), Space(6.25), Alt(1), Fn(1), [0.5u LED blocker], ←, ↓, →
    [
      [1.25, "mod", "Ctrl", undefined, "left"],
      [1.25, "mod", "⌘", undefined, "center"],
      [1.25, "mod", "Alt", undefined, "left"],
      [6.25, "accent", "", undefined, "center"],
      [1, "mod", "Alt", undefined, "center"],
      [1, "mod", "Fn", undefined, "center"],
      [1, "accent", "←", undefined, "center", 0.5],
      [1, "accent", "↓", undefined, "center"],
      [1, "accent", "→", undefined, "center"],
    ],
  ];

  const keys: KeyDef[] = [];
  rows.forEach((row, r) => {
    let cursorU = 0;
    row.forEach(([uWidth, kind, label, sub, align, extraGap]) => {
      if (extraGap) cursorU += extraGap;
      const realW = uWidth * step - gap;
      const x = startX + cursorU * step + realW / 2;
      const z = startZ + r * step + unit / 2;
      keys.push({
        x,
        z,
        w: realW,
        kind,
        label,
        sub,
        align: align ?? "left",
        uStart: cursorU,
        uWidth,
        row: r,
      });
      cursorU += uWidth;
    });
  });

  return keys;
}

const KEY_COLORS: Record<KeyKind, { base: string; top: string; text: string }> = {
  alpha: { base: "#4f4f47", top: "#5b5b52", text: "#f2f1ec" },
  mod: { base: "#dfded8", top: "#f2f1ec", text: "#16170f" },
  accent: { base: "#14150f", top: "#1e1f17", text: "#e7e6e1" },
};

// Renders a crisp high-res legend texture for the top cap surface of a key
function createKeyCapTexture(k: KeyDef): THREE.CanvasTexture {
  const pxPerU = 112;
  const cw = Math.max(96, Math.round(k.uWidth * pxPerU));
  const ch = 112;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const pal = KEY_COLORS[k.kind];
  ctx.fillStyle = pal.top;
  ctx.fillRect(0, 0, cw, ch);

  // Subtle top dish shading for realistic PBT keycap concavity
  const grad = ctx.createRadialGradient(
    cw * 0.5,
    ch * 0.48,
    6,
    cw * 0.5,
    ch * 0.5,
    Math.max(cw, ch) * 0.65,
  );
  grad.addColorStop(0, "rgba(255,255,255,0.06)");
  grad.addColorStop(1, "rgba(0,0,0,0.08)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, cw, ch);

  // Signature RK65 Spacebar thin indicator bar (toned in subtle warm light / cobalt)
  if (k.uWidth >= 6) {
    ctx.fillStyle = "#2451e6";
    ctx.beginPath();
    ctx.roundRect(cw * 0.5 - 32, ch * 0.5 - 4, 64, 8, 4);
    ctx.fill();
  } else if (k.label) {
    ctx.fillStyle = pal.text;
    const isLong = k.label.length > 2;
    const fontSize = isLong ? 22 : 30;
    ctx.font = `600 ${fontSize}px 'Inter Variable', Inter, system-ui, sans-serif`;
    ctx.textBaseline = "middle";

    if (k.sub) {
      // Dual legend (numbers & punctuation)
      ctx.textAlign = "left";
      ctx.font = `600 22px 'Inter Variable', Inter, system-ui, sans-serif`;
      ctx.fillText(k.sub, 18, 34);
      ctx.font = `600 26px 'Inter Variable', Inter, system-ui, sans-serif`;
      ctx.fillText(k.label, 18, 72);
    } else if (k.align === "center") {
      ctx.textAlign = "center";
      ctx.fillText(k.label, cw * 0.5, ch * 0.5);
    } else {
      ctx.textAlign = "left";
      ctx.fillText(k.label, 18, isLong ? ch * 0.5 : 42);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const RK65KeyboardModel = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const knobRef = useRef<THREE.Group>(null);
  const keyRefs = useRef<Array<THREE.Group | null>>([]);
  const { size } = useThree();

  const keys = useMemo(() => buildRK65Layout(), []);
  const textures = useMemo(() => keys.map((k) => createKeyCapTexture(k)), [keys]);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  const scale = size.width < 420 ? 0.72 : 0.94;

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (!g) return;

    const hp = heroScrollState.progress;
    const p = pointerRef.current;

    // Clean product-photography angle showing full RK65 face + crisp top-right rotary knob
    const targetRotY = -0.22 + p.x * 0.34 + hp * 0.85 + Math.sin(t * 0.35) * 0.04;
    const targetRotX = 0.58 - p.y * 0.18 + Math.min(0.2, hp * 0.5);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, dt * 4);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, dt * 4);
    g.position.y = Math.sin(t * 0.75) * 0.03;

    // RK65 brushed aluminum volume knob rotates smoothly with scroll
    if (knobRef.current) {
      knobRef.current.rotation.y = THREE.MathUtils.lerp(
        knobRef.current.rotation.y,
        hp * Math.PI * 6 + t * 0.2,
        dt * 6,
      );
    }

    // Tactile keycap press wave following cursor or subtle typing cadence
    const cursorX = p.x * 2.25;
    const cursorZ = p.y * 0.85;
    const activePointer = Math.abs(p.x) > 0.02 || Math.abs(p.y) > 0.02;
    const waveX = Math.sin(t * 1.15) * 1.85;

    keyRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const k = keys[idx];
      if (!k) return;

      let press: number;
      if (activePointer) {
        const dist = Math.hypot(k.x - cursorX, k.z - cursorZ);
        press = Math.max(0, 1 - dist / 0.62) * 0.055;
      } else {
        const dist = Math.abs(k.x - waveX);
        press = Math.max(0, 1 - dist / 0.45) * 0.022;
      }

      grp.position.y = THREE.MathUtils.lerp(grp.position.y, 0.135 - press, dt * 12);
    });
  });

  // Outer case dimensions tightly hugging the 16u x 5u RK65 layout
  const caseW = 4.62;
  const caseD = 1.62;

  return (
    <group ref={rootRef} scale={scale} position={[-0.08, -0.02, 0.05]}>
      {/* Ergonomic slight typing tilt */}
      <group rotation={[0.07, 0, 0]}>
        {/* RK65 Signature Warm Off-White / Stone Outer Rounded Case */}
        <RoundedBox
          args={[caseW, 0.22, caseD]}
          radius={0.085}
          smoothness={5}
          position={[0, -0.02, 0]}
        >
          <meshStandardMaterial color="#e7e6e1" roughness={0.42} metalness={0.12} />
        </RoundedBox>

        {/* Subtle lower bezel skirt */}
        <RoundedBox
          args={[caseW - 0.06, 0.07, caseD - 0.06]}
          radius={0.05}
          smoothness={4}
          position={[0, -0.11, 0]}
        >
          <meshStandardMaterial color="#cfcec7" roughness={0.5} metalness={0.18} />
        </RoundedBox>

        {/* Dark Recessed Inner Switch Plate (signature RK65 dark inner frame) */}
        <RoundedBox
          args={[caseW - 0.18, 0.06, caseD - 0.18]}
          radius={0.045}
          smoothness={4}
          position={[0, 0.065, 0]}
        >
          <meshStandardMaterial color="#2a2b24" roughness={0.62} metalness={0.22} />
        </RoundedBox>

        {/* Subtle warm-white backlight diffuser under keys (restrained editorial glow, no rainbow RGB) */}
        <mesh position={[0, 0.097, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[caseW - 0.26, caseD - 0.26]} />
          <meshBasicMaterial color="#e7e6e1" transparent opacity={0.16} />
        </mesh>

        {/* 66 Sculpted PBT RK65 Keycaps with Crisp Printed Legends */}
        {keys.map((k, idx) => (
          <group
            key={idx}
            ref={(el) => {
              keyRefs.current[idx] = el;
            }}
            position={[k.x, 0.135, k.z]}
          >
            {/* Keycap body */}
            <RoundedBox
              args={[k.w, 0.115, 0.236]}
              radius={0.022}
              smoothness={3}
            >
              <meshStandardMaterial
                color={KEY_COLORS[k.kind].base}
                roughness={k.kind === "mod" ? 0.52 : 0.6}
                metalness={0.06}
              />
            </RoundedBox>
            {/* Printed top surface legend cap */}
            <mesh position={[0, 0.0585, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[k.w - 0.028, 0.208]} />
              <meshStandardMaterial
                map={textures[idx]}
                roughness={0.55}
                metalness={0.04}
              />
            </mesh>
          </group>
        ))}

        {/* RK65 Signature Top-Right Brushed Silver Chamfered Rotary Volume Knob */}
        <group ref={knobRef} position={[2.035, 0.155, -0.545]}>
          {/* Outer machined metallic bezel ring */}
          <mesh>
            <cylinderGeometry args={[0.142, 0.148, 0.16, 32]} />
            <meshStandardMaterial color="#c9c8c0" roughness={0.22} metalness={0.85} />
          </mesh>
          {/* Bright recessed satin aluminum top face */}
          <mesh position={[0, 0.082, 0]}>
            <cylinderGeometry args={[0.116, 0.116, 0.012, 32]} />
            <meshStandardMaterial color="#efeee9" roughness={0.2} metalness={0.72} />
          </mesh>
          {/* Subtle dark index notch so spin is visible */}
          <mesh position={[0, 0.09, 0.072]}>
            <boxGeometry args={[0.016, 0.008, 0.048]} />
            <meshBasicMaterial color="#16170f" />
          </mesh>
        </group>

        {/* RK65 Signature 3 Vertical Indicator LEDs between Fn and Left Arrow */}
        {[0.46, 0.54, 0.62].map((lz, i) => (
          <mesh key={i} position={[1.29, 0.1, lz]}>
            <cylinderGeometry args={[0.014, 0.014, 0.012, 12]} />
            <meshBasicMaterial color={i === 0 ? "#2451e6" : "#8b8b83"} />
          </mesh>
        ))}
      </group>

      {/* RK65 Signature Tiny Detached 2.4GHz Wireless USB Dongle resting on right */}
      <group position={[2.62, -0.05, 0.44]} rotation={[0, -0.18, 0]}>
        {/* Matte white ribbed plastic grip */}
        <RoundedBox args={[0.24, 0.11, 0.18]} radius={0.018} position={[0, 0, 0.12]}>
          <meshStandardMaterial color="#efeee9" roughness={0.45} metalness={0.1} />
        </RoundedBox>
        {/* Brushed stainless steel USB-A plug */}
        <RoundedBox args={[0.2, 0.08, 0.24]} radius={0.01} position={[0, 0, -0.08]}>
          <meshStandardMaterial color="#d2d1c9" roughness={0.22} metalness={0.88} />
        </RoundedBox>
        {/* Two tiny USB plug holes */}
        {[-0.045, 0.045].map((hx, i) => (
          <mesh key={i} position={[hx, 0.041, -0.11]}>
            <boxGeometry args={[0.042, 0.004, 0.055]} />
            <meshBasicMaterial color="#16170f" />
          </mesh>
        ))}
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
        position={[0.15, 2.55, 5.1]}
        fov={31}
        near={0.1}
        far={40}
        onUpdate={(cam) => cam.lookAt(0.05, -0.04, 0)}
      />
      <ambientLight intensity={1.0} color="#f7f6f2" />
      <directionalLight position={[4, 8, 5]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-5, 3, -3]} intensity={0.5} color="#dcdbd5" />
      <RK65KeyboardModel pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
