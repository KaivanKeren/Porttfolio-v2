/** Survey points: never join two marks. Plot on whole pixels to avoid grey smears. */
const DENSITY = 34_000;
const MAX_MARKS = 34;

const SPEED_MIN = 3;
const SPEED_MAX = 9;

const DEPTH_MIN = 0.34;

const ALPHA_BASE = 0.18;
const ALPHA_DEPTH = 0.42;

const BREATH_DEPTH = 0.18;
const BREATH_RATE_MIN = 0.09;
const BREATH_RATE_MAX = 0.34;

const PARALLAX_PX = 15;
const PARALLAX_LERP = 0.055;

const SCROLL_PARALLAX = 0.07;

const PROXIMITY_PX = 190;
const CHARGE_RISE = 5.5;
const CHARGE_FALL = 2.1;

const PUSH_PX = 6;

const SURVEY_MIN = 3.4;
const SURVEY_MAX = 8.2;
const SURVEY_LIFE = 1.9;

const STATION = 0;
const OPEN = 1;
const CROSS = 2;
const BENCH = 3;
const OFFSET = 4;
const TRI = 5;

const PICK = [
  0.4,
  0.62,
  0.77,
  0.87,
  0.95,
  1,
];

const pickKind = (): number => {
  const roll = Math.random();
  for (let index = 0; index < PICK.length; index += 1) {
    const bound = PICK[index];
    if (bound !== undefined && roll < bound) return index;
  }
  return STATION;
};

const EMPHASIS_ALPHA = 0.4;

const CROSSHAIR_ALPHA = 0.5;

const MAX_DELTA = 0.05;

interface Mark {
  x: number;
  y: number;
  vx: number;
  vy: number;

  depth: number;

  phase: number;
  rate: number;

  charge: number;

  survey: number;

  kind: number;
}

