import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Procedural chess piece profiles — arrays of [radius, height] points
 * used to build LatheGeometry. Heights are normalized to ~1 unit tall.
 */

type Profile = [number, number][];

const BASE: Profile = [
  [0.0, 0.0],
  [0.38, 0.0],
  [0.38, 0.03],
  [0.34, 0.05],
  [0.30, 0.08],
  [0.28, 0.10],
];

const TOP_CAP: Profile = [
  [0.30, 0.92],
  [0.30, 0.94],
  [0.0, 0.94],
];

const PAWN: Profile = [
  ...BASE,
  [0.22, 0.14],
  [0.22, 0.20],
  [0.26, 0.24],
  [0.30, 0.28],
  [0.28, 0.32],
  [0.22, 0.36],
  [0.20, 0.48],
  [0.24, 0.52],
  [0.28, 0.56],
  [0.28, 0.62],
  [0.22, 0.66],
  [0.24, 0.72],
  [0.28, 0.76],
  [0.28, 0.82],
  [0.24, 0.86],
  [0.22, 0.90],
  ...TOP_CAP,
];

const ROOK: Profile = [
  ...BASE,
  [0.24, 0.14],
  [0.24, 0.30],
  [0.28, 0.34],
  [0.30, 0.40],
  [0.28, 0.70],
  [0.32, 0.76],
  [0.36, 0.82],
  [0.36, 0.88],
  [0.32, 0.92],
  [0.32, 0.96],
  [0.0, 0.96],
];

const KNIGHT_BODY: Profile = [
  ...BASE,
  [0.26, 0.16],
  [0.26, 0.28],
  [0.32, 0.34],
  [0.34, 0.44],
  [0.32, 0.56],
  [0.28, 0.66],
  [0.26, 0.74],
  [0.28, 0.80],
  [0.28, 0.86],
  [0.24, 0.90],
  [0.24, 0.94],
  [0.0, 0.94],
];

const BISHOP: Profile = [
  ...BASE,
  [0.22, 0.14],
  [0.22, 0.24],
  [0.28, 0.30],
  [0.30, 0.36],
  [0.26, 0.44],
  [0.24, 0.56],
  [0.28, 0.62],
  [0.30, 0.68],
  [0.28, 0.76],
  [0.24, 0.82],
  [0.20, 0.86],
  [0.16, 0.90],
  [0.12, 0.94],
  [0.10, 0.98],
  [0.06, 1.02],
  [0.0, 1.04],
];

const QUEEN: Profile = [
  ...BASE,
  [0.24, 0.14],
  [0.24, 0.28],
  [0.30, 0.34],
  [0.32, 0.42],
  [0.30, 0.56],
  [0.28, 0.68],
  [0.32, 0.74],
  [0.34, 0.80],
  [0.36, 0.86],
  [0.34, 0.90],
  [0.30, 0.94],
  [0.30, 0.98],
  [0.0, 0.98],
];

const KING: Profile = [
  ...BASE,
  [0.24, 0.14],
  [0.24, 0.28],
  [0.30, 0.34],
  [0.32, 0.42],
  [0.30, 0.56],
  [0.28, 0.68],
  [0.32, 0.74],
  [0.34, 0.80],
  [0.36, 0.86],
  [0.34, 0.90],
  [0.30, 0.94],
  [0.30, 0.98],
  [0.18, 1.0],
  [0.18, 1.06],
  [0.0, 1.06],
];

function latheGeometry(profile: Profile, segments = 48) {
  const points = profile.map(
    ([r, y]) => new THREE.Vector2(Math.max(r, 0.001), y)
  );
  const geo = new THREE.LatheGeometry(points, segments);
  geo.computeVertexNormals();
  return geo;
}

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

const PROFILES: Record<PieceType, Profile> = {
  pawn: PAWN,
  rook: ROOK,
  knight: KNIGHT_BODY,
  bishop: BISHOP,
  queen: QUEEN,
  king: KING,
};

export function usePieceGeometry(type: PieceType) {
  return useMemo(() => latheGeometry(PROFILES[type]), [type]);
}

/**
 * A single chess piece mesh. `color` controls the material — dark walnut
 * or brushed gold/ivory. The knight gets a small visor box to hint at
 * the horse-head shape without needing a full sculpt.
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
  const geometry = usePieceGeometry(type);

  return (
    <mesh geometry={geometry} position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        envMapIntensity={0.8}
      />
      {type === 'knight' && (
        <mesh position={[0, 0.5, 0.12]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.16, 0.20]} />
          <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
        </mesh>
      )}
      {type === 'king' && (
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.08, 0.18, 0.025]} />
          <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
        </mesh>
      )}
      {type === 'queen' && (
        <mesh position={[0, 1.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.08, 0.025, 8, 24]} />
          <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
        </mesh>
      )}
    </mesh>
  );
}
