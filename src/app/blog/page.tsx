import Link from 'next/link';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import SplitLayout from '@/components/SplitLayout';
import { getPosts } from '@/lib/blog';
import { AUTHOR, headingClass, sectionClass } from '@/lib/site';

export const metadata = { title: `Blog | ${AUTHOR}` };

export default async function BlogPage() {
  const [t, format, locale] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getLocale(),
  ]);
  const posts = await getPosts(locale);

  return (
    <SplitLayout>
      <section className={sectionClass}>
        <h1 className={headingClass}>{t('blog')}</h1>
        {posts.length === 0 && <p>{t('noPosts')}</p>}
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group grid gap-x-5 gap-y-2 border-t border-foreground py-6 sm:grid-cols-[9.5rem_1fr]">
            <p className="pt-1 text-[15px] text-muted-foreground">
              {format.dateTime(post.date, {
                dateStyle: 'medium',
                timeZone: 'UTC',
              })}
              {post.draft && (
                <span className="block text-accent">{t('draft')}</span>
              )}
            </p>
            <div lang={post.locale}>
              <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.375rem)] leading-tight group-hover:text-accent">
                {post.title}
              </h2>
              <p className="mt-2 max-w-[62ch]">{post.description}</p>
            </div>
          </Link>
        ))}
      </section>
    </SplitLayout>
  );
}
