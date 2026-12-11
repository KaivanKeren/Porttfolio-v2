/**
 * The drift field — CLAUDE.md §2.1, permitted by the Rev. 05 amendment to
 * non-negotiable 6, extended by REVISION-06 §2.
 *
 * Sparse square marks drifting slowly behind the home page header, in the
 * vernacular of a drawing sheet: plotted survey points, not orbs, not bokeh,
 * and never joined by lines. A constellation of connected nodes is the single
 * most recognisable stock-template effect there is and is banned outright.
 *
 * THE BAN IS STRUCTURAL, NOT A CONVENTION. There is no code here that takes
 * two marks. `crosshair()` below draws through ONE mark and takes one Mark; the
 * distance loop compares a mark to the POINTER and never to another mark. Any
 * future function whose signature mentions two marks is the thing this file
 * exists to refuse.
 *
 * REVISION-06 §2 — what Rev. 05 shipped was a correct field that was also a
 * constant: every mark the same size, the same brightness envelope and the
 * same indifference to the reader. Five behaviours, all of them things a survey
 * drawing actually does:
 *
 *   1. DEPTH.      Each mark carries a depth. It sets size, brightness, speed
 *                  and how far the mark answers the pointer — one number, four
 *                  consequences, which is what makes it read as a field with
 *                  distance in it rather than a scatter.
 *   2. PARALLAX.   The field leans against the pointer, by depth. This is the
 *                  whole reason depth is worth having: without it the reader
 *                  has no way to perceive the depth at all.
 *   3. PROXIMITY.  A mark the pointer passes near brightens, draws a
 *                  registration cross-hair — the page-corner tick glyph from
 *                  Base.astro at survey-point scale — and is nudged gently off
 *                  the point being read, like a peg moved clear of the pencil
 *                  (PUSH_PX). It is the field noticing the reader, which is the
 *                  difference between a background and wallpaper.
 *   4. SURVEY.     Every few seconds one mark is registered on its own, with
 *                  the same cross-hair. It is what keeps the field alive on a
 *                  touch screen and for a reader whose hands are off the mouse.
 *   5. BREATH.     A slow, individually phased sine on brightness. Nothing
 *                  moves; the field simply stops being a fixed exposure.
 *   6. VOCABULARY. Six mark types instead of one. See MARKS below.
 *
 * ON THE MARKS. Rev. 05 plotted one glyph — a 2px filled square — repeated two
 * dozen times, which is a scatter of identical dots however carefully it is
 * calibrated. A survey does not plot one symbol; it plots a legend of them,
 * and each one means something specific:
 *
 *   STATION   filled square            an occupied control point
 *   OPEN      hollow square            a computed point, not occupied
 *   CROSS     a plus of two ticks      a grid intersection
 *   BENCH     hollow square, centre dot a benchmark
 *   OFFSET    a tick with one end dot  an offset measurement
 *   TRI       hollow triangle          a triangulation station
 *
 * That is a real legend, not six shapes chosen for variety, which is what
 * keeps this inside CLAUDE.md §2.1 rather than being ornament with a drafting
 * excuse. The weighting keeps filled squares dominant so the field still reads
 * as a plotted survey with detail in it, rather than as an assortment.
 *
 * The triangle is the only glyph with diagonals and therefore the only one
 * that is stroked rather than filled. It antialiases, which is correct for a
 * diagonal and is a different case from the half-pixel smear the axis-aligned
 * marks avoid by plotting on whole pixels.
 *
 * Canvas rather than DOM nodes: two dozen absolutely positioned elements being
 * transformed every frame is two dozen composited layers, which is how this
 * effect normally becomes the most expensive thing on a page. One canvas is one
 * layer, and the whole field is still a single fillRect loop over ≤34 marks —
 * every behaviour above is arithmetic on numbers already in cache, and none of
 * them allocates inside the frame.
 *
 * Colour and every size are read from the computed tokens rather than written
 * here, so the field follows the theme and no hex or dimension appears outside
 * theme.css (CLAUDE.md §4). The observer below re-reads them when the
 * theme attribute changes.
 *
 * The counts, speeds, depths and cadences below are frame maths rather than
 * design values — the same call src/lib/client/motion.ts makes for CURSOR_LERP — so
 * they live here. Everything that IS a design value (opacity, mark size,
 * cross-hair arm, the mask, the fade-up) is in theme.css.
 */

/** Roughly one mark per 34,000 px² of viewport, capped. Two dozen on a laptop. */
const DENSITY = 34_000;
const MAX_MARKS = 34;

/** Pixels per second, at the near plane. Slow enough that the movement is
 *  noticed only if the reader goes looking for it, which is the entire brief. */
