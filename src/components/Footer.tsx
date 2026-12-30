import { useTranslations } from 'next-intl';
import { AUTHOR } from '@/lib/site';

export default function Footer() {
  const t = useTranslations();
  return (
    <footer className="px-gutter py-6 text-[15px] text-muted-foreground">
      {t('footerText', { author: AUTHOR })}
    </footer>
  );
}
