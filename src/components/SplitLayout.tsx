import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import Footer from '@/components/Footer';
import HalftonePortrait from '@/components/HalftonePortrait';
import Navbar from '@/components/Navbar';
import { AUTHOR } from '@/lib/site';

/** Fixed panel with the name and portrait on the left, page content on the right. */
export default function SplitLayout({
  children,
  isHome = false,
}: {
  children: React.ReactNode;
  isHome?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const links = [
    { title: 'GitHub', url: 'https://github.com/j1-dev' },
    { title: 'LinkedIn', url: 'https://linkedin.com/in/juan-garcia-marin' },
    { title: 'CV', url: locale === 'es' ? '/esp_v3.pdf' : '/eng_v3.pdf' },
  ];
  const nameClass =
    'block font-display text-[clamp(2.75rem,6.6vw,7.25rem)] leading-[0.95] tracking-tight';

  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Fixed panel, in the opposite color of the page */}
      <header className="inverted relative overflow-hidden bg-background text-foreground lg:sticky lg:top-0 lg:h-dvh">
        <div className="relative z-10 px-gutter pt-6">
          {isHome ? (
            <h1 className={nameClass}>{AUTHOR}</h1>
          ) : (
            <Link href="/" className={nameClass}>
              {AUTHOR}
            </Link>
          )}
          <p className="mt-4 max-w-[34ch]">{t('intro')}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {links.map(({ title, url }) => (
              <a
                key={title}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-1 underline-offset-4 hover:text-accent">
                {title}
              </a>
            ))}
          </div>
        </div>
        <HalftonePortrait
          src="/me-cutout.webp"
          alt={t('portraitAlt')}
          className={`mx-auto w-full max-lg:-mt-[8vw] lg:absolute lg:bottom-0 lg:left-1/2 lg:w-[min(100%,68vh)] lg:-translate-x-1/2 ${
            isHome ? '' : 'max-lg:hidden'
          }`}
        />
        {!isHome && <div className="h-7 lg:hidden" />}
      </header>

      {/* On small screens this wrapper dissolves so the navbar can go first */}
      <div className="max-lg:contents">
        <Navbar className="max-lg:order-first" />
        <main>
          {children}
          <Footer />
        </main>
      </div>
    </div>
  );
}