const SPEED_MIN = 3;
const SPEED_MAX = 9;

/** Depth runs [DEPTH_MIN, 1]. The floor is not 0: a mark at zero depth is
 *  stationary, unlit and invisible, which is a mark that costs a frame slot and
 *  returns nothing. */
const DEPTH_MIN = 0.34;

/** Brightness envelope, before breath. Calibrated against the note in
 *  theme.css: the field peaks near 0.6 once --drift-opacity is applied, which
 *  is where a 2px mark on a textured ground reads as a plotted point rather
 *  than as either a smudge or nothing at all. */
const ALPHA_BASE = 0.18;
const ALPHA_DEPTH = 0.42;

/** Behaviour 5 — breath. One slow cycle per mark, phase and rate both random,
 *  so the field never pulses in sympathy. A field that breathes in unison is a
 *  field that is obviously animated. */
const BREATH_DEPTH = 0.18;
const BREATH_RATE_MIN = 0.09; // radians per second ≈ 70s period
const BREATH_RATE_MAX = 0.34; // ≈ 18s period

/** Behaviour 2 — parallax. PARALLAX_PX is the travel of a near-plane mark
 *  between opposite edges of the viewport; a far one moves a third of that.
 *  LERP is applied to the pointer offset, not to the marks, so the field eases
 *  as one plane rather than each mark chasing separately. */
const PARALLAX_PX = 15;
const PARALLAX_LERP = 0.055;

/** Scroll parallax, in px of field travel per px of scroll, at the near plane.
 *  The field is masked away by 100vh, so this only ever runs across the header
 *  — it is depth applied to the one scroll the reader makes past it. */
const SCROLL_PARALLAX = 0.07;

/** Behaviour 3 — proximity. Radius in px, and the rise/fall rates of a mark's
 *  charge in units per second. Fall is slower than rise so a mark releases
 *  rather than snaps: the pointer sweeps a trail of registered points behind
 *  it, which is the readable version of this effect.
 *
 *  The radius is set by arithmetic rather than by eye. The field caps at 34
 *  marks, so on a 1440×900 viewport the expected number inside radius r is
 *  34·πr²/1,296,000. At the 132px this shipped with that is 1.4 marks — which
 *  means the effect was frequently registering nothing at all, and a reader
 *  moving the pointer would have seen it fire intermittently or not notice it
 *  existed. At 190px it is 3.0, which is enough that there is always something
 *  registered under the pointer without the field lighting up as a blob. */
const PROXIMITY_PX = 190;
const CHARGE_RISE = 5.5;
const CHARGE_FALL = 2.1;

/** Behaviour 3b — a charged mark is pushed gently off the point being read,
 *  like a peg being moved out of the way of the next pencil. PUSH_PX is the
 *  displacement at full charge, scaled by charge and eased by depth, so a
 *  near mark parts more than a far one. It is a nudge, not a scatter: the
 *  magnitude is under a mark's own draw, nothing allocates, and it decays with
 *  the charge so the field settles the moment the pointer moves on. No lines
 *  are drawn and no two marks are ever joined — the ban still stands. */
const PUSH_PX = 6;

/** Behaviour 4 — the survey event. One mark, picked at random, registered for
 *  SURVEY_LIFE seconds. The interval is randomised between the two bounds
 *  because a metronome is the one thing a survey is not. */
const SURVEY_MIN = 3.4;
const SURVEY_MAX = 8.2;
const SURVEY_LIFE = 1.9;

/** Behaviour 6 — the legend. The order matters only in that it must match
 *  PICK below; the names are the survey terms, not invented ones. */
const STATION = 0;
const OPEN = 1;
const CROSS = 2;
const BENCH = 3;
const OFFSET = 4;
const TRI = 5;

/** Cumulative weights over [0, 1). Filled stations dominate deliberately: the
 *  field has to read as one drawing with detail in it and not as a sampler, and
 *  the rarer a glyph is the more it rewards actually looking. Change these and
 *  the field changes character faster than any other number in this file. */
const PICK = [
  0.4,  // STATION  40%
  0.62, // OPEN     22%
  0.77, // CROSS    15%
  0.87, // BENCH    10%
  0.95, // OFFSET    8%
  1,    // TRI       5%
];

const pickKind = (): number => {
  const roll = Math.random();
  for (let index = 0; index < PICK.length; index += 1) {
    const bound = PICK[index];
    if (bound !== undefined && roll < bound) return index;
  }
  return STATION;
};

/** How much a registered mark brightens, over its own envelope. */
const EMPHASIS_ALPHA = 0.4;
/** The cross-hair is drawn under the point it registers, never over it. */
const CROSSHAIR_ALPHA = 0.5;

