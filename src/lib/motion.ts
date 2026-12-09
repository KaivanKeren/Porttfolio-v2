/**
 * Shared client behaviour for the sheet. Imported once by Base.astro —
 * CLAUDE.md §4 forbids scattering IntersectionObserver instances across
 * components.
 *
 * Exactly one observer:
 *   1. the .reveal and .rule primitives — rows 2 and 3
 * Plus one scroll listener for the rail spy — docs/DESIGN.md §7 — and one rAF
 * loop driving the cursor readout on both axes — rows 10 and 38.
 */

/* Motion catalogue row 10 fixes both of these. They are frame maths rather
   than design values — no colour, size, spacing step, duration or easing —
   so they belong here and not in theme.css. */
const CURSOR_LERP = 0.12;
const CURSOR_STOP_PX = 0.4;

/* docs/DESIGN.md §7: the rail reports which section the reader is in. A line
   15% down the viewport is the test, computed on scroll rather than inferred
   from a narrow intersection band — that band put the active tick one section
   AHEAD of the heading the reader had reached, and a click did not move it.
   The line sits high because a short section (Education) is only ~200px: at
   35% the reader's own line had already crossed into the next section while
   its heading was still at the top of the sheet. */
const SPY_READING_LINE = 0.15;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* With <ClientRouter /> a module script runs once for the whole session, so
   everything below re-binds on astro:page-load. Observers from the previous
   page are disconnected first — otherwise each navigation leaks another pair.
   The cursor tick is bound once and only once: its element is
   transition:persist, so it survives navigation along with its listener. */
let revealObserver: IntersectionObserver | null = null;
let spyCleanup: (() => void) | null = null;
let cursorBound = false;

/** 1 — the reveal and rule primitives. Both rows fire once. */
function initReveals(): void {
  revealObserver?.disconnect();
  revealObserver = null;

  /* Both rows share one observer: the trigger is identical and the difference
     between them is entirely in CSS. */
  const targets = document.querySelectorAll<HTMLElement>('.reveal, .rule');
  if (targets.length === 0) return;

  // Nothing may be left invisible under reduced motion, so resolve every
  // target immediately and never construct the observer at all.
  if (reducedMotion.matches) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });

  revealObserver = observer;
  targets.forEach((el) => observer.observe(el));
}

/** 2 — rail scroll spy. Drives motion catalogue row 8. */
function initRailSpy(): void {
  /* A module script runs once for the whole session with <ClientRouter />, so
     the previous page's listeners have to go before this page binds its own. */
  spyCleanup?.();
  spyCleanup = null;

  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-rail-link]'),
  );
  if (links.length === 0) return;

  const sections = links
    .map((link) => {
      const href = link.getAttribute('href');
      return href?.startsWith('#')
        ? document.querySelector<HTMLElement>(href)
        : null;
    })
    .filter((el): el is HTMLElement => el !== null);
  if (sections.length === 0) return;

  const setActive = (id: string): void => {
    for (const link of links) {
      const active = link.getAttribute('href') === `#${id}`;
      link.toggleAttribute('data-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    /* The section carries the state too, so the number in the left gutter can
       answer the rail without a second listener. The rail says where the
       reader is at the edge of the sheet; the gutter number says it beside the
       section itself, which is where the eye already is. */
    for (const section of sections) {
      section.toggleAttribute('data-active', section.id === id);
    }
  };

  const update = (): void => {
    const line = innerHeight * SPY_READING_LINE;
    /* The last section can be shorter than the reading line. Without this,
       reaching the foot of the page would leave the penultimate one active. */
    const atEnd =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    if (atEnd) {
      setActive(sections[sections.length - 1].id);
      return;
    }

    /* The section containing the line wins outright. When the line falls in
       the gap between two sections, the nearer edge wins — a rule that also
       covers the top of the page, where the line is still inside the hero. */
    let current: HTMLElement = sections[0];
    let nearest = Infinity;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) {
        current = section;
        nearest = -1;
        break;
      }
      const distance = Math.min(
        Math.abs(rect.top - line),
        Math.abs(rect.bottom - line),
      );
      if (distance < nearest) {
        nearest = distance;
        current = section;
      }
    }
    setActive(current.id);
  };

  /* Passive, and deliberately not rAF-throttled. A frame loop pauses in a
     hidden tab, which would leave the rail reporting the last page position
     until the reader came back; five rect reads and ten attribute writes per
     scroll event are cheaper than a wrong instrument. Browsers coalesce scroll
     events to the frame boundary anyway. */
  const onScroll = (): void => {
    update();
  };

  const onClick = (event: Event): void => {
    const href = (event.currentTarget as HTMLAnchorElement).getAttribute('href');
    const id = href?.startsWith('#') ? href.slice(1) : '';
    /* The link is the control. Answer the click now instead of waiting for the
       document to finish moving; update() keeps the state honest as it goes. */
    if (id !== '') setActive(id);
  };

  links.forEach((link) => link.addEventListener('click', onClick));
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();

  spyCleanup = (): void => {
    links.forEach((link) => link.removeEventListener('click', onClick));
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
  };
}

