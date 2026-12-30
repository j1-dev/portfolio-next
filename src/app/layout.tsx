import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import localFont from 'next/font/local';
import { ThemeProvider } from 'next-themes';
import './globals.css';

export const metadata = {
  title: "J1's portfolio",
};

const typori = localFont({
  src: '../../public/font/Typori-Regular.ttf',
  variable: '--font-typori',
});

const dmMono = localFont({
  src: '../../public/font/DMMono/DMMono-Regular.ttf',
  variable: '--font-dm-mono',
  preload: false,
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${typori.variable} ${dmMono.variable}`}
      suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NextIntlClientProvider>{children}</NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