/** Frame clamp. A tab returning from the background must not integrate a
 *  four-second delta and teleport the whole field. */
const MAX_DELTA = 0.05;

interface Mark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** [DEPTH_MIN, 1]. Drives size, brightness, speed and parallax response. */
  depth: number;
  /** Breath phase and rate — behaviour 5. */
  phase: number;
  rate: number;
  /** [0, 1] pointer proximity — behaviour 3. */
  charge: number;
  /** [0, 1] survey registration, decaying — behaviour 4. */
  survey: number;
  /** Which glyph from the legend — behaviour 6. Fixed at seed: a mark that
   *  changed symbol mid-drift would be a point that changed meaning. */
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

  /* Pointer state. `pointerX/Y` is where the pointer is; `leanX/Y` is the eased
     field offset that follows it. They are separate so the field can ease back
     to centre when the pointer leaves the window rather than freezing wherever
     it was last seen. */
  let pointerX = -1;
  let pointerY = -1;
  let aimX = 0;
  let aimY = 0;
  let leanX = 0;
  let leanY = 0;

  let nextSurvey = SURVEY_MIN;

  /* Behaviour 3 is a pointer affordance, so it is bound only where there is a
     pointer to afford. On a touch screen the survey events carry the field. */
  const finePointer = matchMedia('(pointer: fine)').matches;

  /* Every value below comes from theme.css. Re-read on every theme change, so
     the field follows the toggle like the rest of the sheet. */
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
      /* Speed follows depth rather than being drawn separately: a near mark
         crossing slower than a far one is the one arrangement that reads as
         wrong, and randomising the two independently guarantees some do. */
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

  /* The registration cross-hair — behaviour 3 and 4. Two ticks crossing at ONE
     plotted point, which is how a drawing marks a station. It takes a single
     mark's position and a single emphasis, and that signature is the ban at
     the top of this file expressed in the type system rather than in a
     comment. */
  const crosshair = (x: number, y: number, emphasis: number): void => {
    const reach = Math.round(arm * emphasis);
    if (reach < 2) return;

    context.globalAlpha = emphasis * CROSSHAIR_ALPHA;
    /* Whole pixels, and the same fillRect the marks use — a stroked line at a
       fractional offset renders as a two-pixel grey smear. */
    context.fillRect(Math.round(x - reach), Math.round(y), reach * 2, hairline);
    context.fillRect(Math.round(x), Math.round(y - reach), hairline, reach * 2);
  };

  /* ── Behaviour 6 — the legend ──────────────────────────────────────────
     One painter per symbol. Each takes ONE point and its own size; none of
     them takes two marks, which is the structural form of the ban at the top
     of this file.

     Everything below is axis-aligned fillRect on whole pixels, with the single
     documented exception of the triangle. `box` is the drawn extent, always
     odd where a symbol has a centre, so the centre lands on a pixel rather
     than between two. */

  /** A hollow square, drawn as four hairline edges rather than a stroked rect:
   *  strokeRect straddles the path and puts half a pixel outside the box. */
  const outline = (left: number, top: number, box: number): void => {
    context.fillRect(left, top, box, hairline);
    context.fillRect(left, top + box - hairline, box, hairline);
    context.fillRect(left, top, hairline, box);
    context.fillRect(left + box - hairline, top, hairline, box);
  };

  const paint = (mark: Mark, x: number, y: number, scale: number): void => {
    /* The solid station is sized off --drift-dot; every open form is sized off
       --drift-glyph, because an outline needs room the fill does not. */
    const solid = Math.max(1, Math.round(dot * scale));

    if (mark.kind === STATION) {
      context.fillRect(x, y, solid, solid);
      return;
    }

    /* Odd, so the symbol has a true centre pixel. */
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
      /* A grid intersection: two ticks crossing, nothing at the centre. */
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
      /* A measured offset: the tick is the distance and the dot is the point
         it was taken from, so the dot sits at one END and never in the middle.
         That asymmetry is the only thing that distinguishes it from a stray
         hairline, so it is not a detail worth losing. */
      context.fillRect(left, y, box, hairline);
      context.fillRect(left, y - Math.round(hairline), solid, solid);
      return;
    }

    /* TRI — a triangulation station, and the one glyph with diagonals. It is
       stroked because there is no way to fill a hairline diagonal, and it is
       offset by half a pixel because that is where a 1px stroke lands crisply
       on the one axis-aligned edge it has. The two sloped edges antialias,
       which is what a sloped hairline correctly does. */
    context.beginPath();
    context.moveTo(x + 0.5, top + 0.5);
    context.lineTo(left + box + 0.5, top + box + 0.5);
    context.lineTo(left + 0.5, top + box + 0.5);
    context.closePath();
    context.lineWidth = hairline;
    context.stroke();
  };

  const step = (now: number): void => {
    const delta = last === 0 ? 0 : Math.min((now - last) / 1000, MAX_DELTA);
    last = now;
    clock += delta;

    /* Behaviour 2. The pointer offset is normalised to [-1, 1] about the centre
       of the viewport and eased once, here, for the whole plane. */
    if (finePointer && pointerX >= 0) {
      aimX = (pointerX / width - 0.5) * 2 * PARALLAX_PX;
      aimY = (pointerY / height - 0.5) * 2 * PARALLAX_PX;
    } else {
      aimX = 0;
      aimY = 0;
    }
    leanX += (aimX - leanX) * PARALLAX_LERP;
    leanY += (aimY - leanY) * PARALLAX_LERP;

    /* The field is only ever painted across the header, so the scroll term is
       bounded by the same distance the mask is. */
    const scrollLean = Math.min(scrollY, height) * SCROLL_PARALLAX;

    /* Behaviour 4. One mark, at a randomised interval, and only if there are
       marks to pick from. */
    nextSurvey -= delta;
    if (nextSurvey <= 0 && marks.length > 0) {
      nextSurvey = SURVEY_MIN + Math.random() * (SURVEY_MAX - SURVEY_MIN);
      const picked = marks[Math.floor(Math.random() * marks.length)];
      if (picked !== undefined) picked.survey = 1;
    }

    context.clearRect(0, 0, width, height);
    context.fillStyle = colour;
    /* The triangulation station is the one stroked glyph, so the stroke colour
       is set here with the fill rather than inside the painter — set once per
       frame instead of once per mark. */
    context.strokeStyle = colour;

    for (const mark of marks) {
      mark.x += mark.vx * delta;
      mark.y += mark.vy * delta;

      /* Wrap rather than bounce. A bounce at the viewport edge draws attention
         to the edge, which is the one thing a background may not do. The
         margin is the widest a glyph can be, so an open triangle leaves the
         sheet completely before it re-enters on the far side. */
      const scale = 0.5 + mark.depth;
      const margin = Math.max(dot, glyph) * scale;
      if (mark.x < -margin) mark.x = width + margin;
      else if (mark.x > width + margin) mark.x = -margin;
      if (mark.y < -margin) mark.y = height + margin;
      else if (mark.y > height + margin) mark.y = -margin;

      /* Behaviour 3 — distance to the POINTER. Never to another mark. Squared
         distance, so the loop carries no square root at 34 marks per frame. */
      let pushX = 0;
      let pushY = 0;
      if (finePointer && pointerX >= 0) {
        const dx = mark.x - pointerX;
        const dy = mark.y - pointerY;
        const dist2 = dx * dx + dy * dy;
        const near = dist2 < PROXIMITY_PX * PROXIMITY_PX;
        const rate = near ? CHARGE_RISE : -CHARGE_FALL;
        mark.charge = Math.min(1, Math.max(0, mark.charge + rate * delta));
        /* Behaviour 3b — a charged mark is pushed off the point being read.
           Only near marks pay for a square root, and it is at most 34 per
           frame. The unit vector points away from the pointer, scaled by
           charge and depth, so the push decays as the mark moves clear. */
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

      /* Behaviour 1 and 2 — depth applied to position, and the 3b push on top
         of it. */
      const px = mark.x + pushX + leanX * mark.depth;
      const py = mark.y + pushY + (leanY + scrollLean) * mark.depth;

      /* Behaviour 5 — breath, then the registration boost on top of it. */
      const breath = 1 + Math.sin(mark.phase + clock * mark.rate) * BREATH_DEPTH;
      const emphasis = Math.max(mark.charge, mark.survey);
      const alpha = Math.min(
        1,
        (ALPHA_BASE + mark.depth * ALPHA_DEPTH) * breath + emphasis * EMPHASIS_ALPHA,
      );

      if (emphasis > 0) crosshair(px, py, emphasis);

      context.globalAlpha = alpha;
      /* Whole pixels. A half-pixel rectangle renders as a blurred smear rather
         than a mark, which is the difference between a drawing and a glow. */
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

  /* The field is masked away past the header and is invisible behind body copy,
     so running it there would be paying for frames nobody can see. It also
     stops outright when the tab is hidden. */
  const sync = (): void => {
    if (document.hidden || scrollY > innerHeight) stop();
    else start();
  };

  const track = (event: PointerEvent): void => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  };

  /* Leaving the window releases the field: the lean eases back to centre and
     every charge falls. Without this the marks stay leaned against a pointer
     that is no longer there, which reads as the field being stuck. */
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
