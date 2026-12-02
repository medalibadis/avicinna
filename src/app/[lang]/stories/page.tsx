import { permanentRedirect } from 'next/navigation';
import { getLocalizedPath, isValidLocale } from '@/lib/i18nRoutes';

export default async function StoriesRedirectPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isValidLocale(lang) ? lang : 'ar';
  permanentRedirect(getLocalizedPath('/patient-stories', locale));
}
