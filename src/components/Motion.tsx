import { useRef, type ReactNode } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
} from 'framer-motion';

/**
 * Scroll-triggered reveal with 3D perspective depth — element
 * fades and slides in along the Z-axis as it enters the viewport.
 */
export function Reveal3D({
  children,
  delay = 0,
  className = '',
  y = 40,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  once?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, rotateX: -8, z: -80 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, z: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered container — children with `Reveal3DItem` reveal
 * in sequence as the container enters viewport.
 */
export function RevealStagger({
  children,
  className = '',
  stagger = 0.08,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className = '',
  y = 50,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y, scale: 0.92 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D tilt-on-hover card with spring physics. Tilts toward the
 * cursor with perspective depth and a metallic gold border glow.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 12,
  glowOnHover = true,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowOnHover?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 250, damping: 20 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 250, damping: 20 });
  const glareX = useSpring(useMotionValue(50), { stiffness: 200, damping: 25 });
  const glareY = useSpring(useMotionValue(50), { stiffness: 200, damping: 25 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dx = (px - cx) / cx;
    const dy = (py - cy) / cy;
    rotateY.set(dx * maxTilt);
    rotateX.set(-dy * maxTilt);
    glareX.set((px / rect.width) * 100);
    glareY.set((py / rect.height) * 100);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
    glareX.set(50);
    glareY.set(50);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: 800,
      }}
      className={`relative ${glowOnHover ? 'hover:shadow-glow-gold' : ''} transition-shadow duration-500 ${className}`}
    >
      {children}
      {/* Glare overlay */}
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 hover:opacity-100"
        style={{
          background: useTransform(
            [glareX, glareY],
            ([gx, gy]) =>
              `radial-gradient(circle at ${gx}% ${gy}%, rgba(217,150,31,0.12), transparent 50%)`
          ),
        }}
      />
    </motion.div>
  );
}

/**
 * Scroll-linked parallax wrapper — content drifts slightly
 * as the user scrolls, adding depth to sections.
 */
export function ParallaxSection({
  children,
  className = '',
  offset = 60,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}
