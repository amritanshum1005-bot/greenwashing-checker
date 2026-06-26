import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';

interface RiskGaugeProps {
  score: 'Low' | 'Medium' | 'High';
}

const SCORES = { Low: 18, Medium: 55, High: 92 } as const;
const COLORS = {
  Low: { stroke: '#10b981', glow: '#10b981', label: 'Low Risk', bg: 'from-emerald-500/20 to-emerald-500/5', text: 'text-emerald-500' },
  Medium: { stroke: '#f59e0b', glow: '#f59e0b', label: 'Medium Risk', bg: 'from-amber-500/20 to-amber-500/5', text: 'text-amber-500' },
  High: { stroke: '#ef4444', glow: '#ef4444', label: 'High Risk', bg: 'from-red-500/20 to-red-500/5', text: 'text-red-500' },
};

/** Converts 0-100 value to SVG arc path data on a 220° arc */
const valueToPath = (value: number, r = 70) => {
  // Arc spans from -220/2 to +220/2 degrees, centred at bottom
  const startAngle = -200; // degrees from positive X axis
  const endAngle = 20;
  const totalDeg = endAngle - startAngle; // 220°
  const angleDeg = startAngle + (value / 100) * totalDeg;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const cx = 100, cy = 100;
  const x = cx + r * Math.cos(toRad(angleDeg));
  const y = cy + r * Math.sin(toRad(angleDeg));
  return { x, y, angleDeg };
};

const arcD = (r = 70) => {
  const cx = 100, cy = 100;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const sx = cx + r * Math.cos(toRad(-200));
  const sy = cy + r * Math.sin(toRad(-200));
  const ex = cx + r * Math.cos(toRad(20));
  const ey = cy + r * Math.sin(toRad(20));
  return `M ${sx} ${sy} A ${r} ${r} 0 1 1 ${ex} ${ey}`;
};

const CIRCUMFERENCE = 2 * Math.PI * 70 * (220 / 360); // arc length for 220°

const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  const targetVal = SCORES[score];
  const c = COLORS[score];
  const motionVal = useMotionValue(0);
  const displayVal = useMotionValue(0);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(motionVal, targetVal, {
      duration: 1.8,
      ease: [0.34, 1.56, 0.64, 1], // spring-ish
    });
    // Animate counter number separately
    const countControls = animate(displayVal, targetVal, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (countRef.current) countRef.current.textContent = Math.round(v).toString();
      },
    });
    return () => { controls.stop(); countControls.stop(); };
  }, [score]);

  // strokeDashoffset goes from CIRCUMFERENCE (empty) → fraction of CIRCUMFERENCE
  const strokeDashoffset = useTransform(motionVal, [0, 100], [CIRCUMFERENCE, CIRCUMFERENCE * (1 - 220 / 360)]);

  const trackD = arcD(70);

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative w-52 h-44">
        <svg viewBox="0 0 200 170" className="w-full h-full overflow-visible">
          <defs>
            <filter id={`glow-${score}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id={`arcGrad-${score}`} gradientUnits="userSpaceOnUse" x1="30" y1="170" x2="170" y2="30">
              <stop offset="0%" stopColor={c.stroke} stopOpacity="0.4" />
              <stop offset="100%" stopColor={c.stroke} stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Track */}
          <path
            d={trackD}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="10"
            strokeLinecap="round"
            className="text-slate-400"
          />

          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((v) => {
            const { x, y, angleDeg } = valueToPath(v, 82);
            const toRad = (d: number) => (d * Math.PI) / 180;
            const ix = 100 + 62 * Math.cos(toRad(angleDeg));
            const iy = 100 + 62 * Math.sin(toRad(angleDeg));
            return (
              <line key={v} x1={ix} y1={iy} x2={x} y2={y}
                stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5"
                className="text-slate-400" />
            );
          })}

          {/* Active arc */}
          <motion.path
            d={trackD}
            fill="none"
            stroke={`url(#arcGrad-${score})`}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            style={{ strokeDashoffset }}
            filter={`url(#glow-${score})`}
          />

          {/* Needle */}
          <motion.g
            style={{
              rotate: useTransform(motionVal, [0, 100], [-200 - 90, 20 - 90]),
              transformOrigin: '100px 100px',
            }}
          >
            {/* Needle line */}
            <line x1="100" y1="100" x2="100" y2="38"
              stroke={c.stroke} strokeWidth="2.5" strokeLinecap="round" />
            {/* Needle base dot */}
            <circle cx="100" cy="100" r="5" fill={c.stroke} />
            <circle cx="100" cy="100" r="3" fill="white" fillOpacity="0.8" />
          </motion.g>

          {/* Center score text */}
          <text x="100" y="125" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.5"
            className="text-slate-500 font-sans uppercase tracking-widest">score</text>
          <foreignObject x="55" y="100" width="90" height="32">
            <div className="flex items-baseline justify-center gap-0.5">
              <span ref={countRef} style={{ color: c.stroke, fontSize: '28px', fontWeight: 700, lineHeight: 1, fontFamily: 'inherit' }}>0</span>
              <span style={{ color: c.stroke, fontSize: '14px', fontWeight: 600, opacity: 0.7 }}>/100</span>
            </div>
          </foreignObject>

          {/* Labels */}
          <text x="22" y="155" textAnchor="middle" fontSize="8" fill="#10b981" fillOpacity="0.7">Low</text>
          <text x="100" y="165" textAnchor="middle" fontSize="8" fill="#f59e0b" fillOpacity="0.7">Med</text>
          <text x="178" y="155" textAnchor="middle" fontSize="8" fill="#ef4444" fillOpacity="0.7">High</text>
        </svg>
      </div>

      {/* Score badge */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
        className={`px-4 py-1.5 rounded-full text-sm font-bold ${c.text} bg-gradient-to-r ${c.bg} border border-current/20`}
      >
        {c.label}
      </motion.div>
    </div>
  );
};

export default RiskGauge;