export function drift(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  if (context === null) return () => {};

  const root = document.documentElement;
  let colour = '#000';
  let dot = 2;
  let glyph = 7;
  let arm = 7;
  let hairline = 1;

  let marks: Mark[] = [];
  let width = 0;
  let height = 0;
  let ratio = 1;
  let frame = 0;
  let last = 0;
  let clock = 0;

  let pointerX = -1;
  let pointerY = -1;
  let aimX = 0;
  let aimY = 0;
  let leanX = 0;
  let leanY = 0;

  let nextSurvey = SURVEY_MIN;

  const finePointer = matchMedia('(pointer: fine)').matches;

  const readTokens = (): void => {
    const style = getComputedStyle(root);
    colour = style.getPropertyValue('--accent').trim() || colour;
    dot = Number.parseFloat(style.getPropertyValue('--drift-dot')) || dot;
    glyph = Number.parseFloat(style.getPropertyValue('--drift-glyph')) || glyph;
    arm = Number.parseFloat(style.getPropertyValue('--drift-mark')) || arm;
    hairline = Number.parseFloat(style.getPropertyValue('--hairline')) || hairline;
  };

  const seed = (): void => {
    const count = Math.min(MAX_MARKS, Math.round((width * height) / DENSITY));
    marks = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const depth = DEPTH_MIN + Math.random() * (1 - DEPTH_MIN);

      const speed = SPEED_MIN + depth * (SPEED_MAX - SPEED_MIN);
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        depth,
        phase: Math.random() * Math.PI * 2,
        rate: BREATH_RATE_MIN + Math.random() * (BREATH_RATE_MAX - BREATH_RATE_MIN),
        charge: 0,
        survey: 0,
        kind: pickKind(),
      };
    });
  };

  const resize = (): void => {
    ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    seed();
  };

  const crosshair = (x: number, y: number, emphasis: number): void => {
    const reach = Math.round(arm * emphasis);
    if (reach < 2) return;

    context.globalAlpha = emphasis * CROSSHAIR_ALPHA;

    context.fillRect(Math.round(x - reach), Math.round(y), reach * 2, hairline);
    context.fillRect(Math.round(x), Math.round(y - reach), hairline, reach * 2);
  };

  const outline = (left: number, top: number, box: number): void => {
    context.fillRect(left, top, box, hairline);
    context.fillRect(left, top + box - hairline, box, hairline);
    context.fillRect(left, top, hairline, box);
    context.fillRect(left + box - hairline, top, hairline, box);
  };

  const paint = (mark: Mark, x: number, y: number, scale: number): void => {
    const solid = Math.max(1, Math.round(dot * scale));

    if (mark.kind === STATION) {
      context.fillRect(x, y, solid, solid);
      return;
    }

    let box = Math.max(3, Math.round(glyph * scale));
    if (box % 2 === 0) box += 1;
    const half = (box - hairline) / 2;
    const left = x - Math.round(half);
    const top = y - Math.round(half);

    if (mark.kind === OPEN) {
      outline(left, top, box);
      return;
    }

    if (mark.kind === CROSS) {
      context.fillRect(left, y, box, hairline);
      context.fillRect(x, top, hairline, box);
      return;
    }

    if (mark.kind === BENCH) {
      outline(left, top, box);
      context.fillRect(x, y, hairline, hairline);
      return;
    }

    if (mark.kind === OFFSET) {
      context.fillRect(left, y, box, hairline);
      context.fillRect(left, y - Math.round(hairline), solid, solid);
      return;
    }

    if (mark.kind === TRI) {
      context.beginPath();
      context.moveTo(x + 0.5, top + 0.5);
      context.lineTo(left + box + 0.5, top + box + 0.5);
      context.lineTo(left + 0.5, top + box + 0.5);
      context.closePath();
      context.lineWidth = hairline;
      context.stroke();
    }
  };

  const step = (now: number): void => {
    const delta = last === 0 ? 0 : Math.min((now - last) / 1000, MAX_DELTA);
    last = now;
    clock += delta;

    if (finePointer && pointerX >= 0) {
      aimX = (pointerX / width - 0.5) * 2 * PARALLAX_PX;
      aimY = (pointerY / height - 0.5) * 2 * PARALLAX_PX;
    } else {
      aimX = 0;
      aimY = 0;
    }
    leanX += (aimX - leanX) * PARALLAX_LERP;
    leanY += (aimY - leanY) * PARALLAX_LERP;

    const scrollLean = Math.min(scrollY, height) * SCROLL_PARALLAX;

    nextSurvey -= delta;
    if (nextSurvey <= 0 && marks.length > 0) {
      nextSurvey = SURVEY_MIN + Math.random() * (SURVEY_MAX - SURVEY_MIN);
      const picked = marks[Math.floor(Math.random() * marks.length)];
      if (picked !== undefined) picked.survey = 1;
    }

    context.clearRect(0, 0, width, height);
    context.fillStyle = colour;

    context.strokeStyle = colour;

    for (const mark of marks) {
      mark.x += mark.vx * delta;
      mark.y += mark.vy * delta;

      const scale = 0.5 + mark.depth;
      const margin = Math.max(dot, glyph) * scale;
      if (mark.x < -margin) mark.x = width + margin;
      else if (mark.x > width + margin) mark.x = -margin;
      if (mark.y < -margin) mark.y = height + margin;
      else if (mark.y > height + margin) mark.y = -margin;

      let pushX = 0;
      let pushY = 0;
      if (finePointer && pointerX >= 0) {
        const dx = mark.x - pointerX;
        const dy = mark.y - pointerY;
        const dist2 = dx * dx + dy * dy;
        const near = dist2 < PROXIMITY_PX * PROXIMITY_PX;
        const rate = near ? CHARGE_RISE : -CHARGE_FALL;
        mark.charge = Math.min(1, Math.max(0, mark.charge + rate * delta));

        if (mark.charge > 0 && dist2 > 0.01) {
          const dist = Math.sqrt(dist2);
          const push = PUSH_PX * mark.charge * mark.depth;
          pushX = (dx / dist) * push;
          pushY = (dy / dist) * push;
        }
      } else if (mark.charge > 0) {
        mark.charge = Math.max(0, mark.charge - CHARGE_FALL * delta);
      }

      if (mark.survey > 0) {
        mark.survey = Math.max(0, mark.survey - delta / SURVEY_LIFE);
      }

      const px = mark.x + pushX + leanX * mark.depth;
      const py = mark.y + pushY + (leanY + scrollLean) * mark.depth;

      const breath = 1 + Math.sin(mark.phase + clock * mark.rate) * BREATH_DEPTH;
      const emphasis = Math.max(mark.charge, mark.survey);
      const alpha = Math.min(
        1,
        (ALPHA_BASE + mark.depth * ALPHA_DEPTH) * breath + emphasis * EMPHASIS_ALPHA,
      );

      if (emphasis > 0) crosshair(px, py, emphasis);

      context.globalAlpha = alpha;

      paint(mark, Math.round(px), Math.round(py), scale);
    }

    context.globalAlpha = 1;
    frame = requestAnimationFrame(step);
  };

  const start = (): void => {
    if (frame !== 0) return;
    last = 0;
    frame = requestAnimationFrame(step);
  };

  const stop = (): void => {
    if (frame === 0) return;
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const sync = (): void => {
    if (document.hidden || scrollY > innerHeight) stop();
    else start();
  };

  const track = (event: PointerEvent): void => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  };

  const release = (): void => {
    pointerX = -1;
    pointerY = -1;
  };

  const themeObserver = new MutationObserver(readTokens);
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  readTokens();
  resize();
  sync();

  addEventListener('resize', resize, { passive: true });
  addEventListener('scroll', sync, { passive: true });
  document.addEventListener('visibilitychange', sync);

  if (finePointer) {
    addEventListener('pointermove', track, { passive: true });
    document.addEventListener('pointerleave', release);
  }

  return () => {
    stop();
    themeObserver.disconnect();
    removeEventListener('resize', resize);
    removeEventListener('scroll', sync);
    document.removeEventListener('visibilitychange', sync);
    removeEventListener('pointermove', track);
    document.removeEventListener('pointerleave', release);
  };
}
