// Server component page template – do NOT add "use client" here.
// All pages must be under the [locale] segment for i18n support.

import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { routing } from '@/i18n/routing';

// Required for static rendering with i18n
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Generate localized metadata
type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.pageName' });

  return {
    title: t('title'),
    description: t('description'),
  };
}

export default function Page({ params }: Props) {
  // Extract locale from params
  const { locale } = use(params);
  
  // REQUIRED: Enable static rendering for this page
  setRequestLocale(locale);

  // Access translations with namespace
  const t = useTranslations('PageNamespace');

  // Example: Server-side data fetching
  // const data = await db.model.findMany({ ... });

  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
      
      {/* Pass data to client components as props */}
      {/* <ClientComponent data={data} /> */}
    </div>
  );
}
