import { permanentRedirect } from 'next/navigation';
import { getLocalizedPath, isValidLocale } from '@/lib/i18nRoutes';

export default async function StorySlugRedirectPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale = isValidLocale(lang) ? lang : 'ar';
  permanentRedirect(
    getLocalizedPath(`/patient-stories/${encodeURIComponent(decodeURIComponent(slug))}`, locale)
  );
}
