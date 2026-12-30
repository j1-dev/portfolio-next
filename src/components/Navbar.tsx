import Link from 'next/link';
import { useTranslations } from 'next-intl';
import LanguageToggle from './LanguageToggle';
import { ThemeSwitcher } from './ThemeSwitcher';

const Navbar = ({ className = '' }: { className?: string }) => {
  const t = useTranslations();
  const links = [
    { href: '/#experiencia', label: t('experience') },
    { href: '/#proyectos', label: t('projects') },
    { href: '/#contacto', label: t('contact') },
    { href: '/blog', label: t('blog') },
  ];

  return (
    <nav
      className={`sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b-2 border-foreground bg-background px-gutter py-3 ${className}`}>
      <div className="flex flex-wrap gap-x-5">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} className="hover:text-accent">
            {label}
          </Link>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <ThemeSwitcher />
        <LanguageToggle />
      </div>
    </nav>
  );
};

export default Navbar;
