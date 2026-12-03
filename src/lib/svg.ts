/**
 * Build-time inlining for the hand-authored SVG in src/content/projects.
 *
 * Diagrams (docs/DESIGN.md §8) and schematics (REVISION-01 A4) are drawn in
 * the token colours. A token only resolves in SVG that is part of the
 * document, so these files are read at build and written into the markup with
 * `set:html` rather than referenced as <img>. That keeps CLAUDE.md §4 intact:
 * the files carry `var(--…)`, never hex.
 *
 * `import.meta.glob` is eager, so this costs nothing at runtime — the strings
 * are inlined into the page during the build and no request is made.
 */

const diagrams = import.meta.glob<string>('../content/projects/_diagrams/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const schematics = import.meta.glob<string>('../content/projects/_schematics/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/* REVISION-03 §4.2 — wireframe exhibits. Same mechanism and the same reason:
   a wireframe drawn in token colours only resolves those tokens once it is part
   of the document, and it has to follow the theme like everything else. */
const exhibits = import.meta.glob<string>('../content/projects/_exhibits/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function lookup(map: Record<string, string>, dir: string, name: string): string | null {
  const file = name.endsWith('.svg') ? name : `${name}.svg`;
  return map[`../content/projects/${dir}/${file}`] ?? null;
}

/**
 * The architecture diagram for a case study. Required by the schema, so a
 * missing file is a content bug rather than a missing optional — it throws at
 * build instead of rendering an empty figure.
 */
export function diagram(name: string): string {
  const svg = lookup(diagrams, '_diagrams', name);
  if (svg === null) {
    throw new Error(
      `Missing diagram "${name}" in src/content/projects/_diagrams/. ` +
        'The projects schema requires one (REVISION-01 A10).',
    );
  }
  return svg;
}

/**
 * The index-row schematic, REVISION-01 A4. Optional by design: a project whose
 * honest schematic needs more than five nodes belongs on its case-study page
 * instead, so a missing file is a decision, not an error.
 */
export function schematic(slug: string): string | null {
  return lookup(schematics, '_schematics', slug);
}

/**
 * A wireframe exhibit, REVISION-03 §4.2. Required, like the diagram: the
 * schema names the file, so a missing one is a content bug and throws at build
 * rather than rendering an empty frame with a caption promising a drawing.
 *
 * A wireframe is not a downgrade from a screenshot — it shows structure and
 * intent, which is the actual design artefact, where a screenshot shows finish.
 * It also sits natively inside the drawing-sheet language rather than fighting
 * it, and it costs under 2 kB and themes correctly.
 */
export function exhibit(name: string): string {
  const svg = lookup(exhibits, '_exhibits', name);
  if (svg === null) {
    throw new Error(
      `Missing wireframe exhibit "${name}" in src/content/projects/_exhibits/. ` +
        'Every exhibit of kind "wireframe" needs one (REVISION-03 §4.2). ' +
        'Redraw it by hand — an exported Figma SVG carries embedded fonts and ' +
        'several hundred stray groups, and none of its colours are tokens.',
    );
  }
  return svg;
}
