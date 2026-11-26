import { Canvas } from '@react-three/fiber';
import { ChessPiece, type PieceType } from './ChessPieces';

const GOLD = '#d9961f';
const IVORY = '#e8dcc4';
const DARK = '#1a1410';

/**
 * Compact 3D chess piece rendered in a small canvas, used as
 * an interactive icon for pricing tier cards. Slowly rotates.
 */
function RotatingPiece({ type, color }: { type: PieceType; color: string }) {
  return (
    <group rotation={[0.2, 0, 0.1]}>
      <ChessPiece
        type={type}
        color={color}
        metalness={color === GOLD ? 0.9 : 0.4}
        roughness={color === GOLD ? 0.15 : 0.5}
        scale={0.8}
      />
    </group>
  );
}

export default function ChessPieceIcon({
  type,
  variant = 'gold',
  size = 64,
}: {
  type: PieceType;
  variant?: 'gold' | 'ivory' | 'dark';
  size?: number;
}) {
  const color = variant === 'gold' ? GOLD : variant === 'ivory' ? IVORY : DARK;

  return (
    <div style={{ width: size, height: size }} className="pointer-events-none">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.8, 3], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 3, 2]} intensity={1.5} color="#fff5d0" />
        <directionalLight position={[-2, 1, -1]} intensity={0.4} color="#d9961f" />
        <pointLight position={[0, 2, 1]} intensity={0.5} color="#e9b236" />
        <RotatingPiece type={type} color={color} />
      </Canvas>
    </div>
  );
}
