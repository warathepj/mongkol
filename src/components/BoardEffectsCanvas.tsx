import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { BOARD_SIZE } from '../lib/matchEngine';

export interface ParticleFXHandle {
  burstPetal: (row: number, col: number, colorHex: string, count?: number) => void;
  beamRow: (row: number, colorHex?: string) => void;
  beamCol: (col: number, colorHex?: string) => void;
  auraRing: (row: number, col: number) => void;
  celebrateBoard: () => void;
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'petal' | 'spark' | 'kanok';
}

interface BeamEffect {
  orientation: 'h' | 'v';
  index: number;
  life: number;
  maxLife: number;
  color: string;
}

interface RingEffect {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
}

export const BoardEffectsCanvas = React.forwardRef<ParticleFXHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PetalParticle[]>([]);
  const beamsRef = useRef<BeamEffect[]>([]);
  const ringsRef = useRef<RingEffect[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Draw beams
      beamsRef.current = beamsRef.current.filter((b) => {
        b.life += dt;
        const p = b.life / b.maxLife;
        if (p >= 1) return false;
        const alpha = (1 - p) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (b.orientation === 'h') {
          const cy = ((b.index + 0.5) / BOARD_SIZE) * h;
          const beamH = (h / BOARD_SIZE) * (0.72 * (1 - p * 0.4));
          const grad = ctx.createLinearGradient(0, cy - beamH / 2, 0, cy + beamH / 2);
          grad.addColorStop(0, 'rgba(255,235,165,0)');
          grad.addColorStop(0.5, b.color);
          grad.addColorStop(1, 'rgba(255,235,165,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, cy - beamH / 2, w, beamH);
        } else {
          const cx = ((b.index + 0.5) / BOARD_SIZE) * w;
          const beamW = (w / BOARD_SIZE) * (0.72 * (1 - p * 0.4));
          const grad = ctx.createLinearGradient(cx - beamW / 2, 0, cx + beamW / 2, 0);
          grad.addColorStop(0, 'rgba(255,235,165,0)');
          grad.addColorStop(0.5, b.color);
          grad.addColorStop(1, 'rgba(255,235,165,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(cx - beamW / 2, 0, beamW, h);
        }
        ctx.restore();
        return true;
      });

      // Draw aura rings
      ringsRef.current = ringsRef.current.filter((ring) => {
        ring.life += dt;
        const p = ring.life / ring.maxLife;
        if (p >= 1) return false;
        const r = ring.maxRadius * (0.25 + 0.75 * p);
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.9;
        ctx.strokeStyle = '#E8BE4D';
        ctx.lineWidth = Math.max(1.5, 6 * (1 - p));
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = (1 - p) * 0.45;
        ctx.strokeStyle = '#FFF7DC';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r * 0.72, p * 2, p * 2 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return true;
      });

      // Draw lotus petals, sparks, and golden Kanok arcs
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.life += dt;
        const p = pt.life / pt.maxLife;
        if (p >= 1) return false;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += (pt.kind === 'petal' ? 110 : 40) * dt;
        pt.rot += pt.vrot * dt;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = Math.max(0, 1 - p * p);

        if (pt.kind === 'petal') {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -pt.size);
          ctx.quadraticCurveTo(pt.size * 0.85, 0, 0, pt.size);
          ctx.quadraticCurveTo(-pt.size * 0.85, 0, 0, -pt.size);
          ctx.fill();
        } else if (pt.kind === 'kanok') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.9, 0, Math.PI * 1.15);
          ctx.stroke();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        return true;
      });

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    burstPetal(row, col, colorHex, count = 7) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = ((col + 0.5) / BOARD_SIZE) * w;
      const cy = ((row + 0.5) / BOARD_SIZE) * h;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 45 + Math.random() * 95;
        const kindRoll = Math.random();
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 5,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          color: kindRoll < 0.45 ? '#F5D57A' : colorHex,
          kind: kindRoll < 0.55 ? 'petal' : kindRoll < 0.8 ? 'spark' : 'kanok',
        });
      }
    },
    beamRow(row, colorHex = 'rgba(248, 214, 109, 0.92)') {
      beamsRef.current.push({ orientation: 'h', index: row, life: 0, maxLife: 0.42, color: colorHex });
    },
    beamCol(col, colorHex = 'rgba(248, 214, 109, 0.92)') {
      beamsRef.current.push({ orientation: 'v', index: col, life: 0, maxLife: 0.42, color: colorHex });
    },
    auraRing(row, col) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ringsRef.current.push({
        x: ((col + 0.5) / BOARD_SIZE) * w,
        y: ((row + 0.5) / BOARD_SIZE) * h,
        life: 0,
        maxLife: 0.52,
        maxRadius: (w / BOARD_SIZE) * 2.1,
      });
    },
    celebrateBoard() {
      const colors = ['#F2AFC3', '#FFFFFF', '#F8D66D', '#E6B83A'];
      for (let i = 0; i < 6; i++) {
        const r = Math.floor(Math.random() * BOARD_SIZE);
        const c = Math.floor(Math.random() * BOARD_SIZE);
        this.burstPetal(r, c, colors[i % colors.length], 10);
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-30 rounded-xl"
      aria-hidden="true"
    />
  );
});

BoardEffectsCanvas.displayName = 'BoardEffectsCanvas';
