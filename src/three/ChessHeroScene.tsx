import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { ChessPiece, type PieceType } from './ChessPieces';

const EBONY = '#0d0a08';
const OBSIDIAN = '#15110d';
const IVORY_MAPLE = '#e0d2b4';
const MAHOGANY = '#3a2418';
const WALNUT = '#2a1c12';
const GOLD = '#d9961f';
const GOLD_BRIGHT = '#e9b236';
const IVORY = '#e8dcc4';

const TILE_SIZE = 0.68;
const BOARD_HALF = TILE_SIZE * 4;

type PlacedPiece = {
  type: PieceType;
  color: string;
  square: [number, number];
  scale: number;
  rotationY: number;
};

// Tournament opening formation on the RIGHT half of the board
// (positive X), so left-aligned hero text is never obscured.
// Squares: [file, rank] where file 4-7 = right half, rank 0-1 = back rank
const TOURNAMENT_PIECES: PlacedPiece[] = [
  // White back rank (rank 0), right side: king, queen, bishop, knight
  { type: 'king', color: IVORY, square: [4, 0], scale: 0.95, rotationY: 0 },
  { type: 'queen', color: IVORY, square: [3, 0], scale: 0.90, rotationY: 0 },
  { type: 'bishop', color: IVORY, square: [5, 0], scale: 0.85, rotationY: 0 },
  { type: 'knight', color: IVORY, square: [6, 0], scale: 0.82, rotationY: 0 },
  { type: 'rook', color: IVORY, square: [7, 0], scale: 0.80, rotationY: 0 },
  // A pawn advanced on the right side
  { type: 'pawn', color: IVORY, square: [5, 1], scale: 0.68, rotationY: 0 },
  // Black back rank (rank 7), right side — facing white
  { type: 'king', color: EBONY, square: [4, 7], scale: 0.95, rotationY: Math.PI },
  { type: 'queen', color: EBONY, square: [3, 7], scale: 0.90, rotationY: Math.PI },
  { type: 'knight', color: EBONY, square: [6, 7], scale: 0.82, rotationY: Math.PI },
];

function squareToWorld(file: number, rank: number): [number, number, number] {
  return [
    (file - 3.5) * TILE_SIZE,
    0.02,
    (rank - 3.5) * TILE_SIZE,
  ];
}

function TournamentBoard() {
  const tiles = useMemo(() => {
    const arr: { pos: [number, number, number]; light: boolean }[] = [];
    for (let f = 0; f < 8; f++) {
      for (let r = 0; r < 8; r++) {
        arr.push({
          pos: squareToWorld(f, r),
          light: (f + r) % 2 === 1,
        });
      }
    }
    return arr;
  }, []);

  const frameSize = BOARD_HALF * 2 + 0.55;
  const frameInner = BOARD_HALF * 2 + 0.04;

  return (
    <group>
      {/* Mahogany frame — beveled outer border */}
      <mesh position={[0, -0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[frameSize, 0.22, frameSize]} />
        <meshStandardMaterial color={MAHOGANY} metalness={0.25} roughness={0.35} envMapIntensity={0.5} />
      </mesh>
      {/* Inner frame trim — slightly raised walnut lip */}
      <mesh position={[0, 0.0, 0]} receiveShadow>
        <boxGeometry args={[frameInner, 0.14, frameInner]} />
        <meshStandardMaterial color={WALNUT} metalness={0.2} roughness={0.45} />
      </mesh>
      {/* Recessed playing surface base */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[BOARD_HALF * 2, 0.04, BOARD_HALF * 2]} />
        <meshStandardMaterial color={OBSIDIAN} metalness={0.1} roughness={0.7} />
      </mesh>

      {/* Tiles — matte-satin ebony and maple/ivory */}
      {tiles.map((t, i) => (
        <mesh key={i} position={[t.pos[0], 0.035, t.pos[2]]} receiveShadow>
          <boxGeometry args={[TILE_SIZE * 0.99, 0.02, TILE_SIZE * 0.99]} />
          <meshStandardMaterial
            color={t.light ? IVORY_MAPLE : EBONY}
            metalness={t.light ? 0.05 : 0.15}
            roughness={t.light ? 0.55 : 0.35}
            envMapIntensity={0.6}
          />
        </mesh>
      ))}

      {/* Gold inlay line between frame and tiles */}
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[BOARD_HALF * 2 * 0.5 - 0.02, BOARD_HALF * 2 * 0.5 + 0.02, 64]} />
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Corner accent dots on frame */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh
          key={i}
          position={[sx * (frameSize / 2 - 0.12), 0.07, sz * (frameSize / 2 - 0.12)]}
          castShadow
        >
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color={GOLD_BRIGHT} metalness={0.9} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
}

function PlacedPieceComp({ data }: { data: PlacedPiece }) {
  const ref = useRef<THREE.Group>(null);
  const [fx, , fz] = squareToWorld(data.square[0], data.square[1]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    // Very subtle idle — pieces sit firmly on the board, barely breathing
    ref.current.position.y = fx !== undefined ? 0.035 + Math.sin(t * 0.4 + data.square[0]) * 0.008 : 0.035;
    // Knight barely tilts its head
    if (data.type === 'knight') {
      ref.current.rotation.y = data.rotationY + Math.sin(t * 0.15) * 0.02;
    }
  });

  const isGold = data.color === GOLD || data.color === IVORY;
  const metalness = data.color === EBONY ? 0.2 : data.color === IVORY ? 0.15 : 0.9;
  const roughness = data.color === EBONY ? 0.4 : data.color === IVORY ? 0.5 : 0.15;

  return (
    <group ref={ref} position={[fx, 0.035, fz]}>
      <ChessPiece
        type={data.type}
        color={data.color}
        metalness={metalness}
        roughness={roughness}
        scale={data.scale}
        rotation={[0, data.rotationY, 0]}
      />
    </group>
  );
}

