import React, { useEffect, useRef } from 'react';

interface ConfettiProps {
  active?: boolean;
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  gravity: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'rect' | 'circle' | 'star';
  alpha: number;
  decay: number;
}

const COLORS = [
  '#10b981', '#34d399', '#6ee7b7',  // emeralds
  '#06b6d4', '#67e8f9',             // cyans
  '#a3e635', '#d9f99d',             // limes
  '#fbbf24', '#fde68a',             // ambers
  '#f9a8d4', '#fbcfe8',             // pinks
];

const makeParticle = (cx: number, cy: number): Particle => {
  const angle = Math.random() * Math.PI * 2;
  const speed = 4 + Math.random() * 10;
  return {
    x: cx, y: cy,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 6,
    gravity: 0.25,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 6 + Math.random() * 10,
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 12,
    shape: (['rect', 'circle', 'star'] as const)[Math.floor(Math.random() * 3)],
    alpha: 1,
    decay: 0.012 + Math.random() * 0.01,
  };
};

const drawStar = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
  const spikes = 5, outerR = size, innerR = size / 2.5;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(x, y - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(x + Math.cos(rot) * innerR, y + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(x, y - outerR);
  ctx.closePath();
  ctx.fill();
};

const Confetti: React.FC<ConfettiProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | undefined>(undefined);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Burst from 3 points: center, left quarter, right quarter
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.35;
    particlesRef.current = [
      ...Array.from({ length: 60 }, () => makeParticle(cx, cy)),
      ...Array.from({ length: 40 }, () => makeParticle(cx - window.innerWidth * 0.25, cy + 60)),
      ...Array.from({ length: 40 }, () => makeParticle(cx + window.innerWidth * 0.25, cy + 60)),
    ];

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter(p => p.alpha > 0.01);

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.rotationSpeed;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(ctx, 0, 0, p.size / 2);
        }
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        animRef.current = requestAnimationFrame(loop);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animRef.current = requestAnimationFrame(loop);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 9998 }}
    />
  );
};

export default Confetti;
