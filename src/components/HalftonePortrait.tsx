'use client';

import { useEffect, useRef } from 'react';

const GRID = 144; // dots per side
const FRAME_MS = 33;
const LENS_RADIUS = 0.15; // share of the canvas width
const LENS_COLOR = '#1a3dff';

type Dot = [column: number, row: number, lightness: number];

function sampleDots(photo: HTMLImageElement): Dot[] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = GRID;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(photo, 0, 0, GRID, GRID);
  const { data } = ctx.getImageData(0, 0, GRID, GRID);

  const dots: Dot[] = [];
  for (let i = 0; i < GRID * GRID; i++) {
    const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
    if (a < 128) continue;
    const luma = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    // Stretch the contrast so the face reads in pure black and white
    const lightness = Math.min(1, Math.max(0, (luma - 0.1) / 0.68));
    dots.push([i % GRID, Math.floor(i / GRID), lightness]);
  }
  return dots;
}

/** Paints one pixel, so any CSS color format (rgb, lab, oklch...) works. */
function isLightColor(color: string): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return r * 0.3 + g * 0.59 + b * 0.11 > 128;
}

/**
 * Draws a transparent, square cutout as a halftone in the current text color.
 * A slow wave runs through the dots and the pointer uncovers the real photo.
 */
export default function HalftonePortrait({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const photo = new Image();
    let dots: Dot[] = [];
    let frame = 0;
    let lastDraw = 0;
    let lastState = '';
    let inkColor = '';
    let lightInk = false;
    let pointer = { x: 0, y: 0, inside: false };
    let lens = 0;

    const draw = (time: number) => {
      const still = reducedMotion.matches;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.round(canvas.clientWidth * ratio);
      if (!size) return;

      const target = pointer.inside ? LENS_RADIUS : 0;
      lens += (target - lens) * (still ? 1 : 0.2);

      const color = getComputedStyle(canvas).color;
      const state = [color, size, lens, pointer.x, pointer.y].join();
      if (still && state === lastState) return;
      lastState = state;

      if (canvas.width !== size) canvas.width = canvas.height = size;
      if (color !== inkColor) {
        inkColor = color;
        lightInk = isLightColor(color);
      }
      const cell = size / GRID;

      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const [col, row, lightness] of dots) {
        const wave = still
          ? 0
          : Math.sin(col * 0.09 + row * 0.13 - time / 900) * 0.07;
        const ink = lightInk ? lightness : Math.pow(1 - lightness, 1.7);
        const radius =
          cell * 0.72 * Math.sqrt(Math.min(1, Math.max(0, ink + wave)));
        if (radius < cell * 0.14) continue;
        const x = (col + 0.5) * cell;
        const y = (row + 0.5) * cell;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fill();

      if (lens > 0.004) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(
          pointer.x * size,
          pointer.y * size,
          lens * size,
          0,
          Math.PI * 2
        );
        ctx.clip();
        ctx.fillStyle = LENS_COLOR;
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(photo, 0, 0, size, size);
        ctx.restore();
      }
    };

    const loop = (time: number) => {
      if (time - lastDraw > FRAME_MS) {
        lastDraw = time;
        draw(time);
      }
      frame = requestAnimationFrame(loop);
    };

    // Only animate while the portrait is on screen
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });

    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = {
        x: (e.clientX - box.left) / box.width,
        y: (e.clientY - box.top) / box.height,
        inside: true,
      };
    };
    const onLeave = () => {
      pointer = { ...pointer, inside: false };
    };

    photo.onload = () => {
      dots = sampleDots(photo);
      observer.observe(canvas);
    };
    photo.src = src;
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointercancel', onLeave);

    return () => {
      photo.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onLeave);
    };
  }, [src]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={alt}
      className={`block aspect-square touch-pan-y ${className ?? ''}`}
    />
  );
}
