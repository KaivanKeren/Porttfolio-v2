
import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().max(28),
    tagline: z.string().max(90),
    problem: z.string().max(180),
    year: z.number().int().min(2020),
    role: z.string().max(40),
    stack: z.array(z.string()).min(2).max(6),
    featured: z.boolean().default(false),
    order: z.number().default(99),

    metric: z.string().max(48).optional(),

    mockup: z.string(),
  }),
});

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
    result: z.string().max(40).optional(),
    note: z.string().max(90).optional(),
  }),
});

const education = defineCollection({
  loader: file('src/content/data/education.json'),
  schema: z.object({
    institution: z.string(),
    program: z.string(),
    period: z.string(),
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

const register = defineCollection({
  loader: file('src/content/data/register.json'),
  schema: z.object({
    name: z.string().max(40),
    year: z.number().int().min(2020),
    clause: z.string().max(110),
    stack: z.array(z.string()).max(5),
    href: z.string().url().optional(),
  }),
});

const recognition = defineCollection({
  loader: file('src/content/data/recognition.json'),
  schema: z.object({
    title: z.string().max(60),
    issuer: z.string().max(60),

    year: z.number().int().min(2020).nullish(),
    kind: z.string().max(30),
    detail: z.string().max(180),
    tags: z.array(z.string()).max(5).default([]),
    metric: z.string().max(48).optional(),
    /** Slug of the project this recognition belongs to, when there is one. */
    project: z.string().optional(),
    order: z.number().default(99),

    document: z.string().nullish(),
    documentType: z.enum(['pdf', 'image', 'drive']).default('pdf'),

    featured: z.boolean().default(false),
  }),
});

export const collections = {
  projects,
  credentials,
  education,
  experience,
  recognition,
  register,
};
