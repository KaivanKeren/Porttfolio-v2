/**
 * Every personal fact the site renders, in one place.
 *
 * The front page, the CV, the footer and the social cards all read from here,
 * so the site cannot contradict itself and keeping it current is one edit.
 * Nothing else in src/ should hard-code a name, an address or an availability.
 */
export const profile = {
  name: 'Ismail',
  role: 'Full-stack developer',
  discipline: 'Interface and infrastructure',
  focus: 'Vertical SaaS, self-hosting',
  location: 'Kudus, Central Java',
  country: 'Indonesia',
  email: 'x.iml.7122@gmail.com',
  domain: 'ismail-dev.my.id',
  timezone: 'Asia/Jakarta',
  availability: 'Contract, full-time',
  response: 'Within one working day',
} as const;

export interface ProfileLink {
  label: string;
  href?: string;
}

/**
 * External profiles. An entry with no `href` is filtered out before render:
 * a short row of working links beats a full one where half of them 404.
 */
export const profileLinks: ProfileLink[] = [
  { label: 'GitHub', href: "https://github.com/KaivanKeren" },
  { label: 'LinkedIn', href: "https://www.linkedin.com/in/ismail-b6608833a/" },
  { label: 'Instagram', href: "https://www.instagram.com/ismail6373828/" },
];

/** The ones that actually resolve. */
export const activeLinks = (): ProfileLink[] =>
  profileLinks.filter((entry) => entry.href !== undefined);
