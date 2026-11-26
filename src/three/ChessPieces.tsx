import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Authentic Staunton tournament chess piece profiles.
 * Each profile is an array of [radius, height] points turned on a
 * lathe with 64 radial segments for smooth, slender silhouettes.
 * Proportions follow FIDE tournament set standards:
 * weighted felted base, tapered stem, crisp collar, proper finial.
 */

type Profile = [number, number][];

const SEGMENTS = 64;

// Shared weighted felted base — wide, flared, with a subtle foot ring
const STAUNTON_BASE: Profile = [
  [0.0, 0.0],
  [0.36, 0.0],
  [0.37, 0.015],
  [0.37, 0.035],
  [0.34, 0.05],
  [0.32, 0.065],
  [0.30, 0.08],
  [0.29, 0.10],
  [0.30, 0.115],
  [0.31, 0.13],
  [0.28, 0.14],
];

// Slender tapered stem connector
const STEM_START: Profile = [
  [0.18, 0.16],
  [0.16, 0.22],
];

// Crisp collar ring used on major pieces
const COLLAR: Profile = [
  [0.22, 0.74],
  [0.235, 0.755],
  [0.22, 0.77],
  [0.20, 0.78],
];

// --- PAWN: compact, elegant, ball-on-stem ---
const PAWN: Profile = [
  ...STAUNTON_BASE,
  [0.17, 0.15],
  [0.15, 0.22],
  [0.13, 0.30],
  [0.12, 0.38],
  [0.14, 0.42],
  [0.16, 0.46],
  [0.16, 0.50],
  [0.14, 0.54],
  // Neck
  [0.12, 0.56],
  [0.11, 0.58],
  // Head ball
  [0.16, 0.62],
  [0.18, 0.66],
  [0.19, 0.70],
  [0.18, 0.74],
  [0.15, 0.77],
  [0.10, 0.79],
  [0.04, 0.80],
  [0.0, 0.80],
];

// --- ROOK: crenellated battlement tower ---
const ROOK_BODY: Profile = [
  ...STAUNTON_BASE,
  [0.19, 0.15],
  [0.17, 0.24],
  [0.15, 0.34],
  [0.14, 0.48],
  [0.14, 0.60],
  // Upper collar
  [0.17, 0.64],
  [0.18, 0.66],
  [0.17, 0.68],
  [0.15, 0.69],
  // Tower body
  [0.17, 0.72],
  [0.18, 0.78],
  [0.18, 0.82],
  // Battlement base ring
  [0.20, 0.84],
  [0.20, 0.86],
  [0.18, 0.87],
  [0.0, 0.87],
];

// --- BISHOP: mitered top with slit ---
const BISHOP_BODY: Profile = [
  ...STAUNTON_BASE,
  [0.18, 0.15],
  [0.15, 0.24],
  [0.13, 0.34],
  [0.12, 0.46],
  [0.13, 0.56],
  ...COLLAR,
  [0.16, 0.80],
  [0.14, 0.84],
  // Miter top
  [0.12, 0.88],
  [0.09, 0.92],
  [0.06, 0.96],
  [0.03, 0.99],
  [0.0, 1.01],
];

// --- KNIGHT: lathe base + sculpted horse head as separate geometry ---
const KNIGHT_BASE_PROFILE: Profile = [
  ...STAUNTON_BASE,
  [0.19, 0.15],
  [0.17, 0.24],
  [0.15, 0.34],
  [0.14, 0.46],
  [0.14, 0.56],
  ...COLLAR,
  // Neck rise
  [0.13, 0.80],
  [0.12, 0.84],
  [0.11, 0.86],
  [0.0, 0.86],
];

// --- QUEEN: graceful tapered column with coronet ---
const QUEEN: Profile = [
  ...STAUNTON_BASE,
  [0.19, 0.15],
  [0.16, 0.24],
  [0.14, 0.34],
  [0.13, 0.46],
  [0.12, 0.58],
  ...COLLAR,
  // Coronet base
  [0.16, 0.80],
  [0.18, 0.83],
  [0.18, 0.86],
  [0.16, 0.88],
  [0.14, 0.89],
  // Crown points ring (small bumps)
  [0.15, 0.91],
  [0.14, 0.93],
  [0.15, 0.95],
  [0.13, 0.97],
  // Sphere finial
  [0.08, 0.99],
  [0.06, 1.01],
  [0.03, 1.03],
  [0.0, 1.04],
];

// --- KING: tall slender with flared crown + cross finial ---
const KING: Profile = [
  ...STAUNTON_BASE,
  [0.19, 0.15],
  [0.16, 0.24],
  [0.14, 0.34],
  [0.13, 0.46],
  [0.12, 0.58],
  ...COLLAR,
  // Crown flare
  [0.16, 0.80],
  [0.19, 0.84],
  [0.20, 0.87],
  [0.19, 0.90],
  [0.17, 0.92],
  [0.15, 0.93],
  // Crown ring
  [0.16, 0.95],
  [0.15, 0.97],
  [0.13, 0.98],
  [0.10, 0.99],
  // Cross base
  [0.06, 1.00],
  [0.05, 1.02],
  [0.0, 1.02],
];

