/**
 * OG image renderer — docs/DESIGN.md §9.
 * Template mirrors the sheet: --page background, registration ticks, title in
 * IBM Plex Mono, a single 1px accent rule, domain bottom-left.
 * No screenshots, no photographs, no gradient.
 *
 * Colours come from src/lib/build/tokens.ts, the one sanctioned duplication of
 * theme.css — Satori runs outside the browser and cannot read CSS variables.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { colour, og, site } from './tokens.ts';

const require = createRequire(import.meta.url);

/** Satori accepts ttf/otf/woff — never woff2, which is why the .woff files are
 *  read rather than the .woff2 ones Base.astro loads for the browser. */
const fontFile = (file: string): Buffer =>
  readFileSync(require.resolve(`@fontsource/ibm-plex-mono/files/${file}`));

const fonts = [
  { name: 'IBM Plex Mono', data: fontFile('ibm-plex-mono-latin-300-normal.woff'), weight: 300 as const, style: 'normal' as const },
  { name: 'IBM Plex Mono', data: fontFile('ibm-plex-mono-latin-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
];

/** A registration tick: two 1px arms meeting at one corner, accent at 50%. */
const tick = (corner: 'tl' | 'tr' | 'bl' | 'br') => ({
  type: 'div',
  props: {
    style: {
      position: 'absolute',
      width: og.tickSize,
      height: og.tickSize,
      opacity: og.tickOpacity,
      borderColor: colour.accent,
      borderStyle: 'solid',
      borderWidth: 0,
      ...(corner === 'tl' && { top: og.tickInset, left: og.tickInset, borderTopWidth: og.hairline, borderLeftWidth: og.hairline }),
      ...(corner === 'tr' && { top: og.tickInset, right: og.tickInset, borderTopWidth: og.hairline, borderRightWidth: og.hairline }),
      ...(corner === 'bl' && { bottom: og.tickInset, left: og.tickInset, borderBottomWidth: og.hairline, borderLeftWidth: og.hairline }),
      ...(corner === 'br' && { bottom: og.tickInset, right: og.tickInset, borderBottomWidth: og.hairline, borderRightWidth: og.hairline }),
    },
  },
});

const template = (title: string, kicker?: string) => ({
  type: 'div',
  props: {
    style: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      width: og.width,
      height: og.height,
      padding: og.padding,
      backgroundColor: colour.page,
      fontFamily: 'IBM Plex Mono',
      position: 'relative',
    },
    children: [
      tick('tl'),
      tick('tr'),
      tick('bl'),
      tick('br'),
      ...(kicker
        ? [
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  fontSize: og.labelSize,
                  fontWeight: 400,
                  letterSpacing: og.labelSize * og.labelTracking,
                  textTransform: 'uppercase',
                  color: colour.tx3,
                  marginBottom: og.padding / 4,
                },
                children: kicker,
              },
            },
          ]
        : []),
      {
        type: 'div',
        props: {
          style: {
            display: 'flex',
            fontSize: og.titleSize,
            fontWeight: 300,
            letterSpacing: og.titleSize * -0.03,
            lineHeight: 1.02,
            color: colour.tx1,
          },
          children: title,
        },
      },
      {
        type: 'div',
        props: {
          style: {
            width: '100%',
            height: og.hairline,
            backgroundColor: colour.accent,
            marginTop: og.padding / 2,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            display: 'flex',
            fontSize: og.labelSize,
            fontWeight: 400,
            letterSpacing: og.labelSize * og.labelTracking,
            textTransform: 'uppercase',
            color: colour.tx3,
            marginTop: og.padding / 4,
          },
          children: site.domain,
        },
      },
    ],
  },
});

/** Render one card to PNG bytes. */
export async function renderOg(title: string, kicker?: string): Promise<Buffer> {
  const svg = await satori(template(title, kicker) as never, {
    width: og.width,
    height: og.height,
    fonts,
  });

  return Buffer.from(
    new Resvg(svg, { fitTo: { mode: 'width', value: og.width } }).render().asPng(),
  );
}

/**
 * Map a page pathname to its OG key. Kept next to the endpoint's route list so
 * SEO.astro and src/pages/og/[...route].ts cannot disagree.
 */
export function ogKeyFor(pathname: string): string {
  const trimmed = pathname.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? 'index' : trimmed;
}
