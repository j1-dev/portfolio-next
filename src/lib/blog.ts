import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');
const LOCALES = ['en', 'es'];
const SHOW_DRAFTS = process.env.NODE_ENV !== 'production';

export interface Post {
  slug: string;
  /** Language the post is written in, which may not be the one requested. */
  locale: string;
  title: string;
  description: string;
  date: Date;
  draft: boolean;
  content: string;
}

async function readPost(slug: string, locale: string): Promise<Post | null> {
  const file = path.join(BLOG_DIR, slug, `${locale}.md`);
  let source: string;
  try {
    source = await fs.readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }

  const { data, content } = matter(source);
  const date = new Date(data.date);
  if (!data.title || !data.date || Number.isNaN(date.getTime())) {
    throw new Error(`${slug}/${locale}.md needs a "title" and a valid "date"`);
  }

  return {
    slug,
    locale,
    title: String(data.title),
    description: String(data.description ?? ''),
    date,
    draft: data.draft === true,
    content,
  };
}

/** Newest first. Drafts are only included in development. */
export async function getPosts(locale: string): Promise<Post[]> {
  const entries = await fs
    .readdir(BLOG_DIR, { withFileTypes: true })
    .catch(() => []);
  const order = [locale, ...LOCALES.filter((l) => l !== locale)];

  const posts = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async ({ name }) => {
        for (const candidate of order) {
          const post = await readPost(name, candidate);
          if (post && (SHOW_DRAFTS || !post.draft)) return post;
        }
        return null;
      })
  );

  return posts
    .filter((post) => post !== null)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export async function getPost(slug: string, locale: string) {
  // Looking the slug up in the list keeps URLs from reaching other files
  return (await getPosts(locale)).find((post) => post.slug === slug) ?? null;
}