function latheGeometry(profile: Profile, segments = SEGMENTS) {
  const points = profile.map(
    ([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)
  );
  const geo = new THREE.LatheGeometry(points, segments);
  geo.computeVertexNormals();
  return geo;
}

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

const LATHE_PROFILES: Record<string, Profile> = {
  pawn: PAWN,
  rook: ROOK_BODY,
  knight: KNIGHT_BASE_PROFILE,
  bishop: BISHOP_BODY,
  queen: QUEEN,
  king: KING,
};

function useLathe(profile: Profile) {
  return useMemo(() => latheGeometry(profile), [profile]);
}

/**
 * Build the crenellated battlement top for the rook — four notch cutouts
 * modeled as a ring with gaps, using box geometries.
 */
function RookCrenellations({ color, metalness, roughness }: { color: string; metalness: number; roughness: number }) {
  const merlons = useMemo(() => {
    const arr: { angle: number }[] = [];
    const count = 8;
    for (let i = 0; i < count; i++) {
      arr.push({ angle: (i / count) * Math.PI * 2 });
    }
    return arr;
  }, []);

  return (
    <group position={[0, 0.87, 0]}>
      {merlons.map((m, i) => (
        <mesh
          key={i}
          position={[Math.cos(m.angle) * 0.14, 0.04, Math.sin(m.angle) * 0.14]}
          rotation={[0, -m.angle, 0]}
          castShadow
        >
          <boxGeometry args={[0.07, 0.10, 0.05]} />
          <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
        </mesh>
      ))}
      {/* Inner ring floor */}
      <mesh position={[0, 0.0, 0]} receiveShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.02, 32]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness + 0.1} />
      </mesh>
    </group>
  );
}

/**
 * Sculpted knight horse head — built from primitives angled to form
 * the classic Staunton knight silhouette: chiseled muzzle, mane ridge,
 * and ears, sitting on the lathe-turned neck base.
 */
function KnightHead({ color, metalness, roughness }: { color: string; metalness: number; roughness: number }) {
  return (
    <group position={[0, 0.86, 0]}>
      {/* Neck block — angled forward */}
      <mesh position={[0, 0.10, 0.02]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.22, 0.22, 0.24]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Head muzzle — narrower, tilted forward and down */}
      <mesh position={[0, 0.26, 0.08]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[0.16, 0.22, 0.14]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Nose tip */}
      <mesh position={[0, 0.32, 0.14]} rotation={[0.55, 0, 0]} castShadow>
        <boxGeometry args={[0.12, 0.08, 0.10]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Mane ridge — swept back from head top */}
      <mesh position={[0, 0.22, -0.06]} rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.14, 0.18, 0.08]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Mane crest — top back */}
      <mesh position={[0, 0.30, -0.04]} rotation={[-0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.10, 0.10, 0.06]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Ears — two small prongs */}
      <mesh position={[0.05, 0.38, -0.02]} rotation={[-0.15, 0, 0.1]} castShadow>
        <boxGeometry args={[0.03, 0.08, 0.03]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[-0.05, 0.38, -0.02]} rotation={[-0.15, 0, -0.1]} castShadow>
        <boxGeometry args={[0.03, 0.08, 0.03]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      {/* Eyes — subtle indent spheres */}
      <mesh position={[0.07, 0.30, 0.06]} castShadow>
        <sphereGeometry args={[0.018, 12, 12]} />
        <meshStandardMaterial color="#000000" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[-0.07, 0.30, 0.06]} castShadow>
        <sphereGeometry args={[0.018, 12, 12]} />
        <meshStandardMaterial color="#000000" metalness={0.2} roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * King cross finial — vertical post with horizontal crossbar.
 */
function KingCross({ color, metalness, roughness }: { color: string; metalness: number; roughness: number }) {
  return (
    <group position={[0, 1.02, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.14, 12]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.10, 12]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
      <mesh position={[0, 0.13, 0]} castShadow>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
      </mesh>
    </group>
  );
}

/**
 * Queen coronet — ring of small spheres around the crown top.
 */
function QueenCoronet({ color, metalness, roughness }: { color: string; metalness: number; roughness: number }) {
  const points = useMemo(() => {
    const arr: [number, number, number][] = [];
    const count = 10;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      arr.push([Math.cos(a) * 0.15, 0.93, Math.sin(a) * 0.15]);
    }
    return arr;
  }, []);

  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Bishop miter slit — a thin vertical notch cut into the top.
 * Represented as a small dark wedge.
 */
function BishopSlit() {
  return (
    <mesh position={[0, 0.94, 0.05]} rotation={[0.3, 0, 0]}>
      <boxGeometry args={[0.02, 0.08, 0.06]} />
      <meshStandardMaterial color="#000000" metalness={0.1} roughness={0.9} />
    </mesh>
  );
}

/**
 * A single Staunton chess piece — lathe-turned body with
 * piece-specific finial additions (cross, coronet, crenellations, etc.).
 */
export function ChessPiece({
  type,
  color,
  metalness = 0.6,
  roughness = 0.25,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  type: PieceType;
  color: string;
  metalness?: number;
  roughness?: number;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  const profile = LATHE_PROFILES[type];
  const geometry = useLathe(profile);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Lathe-turned body */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          metalness={metalness}
          roughness={roughness}
          envMapIntensity={0.9}
        />
      </mesh>

      {/* Piece-specific finials */}
      {type === 'king' && <KingCross color={color} metalness={metalness} roughness={roughness} />}
      {type === 'queen' && <QueenCoronet color={color} metalness={metalness} roughness={roughness} />}
      {type === 'rook' && <RookCrenellations color={color} metalness={metalness} roughness={roughness} />}
      {type === 'bishop' && <BishopSlit />}
      {type === 'knight' && <KnightHead color={color} metalness={metalness} roughness={roughness} />}
    </group>
  );
}
