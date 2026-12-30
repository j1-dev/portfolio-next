import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // Posts are read from disk at request time, so ship them with the server
  outputFileTracingIncludes: {
    '/blog': ['./content/blog/**/*'],
    '/blog/*': ['./content/blog/**/*'],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
