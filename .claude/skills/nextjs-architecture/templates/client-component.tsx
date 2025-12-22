/* eslint-disable @typescript-eslint/no-empty-object-type */
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';

type ComponentNameProps = {
  // Add typed props coming from the server component
  // initialData?: DataType;
};

export function ComponentName({ /* props */ }: ComponentNameProps) {
  // Access translations - use the same namespace pattern as server components
  const t = useTranslations('Namespace.section');
  
  // For programmatic navigation, use the localized router
  const router = useRouter();

  // Client-side state
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async () => {
    setIsLoading(true);
    try {
      // Perform action...
      router.push('/destination');
      router.refresh(); // Revalidate server data
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">
          {t('title')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('description')}
        </p>
      </header>

      <button
        type="button"
        onClick={handleAction}
        disabled={isLoading}
        className="rounded-md border px-3 py-2 text-sm"
      >
        {isLoading ? t('loading') : t('action')}
      </button>
    </section>
  );
}
