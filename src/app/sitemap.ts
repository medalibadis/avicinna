import { MetadataRoute } from 'next';
import { getSitemapEntities } from '@/lib/cmsStore';
import {
  DEFAULT_ENTITY_UPDATED_AT,
  SUPPORTED_LOCALES,
  getLocalizedEntityPath,
  getLocalizedPath,
  getPublicBaseUrl,
  parseRealDate,
} from '@/lib/i18nRoutes';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicBaseUrl();
  const entities = getSitemapEntities();
  const routes: MetadataRoute.Sitemap = [];

  const staticPaths: Array<{
    path: string;
    changeFrequency: 'weekly' | 'monthly';
    priority: number;
  }> = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/treatments', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/doctors', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/hospitals', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/patient-stories', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/blog', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  ];

  const staticLastMod = parseRealDate(DEFAULT_ENTITY_UPDATED_AT);

  // 1. Static localized pages across AR (root), FR (/fr/...), EN (/en/...), RU (/ru/...)
  for (const item of staticPaths) {
    const languages = {
      ar: `${baseUrl}${getLocalizedPath(item.path, 'ar')}`,
      fr: `${baseUrl}${getLocalizedPath(item.path, 'fr')}`,
      en: `${baseUrl}${getLocalizedPath(item.path, 'en')}`,
      ru: `${baseUrl}${getLocalizedPath(item.path, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedPath(item.path, 'ar')}`,
    };
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: staticLastMod,
        changeFrequency: item.changeFrequency,
        priority: locale === 'ar' ? item.priority : Math.max(0.5, item.priority - 0.05),
        alternates: { languages },
      });
    }
  }

  // 2. Treatments
  for (const t of entities.treatments) {
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('treatments', t, 'ar')}`,
      fr: `${baseUrl}${getLocalizedEntityPath('treatments', t, 'fr')}`,
      en: `${baseUrl}${getLocalizedEntityPath('treatments', t, 'en')}`,
      ru: `${baseUrl}${getLocalizedEntityPath('treatments', t, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('treatments', t, 'ar')}`,
    };
    const lastMod = parseRealDate(t.updatedAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'weekly',
        priority: 0.85,
        alternates: { languages },
      });
    }
  }

  // 3. ALL Doctors (including isHidden doctors so Google indexes every profile)
  for (const d of entities.doctors) {
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('doctors', d, 'ar')}`,
      fr: `${baseUrl}${getLocalizedEntityPath('doctors', d, 'fr')}`,
      en: `${baseUrl}${getLocalizedEntityPath('doctors', d, 'en')}`,
      ru: `${baseUrl}${getLocalizedEntityPath('doctors', d, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('doctors', d, 'ar')}`,
    };
    const lastMod = parseRealDate(d.updatedAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'monthly',
        priority: d.isHidden ? 0.65 : 0.8,
        alternates: { languages },
      });
    }
  }

  // 4. Hospitals
  for (const h of entities.hospitals) {
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('hospitals', h, 'ar')}`,
      fr: `${baseUrl}${getLocalizedEntityPath('hospitals', h, 'fr')}`,
      en: `${baseUrl}${getLocalizedEntityPath('hospitals', h, 'en')}`,
      ru: `${baseUrl}${getLocalizedEntityPath('hospitals', h, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('hospitals', h, 'ar')}`,
    };
    const lastMod = parseRealDate(h.updatedAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: { languages },
      });
    }
  }

  // 5. Hospital x Specialty pages (/hospitals/[hospital]/[specialty])
  for (const pair of entities.hospitalSpecialties) {
    const hospRef = { slug: pair.hospitalSlug, slugs: pair.hospitalSlugs, id: pair.hospitalId };
    const specEncoded = encodeURIComponent(pair.specialtySlug);
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('hospitals', hospRef, 'ar')}/${specEncoded}`,
      fr: `${baseUrl}${getLocalizedEntityPath('hospitals', hospRef, 'fr')}/${specEncoded}`,
      en: `${baseUrl}${getLocalizedEntityPath('hospitals', hospRef, 'en')}/${specEncoded}`,
      ru: `${baseUrl}${getLocalizedEntityPath('hospitals', hospRef, 'ru')}/${specEncoded}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('hospitals', hospRef, 'ar')}/${specEncoded}`,
    };
    const lastMod = parseRealDate(pair.updatedAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'weekly',
        priority: 0.75,
        alternates: { languages },
      });
    }
  }

  // 6. Patient Stories
  for (const s of entities.stories) {
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('patient-stories', s, 'ar')}`,
      fr: `${baseUrl}${getLocalizedEntityPath('patient-stories', s, 'fr')}`,
      en: `${baseUrl}${getLocalizedEntityPath('patient-stories', s, 'en')}`,
      ru: `${baseUrl}${getLocalizedEntityPath('patient-stories', s, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('patient-stories', s, 'ar')}`,
    };
    const lastMod = parseRealDate(s.updatedAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'monthly',
        priority: 0.75,
        alternates: { languages },
      });
    }
  }

  // 7. Medical Blog Articles
  for (const art of entities.articles) {
    const languages = {
      ar: `${baseUrl}${getLocalizedEntityPath('blog', art, 'ar')}`,
      fr: `${baseUrl}${getLocalizedEntityPath('blog', art, 'fr')}`,
      en: `${baseUrl}${getLocalizedEntityPath('blog', art, 'en')}`,
      ru: `${baseUrl}${getLocalizedEntityPath('blog', art, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedEntityPath('blog', art, 'ar')}`,
    };
    const lastMod = parseRealDate(
      art.updatedAt || art.updatedDate || art.publishedDate,
      DEFAULT_ENTITY_UPDATED_AT
    );
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: { languages },
      });
    }
  }

  // 8. Published CMS Pages (/privacy, /terms, custom pages)
  for (const page of entities.pages) {
    const getPageSlug = (loc: 'ar' | 'fr' | 'en' | 'ru') => page.slugs?.[loc]?.trim() || page.slug;
    const languages = {
      ar: `${baseUrl}${getLocalizedPath(`/${getPageSlug('ar')}`, 'ar')}`,
      fr: `${baseUrl}${getLocalizedPath(`/${getPageSlug('fr')}`, 'fr')}`,
      en: `${baseUrl}${getLocalizedPath(`/${getPageSlug('en')}`, 'en')}`,
      ru: `${baseUrl}${getLocalizedPath(`/${getPageSlug('ru')}`, 'ru')}`,
      'x-default': `${baseUrl}${getLocalizedPath(`/${getPageSlug('ar')}`, 'ar')}`,
    };
    const lastMod = parseRealDate(page.updatedAt || page.createdAt, DEFAULT_ENTITY_UPDATED_AT);
    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: languages[locale],
        lastModified: lastMod,
        changeFrequency: 'monthly',
        priority: 0.5,
        alternates: { languages },
      });
    }
  }

  return routes;
}
