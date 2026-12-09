import { Suspense, lazy, useRef, useState, useEffect } from 'react';

const ChessHeroScene = lazy(() => import('./ChessHeroScene'));

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function HeroFallback() {
  return (
    <div className="absolute inset-0">
      <img
        src="https://images.pexels.com/photos/35300539/pexels-photo-35300539.jpeg?auto=compress&cs=tinysrgb&h=1200&w=1920"
        alt="Chess board with dramatic lighting"
        width={1920}
        height={1200}
        className="w-full h-full object-cover"
        loading="eager"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#172554] via-[#172554]/85 to-[#172554]/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#172554] via-transparent to-[#172554]/50" />
    </div>
  );
}

export default function Hero3DCanvas() {
  const [hasWebGL, setHasWebGL] = useState(true);
  const scrollY = useRef(0);

  useEffect(() => {
    setHasWebGL(detectWebGL());
  }, []);

  if (!hasWebGL) return <HeroFallback />;

  return (
    <div className="absolute inset-0">
      <Suspense fallback={<HeroFallback />}>
        <ChessHeroScene scrollY={scrollY} />
      </Suspense>
      {/* Gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0806] via-[#0a0806]/70 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0806] via-transparent to-[#0a0806]/40 pointer-events-none" />
    </div>
  );
}
