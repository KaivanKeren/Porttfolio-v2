/**
 * The revision order, in one place.
 *
 * The site's title block, its 404 sheet, its OG cards and /changelog all render
 * the current revision, and REVISION-01 A11 is explicit about why they read it
 * from the changelog rather than carrying a literal: stale metadata undermines
 * the whole drawing conceit.
 *
 * That principle was being honoured for the *number* and quietly broken for the
 * *ordering* — five call sites each re-implemented `sort by date descending`,
 * which is five chances to disagree. It duly did: revisions 03 and 04 were
 * issued on the same day, the date comparison tied, and the resolution of that
 * tie depended on whatever order the content loader happened to return. The
 * footer showed 03 while /changelog listed 04 above it.
 *
 * Sorting by revision number fixes it properly rather than by nudging a date.
 * A drawing revision is monotonic by definition — that is what makes it a
 * revision and not a timestamp — so the number is the primary key and the date
 * is descriptive. The schema pins `revision` to exactly two digits, so a plain
 * string comparison on zero-padded values is a correct numeric ordering.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type Revision = CollectionEntry<'changelog'>;

/** Every revision, newest first. */
export async function revisions(): Promise<Revision[]> {
  return (await getCollection('changelog')).sort((a, b) =>
    b.data.revision.localeCompare(a.data.revision),
  );
}

/** The newest revision entry, or undefined on an empty changelog. */
export async function currentRevision(): Promise<Revision | undefined> {
  return (await revisions())[0];
}

/** The newest revision number, falling back to '01' before the first entry. */
export async function currentRevisionNumber(): Promise<string> {
  return (await currentRevision())?.data.revision ?? '01';
}