/* REVISION-06 row 38 — what counts as "something the pointer can act on".
   Deliberately the interactive set and not `[class*=hover]`: the tick has to
   agree with what the reader can actually click, and an element is clickable
   because of what it IS, not because of how it is styled. */
const INTERACTIVE = 'a[href], button, summary, [role="button"], input, select, textarea';

/** 3 — the cursor readout. Motion catalogue rows 10 and 38.
 *
 * Two marks, one loop: a tick on the left rail tracking Y, and a rule on the
 * top edge tracking X. A drafting machine carries a scale on both axes and the
 * sheet only ever had one, which made the rail tick read as a decoration that
 * followed the mouse rather than as an instrument reporting a position.
 *
 * Both take `data-over` from the same closest() call, so the readout says what
 * the pointer is ON as well as where it is — and it says it on both axes at
 * once, which is what makes the pair read as one instrument.
 *
 * Still not a cursor replacement: the system cursor is untouched, and every
 * control keeps its own hover state. These are marks at the edges of the sheet,
 * which is where a drawing puts its instruments.
 */
function initCursorTick(): void {
  if (cursorBound) return;
  if (!matchMedia('(pointer: fine)').matches) return;
  if (reducedMotion.matches) return;

  const marks: { el: HTMLElement; axis: 'x' | 'y' }[] = [];
  const y = document.querySelector<HTMLElement>('[data-cursor-tick]');
  const x = document.querySelector<HTMLElement>('[data-cursor-rule]');
  if (y !== null) marks.push({ el: y, axis: 'y' });
  if (x !== null) marks.push({ el: x, axis: 'x' });
  if (marks.length === 0) return;

  cursorBound = true;

  const state = marks.map((mark) => ({ ...mark, target: 0, current: 0 }));

  const paint = (mark: (typeof state)[number]): void => {
    mark.el.style.transform =
      mark.axis === 'y'
        ? `translateY(${mark.current}px)`
        : `translateX(${mark.current}px)`;
  };

  let frame = 0;
  let primed = false;

  const step = (): void => {
    let moving = false;

    for (const mark of state) {
      const delta = mark.target - mark.current;

      // Rule 10: stop the loop rather than run a permanent animation frame.
      if (Math.abs(delta) < CURSOR_STOP_PX) {
        mark.current = mark.target;
      } else {
        mark.current += delta * CURSOR_LERP;
        moving = true;
      }

      paint(mark);
    }

    frame = moving ? requestAnimationFrame(step) : 0;
  };

  addEventListener(
    'mousemove',
    (event: MouseEvent) => {
      for (const mark of state) {
        mark.target = mark.axis === 'y' ? event.clientY : event.clientX;
      }

      /* Row 38. One closest() call on a move that was already being handled,
         and the attribute is only written when the answer changes — an
         attribute write on every frame of a mouse move would invalidate style
         on every frame of a mouse move, which is the expensive way to do this
         and the reason it is usually done with a rAF of its own. */
      const node = event.target;
      const over = node instanceof Element && node.closest(INTERACTIVE) !== null;
      for (const mark of state) {
        if (over !== ('over' in mark.el.dataset)) {
          if (over) mark.el.dataset.over = '';
          else delete mark.el.dataset.over;
        }
      }

      // First move places both marks outright, so neither slides in from the
      // corner of the sheet on page load.
      if (!primed) {
        primed = true;
        for (const mark of state) {
          mark.current = mark.target;
          paint(mark);
          mark.el.dataset.live = '';
        }
        return;
      }

      if (frame === 0) frame = requestAnimationFrame(step);
    },
    { passive: true },
  );
}

function init(): void {
  initReveals();
  initRailSpy();
  initCursorTick();
}

/* astro:page-load fires on the first load as well as after every view
   transition, so this is the only entry point needed.

   The binding is exported and called from Base.astro rather than registered at
   module scope: a bare side-effect-only import was dropped by the production
   bundler, which left the rail, reveals and cursor readout inert on the built
   site while working in dev. */
export function initMotion(): void {
  document.addEventListener('astro:page-load', init);
}
