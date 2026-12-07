/**
 * Collection schemas — docs/CONTENT.md §1.
 * Astro 7 requires this exact path; src/content/config.ts raises
 * LegacyContentConfigError.
 *
 * The build fails on invalid frontmatter, and that is the point: a project
 * without the fields its page needs cannot reach the site by accident.
 */
import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

/* ── projects ──────────────────────────────────────────────────────────────
   Case studies. Each project page is deliberately simple: a screenshot of
   the finished interface (the `mockup` field), the MDX body as the detailed
   explanation, and the stack. The index and /work rows read `tagline`,
   `problem`, `metric` and `year`; the OG cards read `role`. */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().max(28),
    tagline: z.string().max(90), // the one line on the index row
    problem: z.string().max(180), // one sentence, used on the index row and the page description
    year: z.number().int().min(2020),
    role: z.string().max(40), // "Architecture, backend, deployment"; the OG-card kicker
    stack: z.array(z.string()).min(2).max(6),
    featured: z.boolean().default(false), // appears on /
    order: z.number().default(99), // controls order on /

    /* REVISION-01 A3 — one short fact with a number in it, shown in the
       expanded index row. Optional, because a project with no honest number
       is better with no metric than with an invented one. */
    metric: z.string().max(48).optional(),

    /* The mockup — a screenshot of the interface as it ships. A URL under
       public/mockups/, e.g. `/mockups/lokakasir.png`; drop the file in next to
       the filename and reference it here. Nothing is generated from it. */
    mockup: z.string(),
  }),
});

/* ── the CV register ───────────────────────────────────────────────────────
   REVISION-02 §2. Flat records, not documents: one JSON file per group rather
   than one MDX file per certificate. */
const credentials = defineCollection({
  loader: file('src/content/data/credentials.json'),
  schema: z.object({
    title: z.string().max(70),
    issuer: z.string().max(40),
    kind: z.enum(['certification', 'course', 'competition', 'award']),
    issued: z.coerce.date(),
    expires: z.coerce.date().optional(),
    credentialId: z.string().optional(),
    verifyUrl: z.string().url().optional(),
    result: z.string().max(40).optional(), // competitions only: "Finalist", "2nd place"
    note: z.string().max(90).optional(), // one line — what it actually covered
  }),
});

const education = defineCollection({
  loader: file('src/content/data/education.json'),
  schema: z.object({
    institution: z.string(),
    program: z.string(),
    period: z.string(), // "2023 – present"
    status: z.enum(['in progress', 'completed']),
    focus: z.string().max(90).optional(),
    note: z.string().max(140).optional(),
  }),
});

const experience = defineCollection({
  loader: file('src/content/data/experience.json'),
  schema: z.object({
    role: z.string(),
    organisation: z.string(),
    period: z.string(),
    kind: z.enum(['work', 'internship', 'freelance', 'organisation', 'teaching', 'part-time']),
    summary: z.string().max(180),
    stack: z.array(z.string()).max(5).optional(),
    order: z.number().default(99),
  }),
});

/* ── the /work register tier ───────────────────────────────────────────────
   REVISION-02 §4.3. Projects that are real but cannot support a decision log:
   one ruled line each, no page, no expansion. Being honest about which
   projects are deep and which are simply real is the entire point. */
const register = defineCollection({
  loader: file('src/content/data/register.json'),
  schema: z.object({
    name: z.string().max(40),
    year: z.number().int().min(2020),
    clause: z.string().max(110), // one clause, not a sentence
    stack: z.array(z.string()).max(5),
    href: z.string().url().optional(),
  }),
});

/* ── homepage recognition register ──────────────────────────────────────────
   Placeholder rows for the / recognition section. The shape mirrors the
   project rows so the two registers can share one component; replace the
   entries in src/content/data/recognition.json with real facts, then update
   their Indonesian counterparts in src/lib/translations.ts. */
const recognition = defineCollection({
  loader: file('src/content/data/recognition.json'),
  schema: z.object({
    title: z.string().max(60),
    issuer: z.string().max(60),
    /* Certificates carry no year — null is a real value here, not a gap. */
    year: z.number().int().min(2020).nullish(),
    kind: z.string().max(30),
    detail: z.string().max(180),
    tags: z.array(z.string()).max(5).default([]),
    metric: z.string().max(48).optional(),
    order: z.number().default(99),

    /* A preview route exists only for entries with a document. Without one,
       the homepage row falls back to /cv rather than promising a dead link. */
    document: z.string().nullish(),
    documentType: z.enum(['pdf', 'image', 'drive']).default('pdf'),

    /* Only featured entries appear on the front page (three at most). The
       full register lives at /recognition, as it does for projects at /work. */
    featured: z.boolean().default(false),
  }),
});

/* A site changelog was removed in the content refactor: a revision history of
   one's own portfolio is inside-baseball, and it made the footer of every page
   advertise a page about the site rather than about the work. */

export const collections = {
  projects,
  credentials,
  education,
  experience,
  recognition,
  register,
};
