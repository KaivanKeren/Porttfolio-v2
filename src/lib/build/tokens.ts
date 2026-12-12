/** Satori cannot read CSS vars — keep these hex values in sync with theme.css. */
export const colour = {
  page: '#0A0C0C',
  sheet: '#101313',
  raised: '#171A19',
  tx1: '#E9E7E1',
  tx2: '#8B8A84',
  tx3: '#7A7B77',
  rule: '#1F2322',
  ruleStrong: '#2E3331',
  accent: '#D8A657',
  accentDim: '#6E5624',
} as const;

export const og = {
  width: 1200,
  height: 630,
  titleSize: 56,
  labelSize: 20,
  labelTracking: 0.16,
  tickSize: 28,
  tickInset: 48,
  hairline: 1,
  tickOpacity: 0.5,
  padding: 96,
} as const;

export const site = {
  domain: 'ismail-dev.my.id',
  title: 'Ismail',
} as const;
