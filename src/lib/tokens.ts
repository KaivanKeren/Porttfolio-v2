/**
 * ┌───────────────────────────────────────────────────────────────────────────┐
 * │  THE ONE SANCTIONED DUPLICATION IN THIS PROJECT (docs/DESIGN.md §9).      │
 * │                                                                           │
 * │  Satori renders the OG images outside the browser, so it cannot read      │
 * │  src/styles/theme.css or any CSS custom property. It needs literal hex.   │
 * │                                                                           │
 * │  THESE VALUES MUST BE KEPT IN SYNC WITH src/styles/theme.css BY HAND.     │
 * │  Change a colour there and you must change it here in the same commit,    │
 * │  or the social cards will quietly drift from the site.                    │
 * │                                                                           │
 * │  Nothing else in src/ may contain a hex code (CLAUDE.md §4).              │
 * └───────────────────────────────────────────────────────────────────────────┘
 */

/** Dark theme only — OG cards are always rendered on the dark sheet. */
export const colour = {
  page: '#0A0C0C',
  sheet: '#101313',
  raised: '#171A19',
  tx1: '#E9E7E1',
  tx2: '#8B8A84',
  tx3: '#5A5B58',
  rule: '#1F2322',
  ruleStrong: '#2E3331',
  accent: '#D8A657',
  accentDim: '#6E5624',
} as const;

/**
 * The two page backgrounds, as literal hex, for the build-time contrast gate in
 * src/lib/contrast.ts (REVISION-03 §6.5). A key colour supplied by a case study
 * has to be measured against both themes before the build is allowed to finish,
 * and a contrast ratio cannot be computed from a `var(--…)` reference.
 *
 * Same obligation as `colour` above: change --page or --paper-page in theme.css
 * and change it here in the same commit.
 */
export const pageColour = {
  dark: '#0A0C0C',
  light: '#F3F1EB',
} as const;

/**
 * OG canvas geometry. The sheet chrome is scaled up from the site values in
 * docs/DESIGN.md §4: a card is read as a thumbnail, so an 11px tick and a
 * 10.5px label would both disappear. The ratios are preserved.
 */
export const og = {
  width: 1200,
  height: 630,
  titleSize: 56, // fixed by docs/DESIGN.md §9
  labelSize: 20, // text-micro style, scaled for thumbnail legibility
  labelTracking: 0.16, // em, matches --text-micro--letter-spacing
  tickSize: 28, // --tick-size, scaled
  tickInset: 48, // --tick-inset, scaled
  hairline: 1, // --hairline, unscaled: the rule stays a hairline
  tickOpacity: 0.5, // --tick-opacity
  padding: 96, // --spacing-s9
} as const;

export const site = {
  domain: 'ismail-dev.my.id',
  title: 'Ismail',
} as const;
