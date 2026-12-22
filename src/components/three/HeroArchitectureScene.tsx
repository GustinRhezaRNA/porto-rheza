import { PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { heroScrollState } from "@/lib/heroScroll";

// Creates a crisp dark IDE / terminal screen texture drawn on an offscreen canvas
// so the 3D laptop actually displays recognizable software engineering UI.
function createCodeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Dark obsidian editor background
  ctx.fillStyle = "#11120d";
  ctx.fillRect(0, 0, 640, 400);

  // Top title bar
  ctx.fillStyle = "#1a1b14";
  ctx.fillRect(0, 0, 640, 32);
  ["#e05d4e", "#e5b546", "#5bbd6e"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(20 + i * 16, 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "rgba(231,230,225,0.45)";
  ctx.font = "500 11px ui-monospace, monospace";
  ctx.fillText("architecture.ts  —  porto-rheza", 84, 20);

  // Left sidebar
  ctx.fillStyle = "#15160f";
  ctx.fillRect(0, 32, 130, 368);
  ctx.fillStyle = "rgba(231,230,225,0.22)";
  const files = ["src/", "  api/", "  db/", "  auth/", "  ui/", "docker/", "ci.yml"];
  files.forEach((f, i) => {
    ctx.fillStyle = i === 1 ? "#2451e6" : "rgba(231,230,225,0.4)";
    ctx.fillText(f, 14, 62 + i * 24);
  });

  // Code lines
  const lines: Array<[string, string]> = [
    ["#7aa0ff", "export const system = defineProduct({"],
    ["#e7e6e1", "  frontend: 'React 19 · Next.js · TS',"],
    ["#e7e6e1", "  backend:  'NestJS · FastAPI · GraphQL',"],
    ["#e7e6e1", "  data:     'PostgreSQL · Redis · Prisma',"],
    ["#e7e6e1", "  security: 'JWT · OIDC · RBAC',"],
    ["#e7e6e1", "  deploy:   'Docker · AWS · CI/CD',"],
    ["#7aa0ff", "});"],
    ["rgba(231,230,225,0.35)", ""],
    ["#5bbd6e", "✓  45 spec suites passing"],
    ["#5bbd6e", "✓  build & prerender ready (0 errors)"],
    ["#7aa0ff", "→  shipping to production..."],
  ];

  ctx.font = "500 13px ui-monospace, monospace";
  lines.forEach(([col, text], i) => {
    ctx.fillStyle = "rgba(231,230,225,0.18)";
    ctx.fillText(String(i + 1).padStart(2, "0"), 148, 70 + i * 24);
    ctx.fillStyle = col;
    ctx.fillText(text, 180, 70 + i * 24);
  });

  // Live metrics mini card bottom right
  ctx.fillStyle = "#191a13";
  ctx.fillRect(420, 290, 196, 86);
  ctx.strokeStyle = "rgba(36,81,230,0.65)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(420, 290, 196, 86);
  ctx.fillStyle = "rgba(231,230,225,0.5)";
  ctx.font = "600 10px ui-monospace, monospace";
  ctx.fillText("SYSTEM HEALTH", 436, 314);
  ctx.fillStyle = "#e7e6e1";
  ctx.font = "700 22px ui-monospace, monospace";
  ctx.fillText("99.98%", 436, 344);
  ctx.fillStyle = "#2451e6";
  ctx.fillRect(436, 356, 164, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Creates a realistic chiclet keycap grid texture for the laptop deck
function createKeyboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#c8c7bf";
  ctx.fillRect(0, 0, 512, 220);

  // Recessed dark well
  ctx.fillStyle = "#1c1d15";
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 200, 10);
  ctx.fill();

  const rows = [14, 14, 13, 12, 8];
  const rowH = 32;
  rows.forEach((count, r) => {
    const gap = 5;
    const totalW = 472;
    const y = 20 + r * (rowH + 6);
    if (r === 4) {
      // Bottom row with wide spacebar
      const widths = [44, 44, 44, 184, 44, 44, 44];
      let x = 20;
      widths.forEach((w, i) => {
        ctx.fillStyle = i === 3 ? "#2b2d22" : "#24251c";
        ctx.beginPath();
        ctx.roundRect(x, y, w, rowH, 4);
        ctx.fill();
        x += w + gap;
      });
    } else {
      const kw = (totalW - (count - 1) * gap) / count;
      for (let c = 0; c < count; c++) {
        const x = 20 + c * (kw + gap);
        ctx.fillStyle = r === 0 && c === 0 ? "#2451e6" : "#24251c";
        ctx.beginPath();
        ctx.roundRect(x, y, kw, rowH, 4);
        ctx.fill();
      }
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const WorkstationModel = ({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const screenGlassRef = useRef<THREE.Mesh>(null);
  const pcbGroupRef = useRef<THREE.Group>(null);
  const baseDeckRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const { size } = useThree();

  const screenTex = useMemo(() => createCodeScreenTexture(), []);
  const keyboardTex = useMemo(() => createKeyboardTexture(), []);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      keyboardTex.dispose();
    };
  }, [screenTex, keyboardTex]);

  const scale = size.width < 420 ? 0.78 : 0.96;

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const g = rootRef.current;
    if (!g) return;

    const hp = heroScrollState.progress;
    // Peak hardware exploded view at hp = 0.5 (phase "02 · System")
    const targetExplode = Math.pow(Math.sin(Math.min(1, Math.max(0, hp)) * Math.PI), 0.85);
    explodeRef.current = THREE.MathUtils.lerp(explodeRef.current, targetExplode, dt * 6);
    const e = explodeRef.current;

    // Gentle floating + pointer parallax + orbital rotation across scroll
    const p = pointerRef.current;
    g.rotation.y = THREE.MathUtils.lerp(
      g.rotation.y,
      -0.38 + p.x * 0.42 + hp * 0.85 + Math.sin(t * 0.45) * 0.08,
      dt * 4,
    );
    g.rotation.x = THREE.MathUtils.lerp(
      g.rotation.x,
      0.16 - p.y * 0.2 + e * 0.06,
      dt * 4,
    );
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      -0.25 + Math.sin(t * 0.9) * 0.04,
      dt * 4,
    );

    // Lid opens cleanly as user scrolls out of "01 · Idea"
    if (lidGroupRef.current) {
      const lidAngle = -0.22 - e * 0.14 + Math.sin(t * 0.5) * 0.015;
      lidGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        lidGroupRef.current.rotation.x,
        lidAngle,
        dt * 5,
      );
    }

    // Hardware exploded separation: display panel pulls forward, PCB drops down
    if (screenGlassRef.current) {
      screenGlassRef.current.position.z = 0.065 + e * 0.58;
    }
    if (pcbGroupRef.current) {
      pcbGroupRef.current.position.y = -0.02 - e * 0.42;
      pcbGroupRef.current.visible = e > 0.02;
    }
    if (baseDeckRef.current) {
      baseDeckRef.current.position.y = e * 0.18;
    }
    // Companion mobile device glides upward on explode
    if (phoneRef.current) {
      phoneRef.current.position.y = 0.14 + e * 0.5 + Math.sin(t * 1.1 + 1) * 0.03;
      phoneRef.current.rotation.y = -0.45 + e * 0.4;
    }

    // Smooth camera orbit locked on origin
    const camAngle = 0.42 + hp * 0.55;
    const camRadius = 6.2 - e * 0.3;
    const camY = 2.0 + hp * 0.8 + e * 0.35;
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      Math.sin(camAngle) * camRadius,
      dt * 4.5,
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      Math.cos(camAngle) * camRadius,
      dt * 4.5,
    );
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, dt * 4.5);
    state.camera.lookAt(0, 0.25, 0);
  });

  return (
    <group ref={rootRef} scale={scale}>
      {/* Studio circular plinth shadow hint */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.58, 0]}>
        <ringGeometry args={[2.1, 2.13, 64]} />
        <meshBasicMaterial color="#16170f" transparent opacity={0.18} />
      </mesh>

      {/* LAPTOP BASE CHASSIS (brushed matte aluminum body) */}
      <group ref={baseDeckRef}>
        <RoundedBox args={[2.8, 0.12, 1.88]} radius={0.05} smoothness={4} position={[0, 0, 0.35]}>
          <meshStandardMaterial color="#cfcec6" roughness={0.38} metalness={0.55} />
        </RoundedBox>

        {/* Keyboard recessed deck */}
        <mesh position={[0, 0.062, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.46, 1.02]} />
          <meshStandardMaterial map={keyboardTex} roughness={0.65} metalness={0.1} />
        </mesh>

        {/* Trackpad */}
        <RoundedBox args={[0.92, 0.008, 0.56]} radius={0.01} position={[0, 0.061, 0.96]}>
          <meshStandardMaterial color="#bfbeb6" roughness={0.3} metalness={0.45} />
        </RoundedBox>

        {/* Side USB-C precision ports */}
        <mesh position={[-1.402, 0, 0.12]}>
          <boxGeometry args={[0.01, 0.028, 0.11]} />
          <meshBasicMaterial color="#16170f" />
        </mesh>
        <mesh position={[-1.402, 0, 0.32]}>
          <boxGeometry args={[0.01, 0.028, 0.11]} />
          <meshBasicMaterial color="#16170f" />
        </mesh>

        {/* Hinge barrel */}
        <mesh position={[0, 0.04, -0.58]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 2.2, 20]} />
          <meshStandardMaterial color="#1c1d15" roughness={0.4} metalness={0.6} />
        </mesh>

        {/* LAPTOP LID + LIVE CODE SCREEN */}
        <group ref={lidGroupRef} position={[0, 0.06, -0.58]} rotation={[-0.22, 0, 0]}>
          {/* Outer aluminum lid shell */}
          <RoundedBox args={[2.8, 1.82, 0.07]} radius={0.045} smoothness={4} position={[0, 0.92, 0]}>
            <meshStandardMaterial color="#c9c8c0" roughness={0.35} metalness={0.58} />
          </RoundedBox>

          {/* Back dark minimalist logo dot */}
          <mesh position={[0, 0.95, -0.038]}>
            <circleGeometry args={[0.1, 24]} />
            <meshStandardMaterial color="#2451e6" roughness={0.3} metalness={0.2} />
          </mesh>

          {/* Inner dark glass bezel */}
          <mesh position={[0, 0.92, 0.038]}>
            <planeGeometry args={[2.68, 1.7]} />
            <meshStandardMaterial color="#12130e" roughness={0.2} metalness={0.3} />
          </mesh>

          {/* Glowing live code UI display (detaches forward on explode!) */}
          <mesh ref={screenGlassRef} position={[0, 0.92, 0.065]}>
            <planeGeometry args={[2.52, 1.56]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>
        </group>
      </group>

      {/* INTERNAL LOGIC BOARD (revealed underneath chassis during 02 · System explode!) */}
      <group ref={pcbGroupRef} position={[0, -0.02, 0.35]}>
        <RoundedBox args={[2.58, 0.05, 1.66]} radius={0.02}>
          <meshStandardMaterial color="#191a14" roughness={0.65} metalness={0.35} />
        </RoundedBox>
        {/* Main SoC Apple-silicon style chip */}
        <RoundedBox args={[0.62, 0.06, 0.62]} radius={0.015} position={[-0.25, 0.04, -0.1]}>
          <meshStandardMaterial color="#2c2e26" roughness={0.3} metalness={0.7} />
        </RoundedBox>
        {/* Cobalt accent die */}
        <mesh position={[-0.25, 0.075, -0.1]}>
          <boxGeometry args={[0.26, 0.01, 0.26]} />
          <meshStandardMaterial color="#2451e6" roughness={0.25} metalness={0.4} />
        </mesh>
        {/* Dual battery cells */}
        {[-0.85, 0.72].map((bx, i) => (
          <RoundedBox key={i} args={[0.72, 0.04, 1.2]} radius={0.015} position={[bx, 0.035, 0.08]}>
            <meshStandardMaterial color="#2b2c23" roughness={0.55} metalness={0.25} />
          </RoundedBox>
        ))}
        {/* Cooling fan rings */}
        {[0.3, -0.65].map((fx, i) => (
          <mesh key={i} position={[fx, 0.04, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.22, 24]} />
            <meshBasicMaterial color="#8b8b83" />
          </mesh>
        ))}
      </group>

      {/* COMPANION MOBILE PHONE (evokes responsive web & full-stack delivery) */}
      <group ref={phoneRef} position={[1.82, 0.14, 0.62]} rotation={[0, -0.45, 0]}>
        <RoundedBox args={[0.58, 1.12, 0.055]} radius={0.06} smoothness={4}>
          <meshStandardMaterial color="#16170f" roughness={0.3} metalness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.5, 1.02]} />
          <meshStandardMaterial color="#dcdbd5" roughness={0.3} />
        </mesh>
        {/* Mini UI blocks on phone screen */}
        <mesh position={[0, 0.28, 0.032]}>
          <planeGeometry args={[0.4, 0.26]} />
          <meshBasicMaterial color="#16170f" />
        </mesh>
        <mesh position={[-0.1, 0.04, 0.032]}>
          <planeGeometry args={[0.2, 0.12]} />
          <meshBasicMaterial color="#2451e6" />
        </mesh>
        <mesh position={[0.11, 0.04, 0.032]}>
          <planeGeometry args={[0.18, 0.12]} />
          <meshBasicMaterial color="#a6a59d" />
        </mesh>
        <mesh position={[0, -0.2, 0.032]}>
          <planeGeometry args={[0.4, 0.22]} />
          <meshBasicMaterial color="#bcbcb3" />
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
        position={[3.0, 2.1, 5.8]}
        fov={34}
        near={0.1}
        far={50}
        onUpdate={(cam) => cam.lookAt(0, 0.25, 0)}
      />
      <ambientLight intensity={0.95} color="#f7f6f2" />
      <directionalLight position={[5, 8, 6]} intensity={1.6} color="#ffffff" />
      <directionalLight position={[-5, 2, -4]} intensity={0.5} color="#dcdbd5" />
      <WorkstationModel pointerRef={pointerRef} />
    </View>
  );
};

export default HeroArchitectureScene;
