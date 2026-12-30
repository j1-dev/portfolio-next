import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { getPost } from '@/lib/blog';
import { AUTHOR } from '@/lib/site';

const columnClass = 'mx-auto max-w-[44rem]';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug, await getLocale());
  if (!post) return {};
  return {
    title: `${post.title} | ${AUTHOR}`,
    description: post.description,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      publishedTime: post.date.toISOString(),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [t, format, locale] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getLocale(),
  ]);
  const post = await getPost(slug, locale);
  if (!post) notFound();

  return (
    <>
      <Navbar />
      <main>
        <article lang={post.locale}>
          <header className="inverted bg-background px-gutter pt-14 pb-14 text-foreground">
            <div className={columnClass}>
              <p lang={locale} className="text-[15px] text-muted-foreground">
                {format.dateTime(post.date, {
                  dateStyle: 'long',
                  timeZone: 'UTC',
                })}
                {post.draft && (
                  <span className="ml-4 text-accent">{t('draft')}</span>
                )}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-none tracking-tight text-balance">
                {post.title}
              </h1>
              {post.description && (
                <p className="mt-6 text-xl">{post.description}</p>
              )}
            </div>
          </header>
          <div className="px-gutter py-14">
            <div className={columnClass}>
              {post.locale !== locale && (
                <p lang={locale} className="mb-8 text-muted-foreground">
                  {t('otherLanguage')}
                </p>
              )}
              <div className="post">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    pre: ({ children }) => (
                      <pre className="inverted">{children}</pre>
                    ),
                    table: ({ children }) => (
                      <div className="overflow-x-auto">
                        <table>{children}</table>
                      </div>
                    ),
                  }}>
                  {post.content}
                </Markdown>
              </div>
              <Link
                href="/blog"
                lang={locale}
                className="mt-14 inline-block underline decoration-1 underline-offset-4 hover:text-accent">
                {t('allPosts')}
              </Link>
            </div>
          </div>
        </article>
        <div className="border-t-2 border-foreground">
          <Footer />
        </div>
      </main>
    </>
  );
}
