
export const profile = {
  name: 'Ismail',
  role: 'Full Stack Developer',
  discipline: 'Software Engineering',
  focus: 'Full-stack, backend & software architecture',
  location: 'Kudus, Central Java',
  country: 'Indonesia',
  email: 'x.iml.7122@gmail.com',
  domain: 'ismail-dev.my.id',
  timezone: 'Asia/Jakarta',
  response: 'Within one working day',
} as const;

export interface ProfileLink {
  label: string;
  href?: string;
}

export const profileLinks: ProfileLink[] = [
  { label: 'GitHub', href: "https://github.com/KaivanKeren" },
  { label: 'LinkedIn', href: "https://www.linkedin.com/in/ismail-b6608833a/" },
  { label: 'Instagram', href: "https://www.instagram.com/ismail6373828/" },
];

export const activeLinks = (): ProfileLink[] =>
  profileLinks.filter((entry) => entry.href !== undefined);
