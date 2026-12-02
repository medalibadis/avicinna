import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireApiAuth } from '@/lib/serverAuth';
import {
  appendActivityLog,
  getPublicTrackingConfig,
  readCmsStore,
  readLiteCmsState,
  writePartialCmsState,
} from '@/lib/cmsStore';
import { getClientIp } from '@/lib/rateLimit';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAdmin = url.searchParams.get('admin') === 'true';
  const includeFullDoctors = url.searchParams.get('full') === 'true';
  const lite = url.searchParams.get('lite') === 'true' || !includeFullDoctors;

  if (includeAdmin) {
    const auth = await requireApiAuth(request);
    if (!auth.ok) return auth.response;

    const store = includeFullDoctors ? readCmsStore() : readLiteCmsState();
    const isAdmin = auth.session.role === 'admin';
    return NextResponse.json(
      {
        sections: store.sections,
        settings: isAdmin
          ? store.settings
          : {
              ...store.settings,
              tracking: getPublicTrackingConfig(),
              notifications: undefined,
            },
        doctors: includeFullDoctors ? store.doctors : [],
        doctorCount: 'doctorCount' in store ? store.doctorCount : store.doctors.length,
        hospitals: store.hospitals,
        treatments: store.treatments,
        stories: store.stories,
        articles: store.articles,
        pages: store.pages,
        redirects: auth.session.role === 'coordinator' ? [] : store.redirects,
        media: auth.session.role === 'coordinator' ? [] : store.media,
        socialVideos: store.socialVideos,
        inquiries: auth.session.role === 'editor' ? [] : store.inquiries,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const store = lite ? readLiteCmsState() : readCmsStore();
  return NextResponse.json(
    {
      sections: store.sections,
      doctors: includeFullDoctors ? store.doctors : [],
      doctorCount: 'doctorCount' in store ? store.doctorCount : store.doctors.length,
      hospitals: store.hospitals,
      treatments: store.treatments,
      stories: store.stories,
      articles: store.articles,
      pages: store.pages.filter((p) => p.status === 'published'),
      socialVideos: store.socialVideos,
      publicSettings: {
        contact: store.settings.contact,
        sectionsVisibility: store.settings.sectionsVisibility,
        tracking: getPublicTrackingConfig(),
      },
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    }
  );
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const clientIp = getClientIp(request);

  try {
    const body = await request.json();
    const { entityType, data } = body as { entityType: string; data: unknown };

    if (!entityType || data === undefined) {
      return NextResponse.json({ error: 'entityType and data are required' }, { status: 400 });
    }

    if (entityType === 'settings' && auth.session.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only administrators can modify platform settings' },
        { status: 403 }
      );
    }

    const now = new Date().toISOString();
    const current = readLiteCmsState();

    switch (entityType) {
      case 'sections':
        writePartialCmsState({ sections: data as typeof current.sections });
        break;
      case 'settings':
        writePartialCmsState({
          settings: {
            ...current.settings,
            ...(data as Partial<typeof current.settings>),
          },
        });
        break;
      case 'doctors':
        if (Array.isArray(data)) {
          writePartialCmsState({
            doctors: data.map((d) => ({ ...d, updatedAt: d.updatedAt || now })),
          });
        }
        break;
      case 'hospitals':
        if (Array.isArray(data)) {
          writePartialCmsState({
            hospitals: data.map((h) => ({ ...h, updatedAt: h.updatedAt || now })),
          });
        }
        break;
      case 'treatments':
        if (Array.isArray(data)) {
          writePartialCmsState({
            treatments: data.map((t) => ({ ...t, updatedAt: t.updatedAt || now })),
          });
        }
        break;
      case 'stories':
        if (Array.isArray(data)) {
          writePartialCmsState({
            stories: data.map((s) => ({ ...s, updatedAt: s.updatedAt || now })),
          });
        }
        break;
      case 'articles':
        if (Array.isArray(data)) {
          writePartialCmsState({
            articles: data.map((a) => ({ ...a, updatedAt: a.updatedAt || now })),
          });
        }
        break;
      case 'pages':
        if (Array.isArray(data)) {
          writePartialCmsState({
            pages: data.map((p) => ({ ...p, updatedAt: p.updatedAt || now })),
          });
        }
        break;
      case 'socialVideos':
        if (Array.isArray(data)) {
          writePartialCmsState({ socialVideos: data });
        }
        break;
      case 'redirects':
        if (Array.isArray(data)) {
          writePartialCmsState({ redirects: data });
        }
        break;
      case 'media':
        if (Array.isArray(data)) {
          writePartialCmsState({ media: data });
        }
        break;
      default:
        break;
    }

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: `cms_update_${entityType}`,
      targetType: entityType,
      details: `Updated ${entityType} via admin panel`,
      ipAddress: clientIp,
    });

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/sitemap.xml');
    } catch {
      // ignore if outside request revalidation context
    }

    return NextResponse.json({ success: true, updatedAt: now });
  } catch (err) {
    console.error('[api/cms POST]:', err);
    return NextResponse.json({ error: 'Failed to persist CMS update' }, { status: 500 });
  }
}
