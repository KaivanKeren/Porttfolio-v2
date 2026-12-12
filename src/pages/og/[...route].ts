
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { renderOg } from '../../lib/build/og.ts';
import { profile } from '../../lib/data/profile.ts';

interface OgTarget {
  key: string;
  title: string;
  kicker?: string;
}

async function targets(): Promise<OgTarget[]> {
  const projects = await getCollection('projects');

  return [
    { key: 'index', title: profile.name, kicker: profile.role },
    { key: 'work', title: 'Work', kicker: 'Case studies' },
    { key: 'cv', title: 'CV', kicker: profile.discipline },
    { key: '404', title: 'Page not found', kicker: profile.domain },
    ...projects.map((entry) => ({
      key: `work/${entry.id}`,
      title: entry.data.title,
      kicker: entry.data.role,
    })),
  ];
}

export async function getStaticPaths() {
  return (await targets()).map((target) => ({
    params: { route: `${target.key}.png` },
    props: { title: target.title, kicker: target.kicker },
  }));
}

interface Props {
  title: string;
  kicker?: string;
}

export async function GET(context: APIContext): Promise<Response> {
  const { title, kicker } = context.props as Props;
  const png = await renderOg(title, kicker);

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
