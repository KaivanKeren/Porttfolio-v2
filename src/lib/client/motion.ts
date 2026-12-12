/** One observer and one rAF loop; rebinds on every astro:page-load. */
const CURSOR_LERP = 0.12;
const CURSOR_STOP_PX = 0.4;

const SPY_READING_LINE = 0.15;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let revealObserver: IntersectionObserver | null = null;
let spyCleanup: (() => void) | null = null;
let cursorBound = false;

function initReveals(): void {
  revealObserver?.disconnect();
  revealObserver = null;

  const targets = document.querySelectorAll<HTMLElement>('.reveal, .rule');
  if (targets.length === 0) return;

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

function initRailSpy(): void {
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

    for (const section of sections) {
      section.toggleAttribute('data-active', section.id === id);
    }
  };

  const update = (): void => {
    const line = innerHeight * SPY_READING_LINE;

    const atEnd =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    if (atEnd) {
      setActive(sections[sections.length - 1].id);
      return;
    }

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

  const onScroll = (): void => {
    update();
  };

  const onClick = (event: Event): void => {
    const href = (event.currentTarget as HTMLAnchorElement).getAttribute('href');
    const id = href?.startsWith('#') ? href.slice(1) : '';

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

const INTERACTIVE = 'a[href], button, summary, [role="button"], input, select, textarea';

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

      const node = event.target;
      const over = node instanceof Element && node.closest(INTERACTIVE) !== null;
      for (const mark of state) {
        if (over !== ('over' in mark.el.dataset)) {
          if (over) mark.el.dataset.over = '';
          else delete mark.el.dataset.over;
        }
      }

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

export function initMotion(): void {
  document.addEventListener('astro:page-load', init);
}
