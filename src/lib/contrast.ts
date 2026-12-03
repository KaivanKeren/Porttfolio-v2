/**
 * The build-time contrast gate for the per-case-study key colour —
 * REVISION-03 §6.5.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * A CORRECTION TO §6.5, AND THE REASON FOR IT.
 *
 * §6.5 specifies one `keyColor` and one `keyColorDim`, and requires both to
 * clear 4.5:1 against `--page` "in both themes". Those two requirements cannot
 * both hold. Clearing 4.5:1 on `--page` dark (#0A0C0C) needs a relative
 * luminance of at least 0.1909; clearing it on `--page` light (#F3F1EB) needs
 * at most 0.1566. The interval is empty, so no single hex value passes, and a
 * literal implementation of §6.5 would reject every colour ever supplied.
 *
 * The site already solved this once. `--accent` is #D8A657 on the dark sheet
 * and #8A5E12 on paper, and `docs/DESIGN.md` §2 says why: "darkened brass — the
 * dark-mode value fails AA on paper". A key colour is an accent, so it takes
 * the same shape — a pair per theme, not one value for both.
 *
 * `keyColor` is therefore an object of four values rather than two strings.
 * Everything else in §6.5 stands unchanged: the colour comes from the product's
 * own interface, it is scoped to that page, and a colour that cannot pass gets
 * a corrected variant rather than an exemption.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * This module is imported by src/pages/work/[...slug].astro, whose frontmatter
 * runs during `astro build`, so a failing colour fails the build rather than
 * shipping an unreadable link on one page nobody rechecks.
 *
 * The page backgrounds come from src/lib/tokens.ts — the one sanctioned place
 * in the project where a literal hex lives outside theme.css, because a ratio
 * cannot be computed from a `var(--…)` reference (docs/DESIGN.md §9).
 */
import { pageColour } from './tokens';

/**
 * WCAG 2.1 SC 1.4.3. The key colour replaces --accent on links, focus rings and
 * active states, so it is text and takes the text threshold.
 */
const TEXT_RATIO = 4.5;

/**
 * The dim variant is not held to a WCAG threshold, and deliberately.
 *
 * §6.5 asks for 4.5:1 on both values. The dim one replaces --accent-dim, which
 * docs/DESIGN.md §2 is explicit is "never on text": it draws the 2px section
 * opener, the exhibit-pair rule, and the resting border on a control. Those are
 * decorative rules, which SC 1.4.11 exempts, and the site's own values are
 * nowhere near 4.5 — --accent-dim measures 2.82:1 on the dark sheet and
 * --paper-accent-dim measures 1.98:1 on paper. Holding a project's dim variant
 * to 4.5, or even to the 3:1 of SC 1.4.11, would reject a colour matched to the
 * site's own resting mark, which is absurd on its face.
 *
 * What the gate does enforce is that the mark is a mark: 1.4:1 is just under
 * --rule-strong (1.53:1 dark, 1.81:1 light), the faintest line the design
 * deliberately draws. Below that it is not a quiet mark, it is an invisible
 * one, and the section opener silently disappears.
 *
 * Everything a reader has to READ takes TEXT_RATIO above, with no exemption.
 */
const MARK_RATIO = 1.4;

export interface KeyColour {
  /** Text-weight colour on the dark sheet. */
  dark: string;
  /** Resting-mark colour on the dark sheet. */
  darkDim: string;
  /** Text-weight colour on paper. */
  light: string;
  /** Resting-mark colour on paper. */
  lightDim: string;
}

function channel(pair: string): number {
  const c = Number.parseInt(pair, 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance, WCAG 2.1 definition. Accepts `#rrggbb` only. */
export function luminance(hex: string): number {
  const value = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`Not a six-digit hex colour: "${hex}"`);
  }
  return (
    0.2126 * channel(value.slice(0, 2)) +
    0.7152 * channel(value.slice(2, 4)) +
    0.0722 * channel(value.slice(4, 6))
  );
}

/** Contrast ratio between two hex colours, 1 to 21. */
export function ratio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function check(
  slug: string,
  field: keyof KeyColour,
  hex: string,
  theme: 'dark' | 'light',
  floor: number,
): void {
  const measured = ratio(hex, pageColour[theme]);
  if (measured >= floor) return;

  throw new Error(
    `Key colour ${field}="${hex}" on "${slug}" measures ` +
      `${measured.toFixed(2)}:1 against the ${theme} --page and needs ` +
      `${floor}:1. REVISION-03 §6.5: a brand colour that cannot pass gets a ` +
      'corrected variant, not an exemption. Lighten it for the dark sheet, ' +
      'darken it for paper — the site does exactly that with brass — or drop ' +
      'the keyColor block and let this page keep the accent.',
  );
}

/**
 * Verifies a case study's key colours, or does nothing if the project supplied
 * none. Returns the inline `style` value for the article element, or undefined
 * when the page should keep the site accent.
 *
 * The four values are written as `--key-d`, `--key-dim-d`, `--key-l` and
 * `--key-dim-l`; the `.keyed` rule in global.css picks the pair that matches
 * the active theme, so a reader flipping the toggle gets the corrected variant
 * rather than an unreadable one.
 */
export function keyColourStyle(slug: string, key?: KeyColour): string | undefined {
  if (key === undefined) return undefined;

  check(slug, 'dark', key.dark, 'dark', TEXT_RATIO);
  check(slug, 'darkDim', key.darkDim, 'dark', MARK_RATIO);
  check(slug, 'light', key.light, 'light', TEXT_RATIO);
  check(slug, 'lightDim', key.lightDim, 'light', MARK_RATIO);

  return (
    `--key-d:${key.dark};--key-dim-d:${key.darkDim};` +
    `--key-l:${key.light};--key-dim-l:${key.lightDim}`
  );
}
