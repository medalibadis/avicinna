import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireApiAuth, verifySessionFromRequest } from '@/lib/serverAuth';
import {
  appendActivityLog,
  bulkSetDoctorsHidden,
  getDoctorFacets,
  queryDoctors,
  upsertSingleDoctor,
} from '@/lib/cmsStore';
import { getClientIp } from '@/lib/rateLimit';
import type { Doctor } from '@/data/doctors';

function slugifyDoctor(input: string): string {
  return (input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const page = Number(url.searchParams.get('page') || '1') || 1;
    const limit = Number(url.searchParams.get('limit') || '24') || 24;
    const hospital = url.searchParams.get('hospital') || undefined;
    const specialty = url.searchParams.get('specialty') || undefined;
    const search = url.searchParams.get('search') || undefined;
    const visibility = url.searchParams.get('visibility') || '';
    const includeHiddenParam = url.searchParams.get('includeHidden') === 'true';
    const missingPhotoOnly = url.searchParams.get('missingPhoto') === 'true';
    const includeFacets = url.searchParams.get('facets') !== 'false';
    const sortBy = (url.searchParams.get('sortBy') as 'order' | 'experience' | 'name') || 'order';

    const wantsAdminVisibility =
      includeHiddenParam || visibility === 'all' || visibility === 'hidden' || missingPhotoOnly;
    let isAuthorizedAdmin = false;
    if (wantsAdminVisibility) {
      const session = await verifySessionFromRequest(req);
      isAuthorizedAdmin = Boolean(session);
    }

    const result = queryDoctors({
      page,
      limit,
      hospital,
      specialty,
      search,
      includeHidden: isAuthorizedAdmin
        ? visibility === 'visible'
          ? false
          : true
        : Boolean(search && search.trim().length > 0),
      onlyHidden: isAuthorizedAdmin && visibility === 'hidden',
      missingPhotoOnly: isAuthorizedAdmin && missingPhotoOnly,
      sortBy,
    });

    const facets = includeFacets
      ? getDoctorFacets({ includeHidden: isAuthorizedAdmin })
      : undefined;

    return NextResponse.json(
      {
        ...result,
        doctors: result.items,
        ...(facets ? { facets } : {}),
      },
      {
        headers: {
          'Cache-Control': isAuthorizedAdmin
            ? 'no-store'
            : 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (err) {
    console.error('[api/doctors GET]:', err);
    return NextResponse.json({ error: 'Failed to query doctors' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const clientIp = getClientIp(req);

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'hide-missing-photo') {
      const isHidden = body.isHidden !== false;
      const updatedCount = bulkSetDoctorsHidden({ missingPhotoOnly: true }, isHidden);
      appendActivityLog({
        actorId: auth.session.userId,
        actorUsername: auth.session.username,
        actorRole: auth.session.role,
        action: isHidden ? 'doctors_hide_missing_photo' : 'doctors_show_missing_photo',
        targetType: 'doctors',
        details: `${isHidden ? 'Hid' : 'Unhid'} ${updatedCount} doctors without real photos`,
        ipAddress: clientIp,
      });
      try {
        revalidatePath('/', 'layout');
        revalidatePath('/sitemap.xml');
      } catch {
        // ignore outside next revalidate context
      }
      return NextResponse.json({ success: true, updatedCount });
    }

    if (action === 'bulk-visibility' && Array.isArray(body.ids)) {
      const isHidden = Boolean(body.isHidden);
      const updatedCount = bulkSetDoctorsHidden({ ids: body.ids.map(String) }, isHidden);
      try {
        revalidatePath('/', 'layout');
        revalidatePath('/sitemap.xml');
      } catch {
        // ignore outside next revalidate context
      }
      return NextResponse.json({ success: true, updatedCount });
    }

    const rawDoctor = ((body.doctor as Record<string, unknown>) || body) as Partial<Doctor>;
    const enName = rawDoctor.name?.en?.trim() || rawDoctor.name?.ar?.trim() || '';
    if (!enName) {
      return NextResponse.json({ error: 'Doctor name is required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const id = rawDoctor.id?.trim() || `doc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const baseSlug =
      rawDoctor.slug?.trim() ||
      slugifyDoctor(rawDoctor.name?.en || enName) ||
      `doctor-${Date.now()}`;

    const doctorToSave: Doctor = {
      id,
      slug: baseSlug,
      slugs: rawDoctor.slugs || { ar: baseSlug, en: baseSlug, fr: baseSlug, ru: baseSlug },
      seo: rawDoctor.seo,
      name: {
        ar: rawDoctor.name?.ar || enName,
        en: rawDoctor.name?.en || enName,
        fr: rawDoctor.name?.fr || enName,
        ru: rawDoctor.name?.ru || enName,
      },
      title: rawDoctor.title || { ar: '', en: '', fr: '', ru: '' },
      specialtySlug: rawDoctor.specialtySlug || 'cardiology',
      specialtyName: rawDoctor.specialtyName || { ar: '', en: '', fr: '', ru: '' },
      hospitalId: rawDoctor.hospitalId || '',
      hospital: rawDoctor.hospital || { ar: '', en: '', fr: '', ru: '' },
      experienceYears:
        typeof rawDoctor.experienceYears === 'number' && rawDoctor.experienceYears > 0
          ? rawDoctor.experienceYears
          : undefined,
      image: rawDoctor.image || '',
      rating:
        typeof rawDoctor.rating === 'number' && rawDoctor.rating > 0
          ? rawDoctor.rating
          : undefined,
      reviewCount:
        typeof rawDoctor.reviewCount === 'number' && rawDoctor.reviewCount > 0
          ? rawDoctor.reviewCount
          : undefined,
      surgeriesCount:
        typeof rawDoctor.surgeriesCount === 'number' && rawDoctor.surgeriesCount > 0
          ? rawDoctor.surgeriesCount
          : undefined,
      publicationsCount:
        typeof rawDoctor.publicationsCount === 'number' && rawDoctor.publicationsCount > 0
          ? rawDoctor.publicationsCount
          : undefined,
      languages: Array.isArray(rawDoctor.languages) ? rawDoctor.languages : [],
      biography: rawDoctor.biography || { ar: '', en: '', fr: '' },
      areasOfExpertise: rawDoctor.areasOfExpertise || { ar: [], en: [], fr: [] },
      procedures: rawDoctor.procedures || { ar: [], en: [], fr: [] },
      education: rawDoctor.education || { ar: [], en: [], fr: [] },
      careerHistory: Array.isArray(rawDoctor.careerHistory) ? rawDoctor.careerHistory : [],
      memberships: rawDoctor.memberships || { ar: [], en: [], fr: [] },
      technologies: rawDoctor.technologies || { ar: [], en: [], fr: [] },
      videos: Array.isArray(rawDoctor.videos) ? rawDoctor.videos : [],
      videoUrl: rawDoctor.videoUrl,
      videoTitle: rawDoctor.videoTitle,
      isHidden: Boolean(rawDoctor.isHidden),
      updatedAt: now,
    };

    const saved = upsertSingleDoctor(doctorToSave);

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: rawDoctor.id ? 'doctor_updated' : 'doctor_created',
      targetType: 'doctor',
      targetId: saved.id,
      details: `Saved doctor "${saved.name.en || saved.name.ar}" (${saved.slug})`,
      ipAddress: clientIp,
    });

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/sitemap.xml');
    } catch {
      // ignore outside next revalidate context
    }

    return NextResponse.json({ success: true, doctor: saved }, { status: rawDoctor.id ? 200 : 201 });
  } catch (err) {
    console.error('[api/doctors POST]:', err);
    return NextResponse.json({ error: 'Failed to save doctor profile' }, { status: 500 });
  }
}
