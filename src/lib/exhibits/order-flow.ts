/**
 * Behaviour for the order-flow live exhibit — REVISION-03 §4.3.
 *
 * Loaded as its own chunk on visibility. Local state only: no network call, no
 * backend, no framework.
 *
 * The states here are causal rather than selected. Send is disabled *because*
 * the quantity is invalid or the order is empty; the form is busy *because* a
 * request is in flight; the alert appears *because* the first attempt failed.
 * A widget that only shows its happy path proves less than nothing.
 *
 * Focus management is the part worth reading. When a control disappears —
 * removing the only line — focus moves to the control that replaced it. When a
 * failure renders an alert, focus returns to the button that caused it, so the
 * retry is one key away.
 */

const UNIT_PRICE = 28_000;
const MIN_CUPS = 1;
const MAX_CUPS = 12;

/** Long enough to be a request, short enough not to read as a hang. */
const SEND_MS = 800;

const money = (value: number): string =>
  /* Thin spaces rather than a locale separator: the exhibit is read in two
     languages and a comma means the opposite thing in one of them. */
  value.toLocaleString('en-US').replace(/,/g, ' ');

export function mount(host: HTMLElement): void {
  const form = host.querySelector<HTMLFormElement>('[data-form]');
  const input = host.querySelector<HTMLInputElement>('[data-qty]');
  const hint = host.querySelector<HTMLElement>('[data-hint]');
  const error = host.querySelector<HTMLElement>('[data-error]');
  const line = host.querySelector<HTMLElement>('[data-line]');
  const empty = host.querySelector<HTMLElement>('[data-empty]');
  const remove = host.querySelector<HTMLButtonElement>('[data-remove]');
  const restore = host.querySelector<HTMLButtonElement>('[data-restore]');
  const total = host.querySelector<HTMLElement>('[data-total]');
  const send = host.querySelector<HTMLButtonElement>('[data-send]');
  const sendLabel = host.querySelector<HTMLElement>('[data-send-label]');
  const alert = host.querySelector<HTMLElement>('[data-alert]');
  const announce = host.querySelector<HTMLElement>('[data-announce]');

  if (
    form === null ||
    input === null ||
    error === null ||
    line === null ||
    empty === null ||
    total === null ||
    send === null ||
    sendLabel === null ||
    alert === null
  ) {
    return;
  }

  let inCart = true;
  let sending = false;
  let attempted = false;

  const say = (message: string): void => {
    if (announce !== null) announce.textContent = message;
  };

  /** Returns the cup count, or null with the reason it is not a cup count. */
  const read = (): { cups: number } | { reason: string } => {
    const raw = input.value.trim();
    if (raw === '') return { reason: 'Enter how many cups. One to twelve.' };
    if (!/^\d+$/.test(raw)) {
      return { reason: `"${raw}" is not a whole number of cups — 2, not 2.5.` };
    }
    const cups = Number(raw);
    if (cups < MIN_CUPS) return { reason: 'One cup is the smallest order.' };
    if (cups > MAX_CUPS) {
      return { reason: `Twelve cups is the counter's limit for one order — you asked for ${cups}.` };
    }
    return { cups };
  };

  const paint = (): void => {
    if (!inCart) {
      send.disabled = true;
      total.textContent = money(0);
      return;
    }

    const result = read();
    const invalid = 'reason' in result;

    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    error.textContent = invalid ? result.reason : '';
    error.toggleAttribute('hidden', !invalid);
    hint?.toggleAttribute('hidden', invalid);

    /* The field is described by whichever of the two is showing, so a screen
       reader reads the error where it previously read the hint rather than
       reading both or neither. */
    input.setAttribute('aria-describedby', invalid ? 'order-qty-error' : 'order-qty-hint');

    send.disabled = invalid || sending;
    total.textContent = money(invalid ? 0 : result.cups * UNIT_PRICE);
  };

  const setCart = (present: boolean, moveFocus: boolean): void => {
    inCart = present;

    /* Emptying the order and putting something back is a new order, so the
       send control goes back to being a send control. Without this the button
       still reads "Sent to the counter" over a cart that has not been sent —
       the kind of stale label that makes a reader stop trusting every other
       state on the page. */
    attempted = false;
    sendLabel.textContent = 'Send to the counter';

    line.toggleAttribute('hidden', !present);
    hint?.toggleAttribute('hidden', !present);
    error.toggleAttribute('hidden', !present);
    empty.toggleAttribute('hidden', present);
    alert.hidden = true;
    paint();

    if (!moveFocus) return;
    /* The control that had focus has just been hidden, so focus would fall to
       the document. Move it to the control that took its place. */
    (present ? remove : restore)?.focus();
  };

  input.addEventListener('input', paint);
  input.addEventListener('blur', paint);

  remove?.addEventListener('click', () => {
    setCart(false, true);
    say('Flat white removed. The order is empty.');
  });

  restore?.addEventListener('click', () => {
    input.value = '2';
    setCart(true, true);
    say('Flat white added back. Two cups, 56 000.');
  });

  send.addEventListener('click', () => {
    if (send.disabled || sending) return;

    sending = true;
    send.disabled = true;
    form.setAttribute('aria-busy', 'true');
    sendLabel.textContent = 'Sending';
    alert.hidden = true;
    say('Sending the order to the counter.');

    setTimeout(() => {
      sending = false;
      form.removeAttribute('aria-busy');

      /* The first attempt fails, deliberately. The failure path is the part of
         an ordering flow that decides whether the café trusts it, and it is the
         part a demo normally hides. */
      if (!attempted) {
        attempted = true;
        sendLabel.textContent = 'Send again';
        alert.hidden = false;
        paint();
        send.focus();
        say('The counter did not acknowledge the order. Nothing was charged.');
        return;
      }

      sendLabel.textContent = 'Sent to the counter';
      send.disabled = true;
      alert.hidden = true;
      say('Order accepted. The counter has it.');
    }, SEND_MS);
  });

  /* The button ships disabled so that it is honest with JavaScript off. It is
     enabled here, once something can actually handle the click. */
  paint();
}
