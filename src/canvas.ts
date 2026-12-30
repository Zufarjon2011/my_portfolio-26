import { layoutGlyphLines } from './bitmap';
import { TOKENS, TRAIL_COLORS } from './data';

interface Ripple {
  x: number;
  y: number;
  t: number;
  color: string;
}

export function mountHeroWordmark(
  canvas: HTMLCanvasElement,
  wordmark: string,
  isMotionOn: () => boolean
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const layout = layoutGlyphLines([wordmark], 1);
  const ripples: Ripple[] = [];
  let pointer = { x: -999, y: -999 };
  let colorIdx = 0;
  let rafId: number | null = null;
  let alive = true;

  const draw = (now: number) => {
    if (!alive) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(100, rect.width || 900);
    const h = Math.max(60, rect.height || 200);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cellW = w / layout.cols;
    const cellH = h / layout.rows;
    const cell = Math.min(cellW, cellH);
    const offsetX = (w - layout.cols * cell) / 2;
    const offsetY = (h - layout.rows * cell) / 2;

    // Remove expired ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      if (now - ripples[i].t > 950) ripples.splice(i, 1);
    }

    const motion = isMotionOn();

    for (let i = 0; i < layout.cells.length; i++) {
      const c = layout.cells[i];
      let cx = offsetX + c.x * cell;
      let cy = offsetY + c.y * cell;
      let fill: string = TOKENS.ink;

      if (motion) {
        const dxp = cx + cell * 0.5 - pointer.x;
        const dyp = cy + cell * 0.5 - pointer.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < cell * 4.5) {
          const factor = 1 - distP / (cell * 4.5);
          cy -= factor * cell * 0.38;
          fill = TRAIL_COLORS[(c.x + c.y) % TRAIL_COLORS.length];
        }

        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const age = (now - rp.t) / 950;
          const dist = Math.hypot(cx - rp.x, cy - rp.y);
          const waveR = age * Math.max(w, h) * 0.9;
          if (Math.abs(dist - waveR) < cell * 2.8) {
            fill = rp.color;
            cy -= (1 - age) * cell * 0.25;
          }
        }
      }

      ctx.fillStyle = fill;
      ctx.fillRect(Math.floor(cx), Math.floor(cy), Math.ceil(cell), Math.ceil(cell));
    }

    if (motion && (ripples.length > 0 || pointer.x > -100)) {
      rafId = window.requestAnimationFrame(draw);
    } else {
      rafId = null;
    }
  };

  const scheduleDraw = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(draw);
    }
  };

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    scheduleDraw();
  };

  const onLeave = () => {
    pointer = { x: -999, y: -999 };
    scheduleDraw();
  };

  const onClick = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    ripples.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: performance.now(),
      color: TRAIL_COLORS[colorIdx % TRAIL_COLORS.length],
    });
    colorIdx++;
    scheduleDraw();
  };

  const ro = new ResizeObserver(() => scheduleDraw());
  ro.observe(canvas);

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  scheduleDraw();

  return () => {
    alive = false;
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    ro.disconnect();
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('click', onClick);
  };
}

export function playPixelWipe(
  canvas: HTMLCanvasElement,
  enabled: boolean,
  onSwap: () => void
): void {
  if (!enabled) {
    onSwap();
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onSwap();
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w;
  canvas.height = h;
  canvas.classList.add('is-active');

  const cols = 14;
  const rows = 8;
  const cw = Math.ceil(w / cols);
  const ch = Math.ceil(h / rows);

  let swapped = false;
  const start = performance.now();
  const duration = 300;

  const step = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    ctx.clearRect(0, 0, w, h);

    if (p >= 0.5 && !swapped) {
      swapped = true;
      onSwap();
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const delay = ((c + r) / (cols + rows)) * 0.45;
        let alpha = 0;
        if (p < 0.5) {
          alpha = p * 2 >= delay ? 1 : 0;
        } else {
          alpha = (p - 0.5) * 2 >= delay ? 0 : 1;
        }
        if (alpha > 0) {
          ctx.fillStyle = (c + r) % 7 === 0 ? TOKENS.blue : TOKENS.ink;
          ctx.fillRect(c * cw, r * ch, cw + 1, ch + 1);
        }
      }
    }

    if (p < 1) {
      window.requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, w, h);
      canvas.classList.remove('is-active');
    }
  };

  window.requestAnimationFrame(step);
}
