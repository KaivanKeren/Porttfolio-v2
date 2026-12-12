/** Inline the SVG so its `var(--…)` colours resolve; an <img> cannot. */
const schematics = import.meta.glob<string>('../../content/projects/_schematics/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function schematic(slug: string): string | null {
  const file = slug.endsWith('.svg') ? slug : `${slug}.svg`;
  return schematics[`../../content/projects/_schematics/${file}`] ?? null;
}
