import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ChessPiece, type PieceType } from './ChessPieces';

const DARK_WALNUT = '#1a1410';
const OBSIDIAN = '#0d0a08';
const GOLD = '#d9961f';
const IVORY = '#e8dcc4';

type FloatPiece = {
  type: PieceType;
  color: string;
  position: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  tilt: number;
};

const FLOATING_PIECES: FloatPiece[] = [
  { type: 'king', color: GOLD, position: [-2.8, 0.8, -0.5], scale: 0.7, speed: 0.4, phase: 0, tilt: 0.15 },
  { type: 'queen', color: IVORY, position: [2.6, 1.2, -0.3], scale: 0.65, speed: 0.5, phase: 1.2, tilt: -0.12 },
  { type: 'knight', color: GOLD, position: [1.8, 0.4, 1.2], scale: 0.55, speed: 0.6, phase: 2.4, tilt: 0.2 },
  { type: 'rook', color: IVORY, position: [-2.0, 0.3, 1.5], scale: 0.5, speed: 0.45, phase: 3.1, tilt: -0.18 },
  { type: 'bishop', color: GOLD, position: [0.2, 1.6, -1.8], scale: 0.5, speed: 0.35, phase: 4.0, tilt: 0.1 },
  { type: 'pawn', color: IVORY, position: [-0.8, 0.2, 2.0], scale: 0.4, speed: 0.7, phase: 5.2, tilt: 0.22 },
];

function Chessboard() {
  const tiles = useMemo(() => {
    const arr: { pos: [number, number, number]; dark: boolean }[] = [];
    for (let x = 0; x < 8; x++) {
      for (let z = 0; z < 8; z++) {
        arr.push({
          pos: [(x - 3.5) * 0.7, 0, (z - 3.5) * 0.7],
          dark: (x + z) % 2 === 0,
        });
      }
    }
    return arr;
  }, []);

  return (
    <group rotation={[-0.05, 0, 0]}>
      {/* Board base */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.12, 5.8]} />
        <meshStandardMaterial color={OBSIDIAN} metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Tiles */}
      {tiles.map((t, i) => (
        <mesh key={i} position={t.pos} receiveShadow>
          <boxGeometry args={[0.68, 0.04, 0.68]} />
          <meshStandardMaterial
            color={t.dark ? DARK_WALNUT : '#2a2018'}
            metalness={t.dark ? 0.3 : 0.15}
            roughness={t.dark ? 0.45 : 0.6}
          />
        </mesh>
      ))}
      {/* Gold border frame */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[5.95, 0.08, 5.95]} />
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.0, 0]}>
        <boxGeometry args={[5.7, 0.02, 5.7]} />
        <meshStandardMaterial color={DARK_WALNUT} metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  );
}

function FloatingPiece({ data }: { data: FloatPiece }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const y = data.position[1] + Math.sin(t * data.speed + data.phase) * 0.25;
    ref.current.position.y = y;
    ref.current.rotation.y = t * data.tilt + data.phase;
    ref.current.rotation.x = Math.sin(t * data.speed * 0.7 + data.phase) * 0.08;
  });

  return (
    <group ref={ref} position={data.position} scale={data.scale}>
      <ChessPiece
        type={data.type}
        color={data.color}
        metalness={data.color === GOLD ? 0.9 : 0.3}
        roughness={data.color === GOLD ? 0.15 : 0.4}
      />
    </group>
  );
}

function GoldDust({ count = 200 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 1] = Math.random() * 5 + 0.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(t * 0.3 + i) * 0.002;
      arr[i * 3] += Math.cos(t * 0.2 + i * 0.5) * 0.001;
    }
    pos.needsUpdate = true;
    ref.current.rotation.y = t * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        color={GOLD}
        size={0.035}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function CameraController({ scrollY }: { scrollY: React.MutableRefObject<number> }) {
  const { camera, pointer } = useThree();
  const targetPos = useRef(new THREE.Vector3());

  useFrame(() => {
    const mx = pointer.x * 1.5;
    const my = pointer.y * 0.8;
    const scroll = scrollY.current;

    targetPos.current.set(
      mx * 0.8,
      3.2 + my * 0.5 - scroll * 0.003,
      7 - scroll * 0.004
    );
    camera.position.lerp(targetPos.current, 0.05);
    camera.lookAt(mx * 0.3, 0.5 - scroll * 0.002, 0);
  });

  return null;
}

function ScrollTracker({ scrollY }: { scrollY: React.MutableRefObject<number> }) {
  useFrame(() => {
    scrollY.current = window.scrollY;
  });
  return null;
}

export default function ChessHeroScene({
  scrollY,
}: {
  scrollY: React.MutableRefObject<number>;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      camera={{ position: [0, 3.2, 7], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <CameraController scrollY={scrollY} />
      <ScrollTracker scrollY={scrollY} />

      {/* Studio lighting */}
      <ambientLight intensity={0.35} color="#f4df95" />
      <directionalLight
        position={[4, 8, 4]}
        intensity={1.8}
        color="#fff5d0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[-5, 4, -3]} intensity={0.6} color="#d9961f" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#e9b236" />
      <spotLight position={[2, 6, 3]} angle={0.4} penumbra={0.5} intensity={0.8} color="#fff5d0" />

      <Chessboard />
      {FLOATING_PIECES.map((p, i) => (
        <FloatingPiece key={i} data={p} />
      ))}
      <GoldDust count={180} />

      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.4}
        scale={8}
        blur={2.5}
        far={4}
        color="#000000"
      />

      <Environment preset="warehouse" environmentIntensity={0.4} />
      <fog attach="fog" args={['#0a0806', 8, 18]} />
    </Canvas>
  );
}
