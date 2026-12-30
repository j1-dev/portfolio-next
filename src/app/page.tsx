'use client';

import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';
import HalftonePortrait from '@/components/HalftonePortrait';
import Navbar from '@/components/Navbar';

interface Project {
  title: string;
  desc: string;
  pic_url: string;
  url: string;
}

interface Role {
  title: string;
  period: string;
  current?: boolean;
  desc: string;
  skills: string[];
}

interface Job {
  company: string;
  type: string;
  location: string;
  roles: Role[];
}

const AUTHOR = 'Juan García Marín';

const sectionClass =
  'scroll-mt-24 border-b-2 border-foreground px-gutter pt-7 pb-16 lg:scroll-mt-14';
const headingClass =
  'mb-9 font-display text-[clamp(2.125rem,4vw,3.75rem)] leading-none tracking-tight';
const fieldClass =
  'w-full border-b-2 border-foreground bg-transparent py-2 text-xl placeholder:text-muted-foreground focus:border-accent focus:outline-none';

export default function PortfolioPage() {
  const t = useTranslations();
  const locale = useLocale();
  const links = [
    { title: 'GitHub', url: 'https://github.com/j1-dev' },
    { title: 'LinkedIn', url: 'https://linkedin.com/in/juan-garcia-marin' },
    { title: 'CV', url: locale === 'es' ? '/esp_v3.pdf' : '/eng_v3.pdf' },
  ];

  // Load translated lists or fall back
  const projectList: Project[] = t.raw('projectList') || [];
  const experienceList: Job[] = t.raw('experienceList') || [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData) as Record<string, string>;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (json.success) {
        alert('Message sent!');
        form.reset();
      } else {
        alert('Error: ' + json.error);
      }
    } catch {
      alert('Error sending message');
    }
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Fixed panel, in the opposite color of the page */}
      <header className="inverted relative overflow-hidden bg-background text-foreground lg:sticky lg:top-0 lg:h-dvh">
        <div className="relative z-10 px-gutter pt-6">
          <h1 className="font-display text-[clamp(2.75rem,6.6vw,7.25rem)] leading-[0.95] tracking-tight">
            {AUTHOR}
          </h1>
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
          className="mx-auto w-full max-lg:-mt-[8vw] lg:absolute lg:bottom-0 lg:left-1/2 lg:w-[min(100%,68vh)] lg:-translate-x-1/2"
        />
      </header>

      {/* On small screens this wrapper dissolves so the navbar can go first */}
      <div className="max-lg:contents">
        <Navbar className="max-lg:order-first" />

        <main>
          <section id="experiencia" className={sectionClass}>
            <h2 className={headingClass}>{t('experience')}</h2>
            <div className="space-y-9">
              {experienceList.flatMap((job) =>
                job.roles.map((role) => (
                  <article
                    key={job.company + role.title}
                    className="grid gap-x-5 gap-y-2 sm:grid-cols-[9.5rem_1fr]">
                    <p
                      className={`pt-0.5 text-[15px] ${
                        role.current ? 'text-accent' : 'text-muted-foreground'
                      }`}>
                      {role.period}
                    </p>
                    <div>
                      <h3 className="font-display text-[1.625rem] leading-none">
                        {job.company}
                        <br />
                        {role.title}
                      </h3>
                      <p className="mt-2 text-[15px] text-muted-foreground">
                        {job.type}, {job.location}
                      </p>
                      <p className="mt-2 max-w-[62ch]">{role.desc}</p>
                      <p className="mt-2 text-muted-foreground">
                        {role.skills.join(', ')}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <section id="proyectos" className={sectionClass}>
            <h2 className={headingClass}>{t('projects')}</h2>
            {projectList.map((p) => (
              <a
                key={p.title}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid items-end gap-5 border-t border-foreground py-5 sm:grid-cols-2">
                <div className="max-sm:order-last">
                  <h3 className="mb-2.5 font-display text-[clamp(1.5rem,2.6vw,2.375rem)] leading-none group-hover:text-accent">
                    {p.title}
                  </h3>
                  <p>{p.desc}</p>
                </div>
                <div className="relative aspect-4/3 overflow-hidden border border-foreground bg-black">
                  <Image
                    src={p.pic_url}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 27vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-top contrast-115 grayscale transition-[filter] duration-200 group-hover:contrast-100 group-hover:grayscale-0 group-focus-visible:grayscale-0"
                  />
                </div>
              </a>
            ))}
          </section>

          <section id="contacto" className={sectionClass}>
            <h2 className={headingClass}>{t('getInTouch')}</h2>
            <p className="mb-8 max-w-[62ch]">{t('discuss')}</p>
            <form onSubmit={handleSubmit} className="space-y-7">
              <label className="block text-[15px]">
                {t('name')}
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  className={fieldClass}
                  placeholder={t('fullName')}
                />
              </label>
              <label className="block text-[15px]">
                {t('message')}
                <textarea
                  name="message"
                  rows={4}
                  maxLength={1000}
                  required
                  className={`${fieldClass} block resize-y`}
                  placeholder={t('tellMe')}
                />
              </label>
              <button
                type="submit"
                className="cursor-pointer bg-foreground px-7 py-4 font-display text-xl text-background hover:bg-accent">
                {t('sendMessage')}
              </button>
            </form>
          </section>

          <footer className="px-gutter py-6 text-[15px] text-muted-foreground">
            {t('footerText', { author: AUTHOR })}
          </footer>
        </main>
      </div>
    </div>
  );
}
