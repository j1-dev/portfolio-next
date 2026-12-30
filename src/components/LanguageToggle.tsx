'use client';

import { useLocale } from 'next-intl';

const LOCALES = ['en', 'es'] as const;

export default function LanguageToggle() {
  const locale = useLocale();

  const switchLocale = (newLocale: (typeof LOCALES)[number]) => {
    document.cookie = `locale=${newLocale}; path=/; max-age=31536000`;
    const { pathname, search } = window.location;
    window.history.replaceState(null, '', pathname + search);
    window.location.reload();
  };

  return (
    <div className="flex">
      {LOCALES.map((loc) => (
        <button
          key={loc}
          onClick={() => switchLocale(loc)}
          className={`cursor-pointer px-2 py-1 ${
            locale === loc
              ? 'bg-foreground text-background'
              : 'hover:text-accent'
          }`}
          aria-pressed={locale === loc}>
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
