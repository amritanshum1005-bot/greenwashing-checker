import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// ── Custom cursor setup ──────────────────────────────────────────
const dot = document.createElement('div');
dot.id = 'cursor-dot';
document.body.appendChild(dot);

const ring = document.createElement('div');
ring.id = 'cursor-ring';
document.body.appendChild(ring);

let ringX = 0, ringY = 0;
let dotX = 0, dotY = 0;

const moveCursor = (e: MouseEvent) => {
  dotX = e.clientX;
  dotY = e.clientY;
  dot.style.left = `${dotX}px`;
  dot.style.top = `${dotY}px`;
};

// Smooth ring with lerp
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const animateRing = () => {
  ringX = lerp(ringX, dotX, 0.12);
  ringY = lerp(ringY, dotY, 0.12);
  ring.style.left = `${ringX}px`;
  ring.style.top = `${ringY}px`;
  requestAnimationFrame(animateRing);
};
animateRing();

window.addEventListener('mousemove', moveCursor);

// Hover state
document.addEventListener('mouseover', (e) => {
  const target = e.target as HTMLElement;
  if (target.matches('a, button, [role="button"], textarea, input, label, select')) {
    document.body.classList.add('cursor-hover');
  } else {
    document.body.classList.remove('cursor-hover');
  }
});

// Click state
document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));

// ── React render ─────────────────────────────────────────────────
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
