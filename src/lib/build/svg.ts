/**
 * Build-time inlining for the index-row schematics in src/content/projects.
 *
 * A schematic (REVISION-01 A4) is drawn in token colours. A token only resolves
 * in SVG that is part of the document, so the file is read at build and written
 * into the markup with `set:html` rather than referenced as <img>. That keeps
 * CLAUDE.md §4 intact: the file carries `var(--…)`, never hex.
 *
 * `import.meta.glob` is eager, so this costs nothing at runtime — the strings
 * are inlined into the page during the build and no request is made.
 */

const schematics = import.meta.glob<string>('../../content/projects/_schematics/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/**
 * The index-row schematic for a project. Optional by design: a project whose
 * honest schematic needs more than five nodes belongs on its case-study page
 * instead, so a missing file is a decision, not an error.
 */
export function schematic(slug: string): string | null {
  const file = slug.endsWith('.svg') ? slug : `${slug}.svg`;
  return schematics[`../../content/projects/_schematics/${file}`] ?? null;
}
