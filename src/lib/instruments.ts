/**
 * The interactive half of the survey instruments on the home page.
 *
 * All of the state is already expressible in HTML: a button, its `aria-pressed`
 * attribute, and a status line. This module does only what CSS cannot — it
 * toggles that attribute, keeps the set mutually exclusive, and writes the
 * reading. The hover and focus states are pure CSS in Instruments.astro, so a
 * reader with JavaScript off still gets a visible response from every mark.
 *
 * One registered mark at a time, like a survey instrument taking one bearing:
 * clicking the same mark again clears it. Every value written to the readout is
 * already in the DOM as a data attribute, so nothing is invented at runtime.
 */

export function instruments(root: HTMLElement): () => void {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-instrument]'),
  );
  if (buttons.length === 0) return () => {};

  const readout = root.querySelector<HTMLElement>('[data-instrument-readout]');
  const rest = readout?.textContent ?? '';

  const select = (button: HTMLButtonElement): void => {
    const wasPressed = button.getAttribute('aria-pressed') === 'true';

    for (const other of buttons) other.setAttribute('aria-pressed', 'false');

    if (wasPressed) {
      if (readout !== null) readout.textContent = rest;
      return;
    }

    button.setAttribute('aria-pressed', 'true');
    if (readout !== null) {
      const code = button.dataset.code ?? '';
      const reading = button.dataset.reading ?? '';
      readout.textContent = `${code} \u00b7 ${reading}`;
    }
  };

  const onClick = (event: Event): void => {
    if (event.currentTarget instanceof HTMLButtonElement) {
      select(event.currentTarget);
    }
  };

  for (const button of buttons) button.addEventListener('click', onClick);

  return () => {
    for (const button of buttons) button.removeEventListener('click', onClick);
  };
}
