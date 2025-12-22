// Server component layout – no "use client" here.
// Root locale layout provides NextIntlClientProvider for client components.

import type { ReactNode } from 'react';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import '@/styles/globals.css';

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

// Required for static rendering with i18n
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  // Validate locale
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  // Get messages for client components
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <NextIntlClientProvider messages={messages}>
          <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4">
            <header className="flex items-center justify-between py-4">
              <div className="text-lg font-semibold">Event Coordinator</div>
              {/* Add LanguageSwitcher component here */}
            </header>

            <main className="flex-1 py-6">{children}</main>

            <footer className="py-4 text-center text-sm text-muted-foreground">
              {/* Footer content */}
            </footer>
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