function GoldDust({ count = 120 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 1] = Math.random() * 4 + 0.3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(t * 0.2 + i) * 0.0015;
      arr[i * 3] += Math.cos(t * 0.15 + i * 0.5) * 0.0008;
    }
    pos.needsUpdate = true;
    ref.current.rotation.y = t * 0.015;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        color={GOLD}
        size={0.025}
        transparent
        opacity={0.45}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function CinematicCamera({ scrollY }: { scrollY: React.MutableRefObject<number> }) {
  const { camera, pointer } = useThree();
  const targetPos = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useFrame(() => {
    // Slow, subtle parallax — cinematic, not dizzy
    const mx = pointer.x * 0.6;
    const my = pointer.y * 0.3;
    const scroll = scrollY.current;

    // Camera positioned to show right-side pieces, angled slightly
    targetPos.current.set(
      -1.2 + mx * 0.5,
      3.6 + my * 0.3 - scroll * 0.002,
      6.5 - scroll * 0.003
    );
    camera.position.lerp(targetPos.current, 0.03);
    // Look at the right-center of the board where pieces stand
    lookTarget.current.set(0.8 + mx * 0.15, 0.4 - scroll * 0.001, 0);
    camera.lookAt(lookTarget.current);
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
      camera={{ position: [-1.2, 3.6, 6.5], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <CinematicCamera scrollY={scrollY} />
      <ScrollTracker scrollY={scrollY} />

      {/*
        Three-point studio lighting:
        - Key: warm champagne from upper right
        - Rim: cool blue from behind-left to catch metallic edges
        - Fill: soft ambient bounce
      */}
      <ambientLight intensity={0.25} color="#f4df95" />

      {/* Key light — warm champagne, primary shadow caster */}
      <directionalLight
        position={[5, 7, 4]}
        intensity={2.0}
        color="#fff0cc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0002}
      />

      {/* Rim light — cool blue, back-left, catches gold and ebony edges */}
      <directionalLight
        position={[-4, 3, -3]}
        intensity={0.9}
        color="#88aaff"
      />

      {/* Fill/bounce — warm, low, from front to lift shadows */}
      <pointLight
        position={[0, 2, 5]}
        intensity={0.4}
        color="#e9b236"
        distance={12}
      />

      {/* Subtle gold accent from above to enrich piece tops */}
      <spotLight
        position={[1, 6, 1]}
        angle={0.5}
        penumbra={0.7}
        intensity={0.6}
        color="#fff5d0"
      />

      <TournamentBoard />
      {TOURNAMENT_PIECES.map((p, i) => (
        <PlacedPieceComp key={i} data={p} />
      ))}
      <GoldDust count={100} />

      <ContactShadows
        position={[0, 0.02, 0]}
        opacity={0.5}
        scale={7}
        blur={2}
        far={3}
        resolution={1024}
        color="#000000"
      />

      <Environment preset="studio" environmentIntensity={0.5} />
      <fog attach="fog" args={['#080604', 7, 16]} />
    </Canvas>
  );
}
