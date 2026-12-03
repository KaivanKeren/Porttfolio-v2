/**
 * Behaviour for the stock-ledger live exhibit — REVISION-03 §4.3.
 *
 * Loaded as its own chunk, only once the exhibit scrolls into view (see the
 * loader in src/components/Exhibit.astro). Nothing here runs on / and nothing
 * here runs on a case study that does not carry this exhibit.
 *
 * The markup is already complete and correct when this file arrives. Every
 * function below changes state on existing nodes; none of them builds markup,
 * which is what keeps the no-JavaScript rendering honest rather than empty.
 */

/** The four states the caption promises. Order matches the switch. */
const PANELS = ['ready', 'empty', 'loading', 'error'] as const;
type Panel = (typeof PANELS)[number];

/** Long enough to read as work being done, short enough not to feel broken. */
const RETRY_MS = 900;

function isPanel(value: string | undefined): value is Panel {
  return value !== undefined && (PANELS as readonly string[]).includes(value);
}

export function mount(host: HTMLElement): void {
  const announce = host.querySelector<HTMLElement>('[data-announce]');
  const chips = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-switch] [role="radio"]'));
  const panels = new Map<Panel, HTMLElement>();

  for (const name of PANELS) {
    const panel = host.querySelector<HTMLElement>(`[data-panel="${name}"]`);
    if (panel !== null) panels.set(name, panel);
  }

  const say = (message: string): void => {
    if (announce !== null) announce.textContent = message;
  };

  const show = (next: Panel, { focus = false } = {}): void => {
    for (const [name, panel] of panels) panel.toggleAttribute('hidden', name !== next);

    for (const chip of chips) {
      const active = chip.dataset.state === next;
      chip.setAttribute('aria-checked', active ? 'true' : 'false');
      chip.tabIndex = active ? 0 : -1;
      if (active && focus) chip.focus();
    }

    /* Said rather than merely shown: a panel swap is invisible to a reader who
       is not looking at it, and this exhibit's whole claim is its states. */
    say(`Stock panel: ${next}.`);
  };

  /* Roving tabindex — one tab stop for the group, arrows to move inside it.
     Four sequential tab stops for four mutually exclusive options is the most
     common way a segmented control fails a keyboard user. */
  const move = (from: number, delta: number): void => {
    const next = (from + delta + chips.length) % chips.length;
    const state = chips[next]?.dataset.state;
    if (isPanel(state)) show(state, { focus: true });
  };

  chips.forEach((chip, index) => {
    chip.addEventListener('click', () => {
      const state = chip.dataset.state;
      if (isPanel(state)) show(state);
    });

    chip.addEventListener('keydown', (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          move(index, 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          move(index, -1);
          break;
        case 'Home':
          event.preventDefault();
          move(-1, 1);
          break;
        case 'End':
          event.preventDefault();
          move(0, -1);
          break;
        default:
          break;
      }
    });
  });

  /* Row expansion. The button owns aria-expanded and points at the row it
     controls, so the relationship survives the row being moved or re-sorted. */
  for (const toggle of host.querySelectorAll<HTMLButtonElement>('[data-toggle]')) {
    if (toggle.disabled) continue;

    toggle.addEventListener('click', () => {
      const id = toggle.getAttribute('aria-controls');
      const detail = id === null ? null : host.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      if (detail === null) return;

      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      detail.toggleAttribute('hidden', open);
    });
  }

  /* Retry walks error → loading → ready, because an error state with a button
     that flips straight back to success has not shown you anything. */
  const retry = host.querySelector<HTMLButtonElement>('[data-retry]');
  retry?.addEventListener('click', () => {
    show('loading');
    say('Retrying the costing run.');
    setTimeout(() => {
      show('ready');
      say('Costing run complete. Values are current.');
    }, RETRY_MS);
  });
}
