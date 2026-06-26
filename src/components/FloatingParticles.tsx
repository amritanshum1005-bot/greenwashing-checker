import React, { useEffect, useRef } from 'react';

interface FloatingParticlesProps {
  restrictedAreas: DOMRect[];
  theme: 'light' | 'dark';
}

const FloatingParticles = ({ restrictedAreas, theme }: FloatingParticlesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const restrictedAreasRef = useRef<DOMRect[]>(restrictedAreas);

  useEffect(() => {
    restrictedAreasRef.current = restrictedAreas;
  }, [restrictedAreas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;

    // Mouse state
    const mouse = { x: -9999, y: -9999, isDown: false };

    // Ripple pool
    const ripples: { x: number; y: number; r: number; alpha: number; speed: number }[] = [];

    const isDark = theme === 'dark';
    const colors = isDark
      ? ['#34d399', '#6ee7b7', '#22d3ee', '#a3e635', '#86efac', '#67e8f9']
      : ['#16a34a', '#10b981', '#0891b2', '#65a30d', '#059669', '#0369a1'];

    const lineColor = isDark ? '#34d399' : '#16a34a';

    /* ── helpers ─────────────────────────────────────────────── */
    const isRestricted = (x: number, y: number) =>
      restrictedAreasRef.current.some(
        (a) => x >= a.left - 20 && x <= a.right + 20 && y >= a.top - 20 && y <= a.bottom + 20
      );

    /* ── Particle ────────────────────────────────────────────── */
    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      ax: number = 0;
      ay: number = 0;
      size: number;
      baseSize: number;
      color: string;
      alpha: number;
      layer: number;
      angle: number;
      angleSpeed: number;
      shape: 'circle' | 'leaf' | 'spore' | 'hex';
      // trail
      trail: { x: number; y: number }[] = [];
      trailLength: number;
      pulsePhase: number;

      constructor() {
        this.layer = Math.floor(Math.random() * 3);
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        const speed = 0.3 + this.layer * 0.4;
        this.vx = (Math.random() - 0.5) * speed;
        this.vy = -(Math.random() * 0.4 + 0.15 + this.layer * 0.25);
        this.baseSize = Math.random() * (4 + this.layer * 4) + 1.5;
        this.size = this.baseSize;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = 0.15 + this.layer * 0.12 + Math.random() * 0.15;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = (Math.random() - 0.5) * 0.03;
        this.shape = (['circle', 'leaf', 'spore', 'hex'] as const)[Math.floor(Math.random() * 4)];
        this.trailLength = this.layer === 2 ? 8 : this.layer === 1 ? 5 : 3;
        this.pulsePhase = Math.random() * Math.PI * 2;
      }

      applyMouseForce() {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repulseRadius = 140;
        const attractRadius = 300;

        if (dist < repulseRadius && dist > 0) {
          // Repulsion — push away
          const force = (1 - dist / repulseRadius) * 2.2;
          this.ax += (dx / dist) * force;
          this.ay += (dy / dist) * force;
        } else if (dist < attractRadius && dist > repulseRadius) {
          // Gentle attraction ring — pulled slightly toward cursor
          const force = ((dist - repulseRadius) / (attractRadius - repulseRadius)) * 0.12;
          this.ax -= (dx / dist) * force;
          this.ay -= (dy / dist) * force;
        }

        // Expand size near cursor
        if (dist < 120) {
          const pulse = 1 + (1 - dist / 120) * 1.4;
          this.size = this.baseSize * pulse;
        } else {
          this.size += (this.baseSize - this.size) * 0.08;
        }
      }

      update(t: number) {
        this.ax = 0;
        this.ay = 0;
        this.applyMouseForce();

        // Damping
        this.vx = (this.vx + this.ax) * 0.97;
        this.vy = (this.vy + this.ay) * 0.97;

        // Ensure min upward drift
        if (this.vy > -0.05) this.vy -= 0.02;

        // Store trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) this.trail.shift();

        const nextX = this.x + this.vx;
        const nextY = this.y + this.vy;

        if (
          isRestricted(nextX, nextY) ||
          nextY < -this.size * 4 ||
          nextX < -this.size * 4 ||
          nextX > width + this.size * 4
        ) {
          // Reset from bottom with new params
          this.x = Math.random() * width;
          this.y = height + this.size * 4;
          this.vx = (Math.random() - 0.5) * (0.3 + this.layer * 0.4);
          this.vy = -(Math.random() * 0.4 + 0.15 + this.layer * 0.25);
          this.trail = [];
        } else {
          this.x = nextX;
          this.y = nextY;
        }

        this.angle += this.angleSpeed;
        this.pulsePhase += 0.02;
      }

      draw(t: number) {
        ctx!.save();

        // Draw trail
        if (this.trail.length > 1) {
          for (let i = 0; i < this.trail.length - 1; i++) {
            const frac = i / this.trail.length;
            ctx!.globalAlpha = this.alpha * frac * 0.5;
            ctx!.strokeStyle = this.color;
            ctx!.lineWidth = this.size * frac * 0.6;
            ctx!.lineCap = 'round';
            ctx!.beginPath();
            ctx!.moveTo(this.trail[i].x, this.trail[i].y);
            ctx!.lineTo(this.trail[i + 1].x, this.trail[i + 1].y);
            ctx!.stroke();
          }
        }

        // Pulsing glow for larger particles
        if (this.size > 6) {
          const glowPulse = 0.5 + 0.5 * Math.sin(this.pulsePhase);
          const grad = ctx!.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3);
          grad.addColorStop(0, this.color + 'aa');
          grad.addColorStop(1, this.color + '00');
          ctx!.globalAlpha = this.alpha * glowPulse * 0.5;
          ctx!.fillStyle = grad;
          ctx!.beginPath();
          ctx!.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
          ctx!.fill();
        }

        ctx!.globalAlpha = this.alpha;
        ctx!.fillStyle = this.color;
        ctx!.translate(this.x, this.y);
        ctx!.rotate(this.angle);

        if (this.shape === 'circle') {
          ctx!.beginPath();
          ctx!.arc(0, 0, this.size, 0, Math.PI * 2);
          ctx!.fill();
        } else if (this.shape === 'leaf') {
          const s = this.size;
          ctx!.beginPath();
          ctx!.moveTo(0, -s * 2);
          ctx!.bezierCurveTo(s * 1.5, -s, s * 1.5, s, 0, s * 2);
          ctx!.bezierCurveTo(-s * 1.5, s, -s * 1.5, -s, 0, -s * 2);
          ctx!.fill();
          // Midrib
          ctx!.globalAlpha = this.alpha * 0.4;
          ctx!.strokeStyle = isDark ? '#fff' : '#fff';
          ctx!.lineWidth = 0.5;
          ctx!.beginPath();
          ctx!.moveTo(0, -s * 2);
          ctx!.lineTo(0, s * 2);
          ctx!.stroke();
        } else if (this.shape === 'spore') {
          // Dandelion-style spore: circle + spokes
          const s = this.size;
          ctx!.beginPath();
          ctx!.arc(0, 0, s, 0, Math.PI * 2);
          ctx!.fill();
          ctx!.globalAlpha = this.alpha * 0.5;
          ctx!.strokeStyle = this.color;
          ctx!.lineWidth = 0.7;
          const spokes = 6;
          for (let k = 0; k < spokes; k++) {
            const a = (k / spokes) * Math.PI * 2;
            ctx!.beginPath();
            ctx!.moveTo(0, 0);
            ctx!.lineTo(Math.cos(a) * s * 2.2, Math.sin(a) * s * 2.2);
            ctx!.stroke();
          }
        } else if (this.shape === 'hex') {
          const s = this.size;
          ctx!.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 - Math.PI / 6;
            const px = Math.cos(a) * s;
            const py = Math.sin(a) * s;
            k === 0 ? ctx!.moveTo(px, py) : ctx!.lineTo(px, py);
          }
          ctx!.closePath();
          ctx!.fill();
        }

        ctx!.restore();
      }
    }

    /* ── connection lines with mouse proximity boost ─────────── */
    const drawConnections = (particles: Particle[]) => {
      const maxDist = 110;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            // Boost connection near mouse
            const mx1 = Math.hypot(particles[i].x - mouse.x, particles[i].y - mouse.y);
            const mx2 = Math.hypot(particles[j].x - mouse.x, particles[j].y - mouse.y);
            const near = Math.min(mx1, mx2) < 180;
            ctx!.globalAlpha = (1 - dist / maxDist) * (near ? 0.45 : 0.18);
            ctx!.strokeStyle = lineColor;
            ctx!.lineWidth = near ? 0.9 : 0.5;
            ctx!.beginPath();
            ctx!.moveTo(particles[i].x, particles[i].y);
            ctx!.lineTo(particles[j].x, particles[j].y);
            ctx!.stroke();
          }
        }
      }
    };

    /* ── Cursor halo ─────────────────────────────────────────── */
    const drawCursorHalo = (t: number) => {
      if (mouse.x < 0 || mouse.x > width) return;
      const pulse = 1 + 0.15 * Math.sin(t * 0.003);
      const r = 55 * pulse;
      const grad = ctx!.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, r);
      grad.addColorStop(0, isDark ? 'rgba(52,211,153,0.18)' : 'rgba(22,163,74,0.14)');
      grad.addColorStop(0.5, isDark ? 'rgba(52,211,153,0.06)' : 'rgba(22,163,74,0.05)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx!.globalAlpha = 1;
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.arc(mouse.x, mouse.y, r, 0, Math.PI * 2);
      ctx!.fill();

      // Orbiting ring
      ctx!.globalAlpha = 0.35;
      ctx!.strokeStyle = isDark ? '#34d399' : '#16a34a';
      ctx!.lineWidth = 1;
      ctx!.setLineDash([4, 6]);
      ctx!.beginPath();
      ctx!.arc(mouse.x, mouse.y, 38 + 6 * Math.sin(t * 0.004), 0, Math.PI * 2);
      ctx!.stroke();
      ctx!.setLineDash([]);
    };

    /* ── Ripples ─────────────────────────────────────────────── */
    const updateRipples = () => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.r += rip.speed;
        rip.alpha -= 0.018;
        if (rip.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx!.globalAlpha = rip.alpha;
        ctx!.strokeStyle = isDark ? '#34d399' : '#16a34a';
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx!.stroke();
      }
    };

    /* ── init particles ──────────────────────────────────────── */
    const NUM = 70;
    const particles: Particle[] = Array.from({ length: NUM }, () => new Particle());

    /* ── event listeners ─────────────────────────────────────── */
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onMouseDown = (e: MouseEvent) => {
      mouse.isDown = true;
      // Spawn multi-ring ripples
      for (let k = 0; k < 3; k++) {
        ripples.push({ x: e.clientX, y: e.clientY, r: k * 18, alpha: 0.7 - k * 0.2, speed: 3 + k });
      }
    };
    const onMouseUp = () => {
      mouse.isDown = false;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    /* ── animation loop ──────────────────────────────────────── */
    let t = 0;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      t++;

      // Background subtle grid shimmer
      if (!isDark) {
        ctx.globalAlpha = 0.025;
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 0.5;
        const gridSize = 60;
        for (let gx = 0; gx < width; gx += gridSize) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke();
        }
        for (let gy = 0; gy < height; gy += gridSize) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
        }
      }

      particles.forEach((p) => {
        p.update(t);
        p.draw(t);
      });

      drawConnections(particles);
      drawCursorHalo(t);
      updateRipples();

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 w-full h-full -z-10 ${
        theme === 'dark' ? 'bg-slate-950' : 'bg-[#f0fdf4]'
      }`}
    />
  );
};

export default FloatingParticles;
