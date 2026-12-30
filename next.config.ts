import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // Posts are read from disk at request time, so ship them with the server
  outputFileTracingIncludes: {
    '/blog': ['./public/blog/**/*.md'],
    '/blog/*': ['./public/blog/**/*.md'],
  },
  // Everything in public/ is downloadable. Send raw Markdown to its page, so
  // drafts don't show up on the live site.
  redirects: async () => [
    {
      source: '/blog/:slug/:file(.*\\.md)',
      destination: '/blog/:slug',
      permanent: false,
    },
  ],
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
