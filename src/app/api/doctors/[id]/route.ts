import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireApiAuth } from '@/lib/serverAuth';
import {
  appendActivityLog,
  deleteSingleDoctor,
  getDoctorBySlugOrId,
  upsertSingleDoctor,
} from '@/lib/cmsStore';
import { getClientIp } from '@/lib/rateLimit';
import type { Doctor } from '@/data/doctors';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const doctor = getDoctorBySlugOrId(decodeURIComponent(id));
    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }
    return NextResponse.json({ doctor });
  } catch (err) {
    console.error('[api/doctors/[id] GET]:', err);
    return NextResponse.json({ error: 'Failed to load doctor' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const clientIp = getClientIp(req);

  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const existing = getDoctorBySlugOrId(decodedId);
    const body = (await req.json()) as Partial<Doctor>;

    const targetId = existing?.id || body.id || decodedId;
    const merged: Doctor = {
      ...(existing || {}),
      ...body,
      id: targetId,
      slug: body.slug || existing?.slug || targetId,
      name: body.name || existing?.name || { ar: '', en: '', fr: '', ru: '' },
      title: body.title || existing?.title || { ar: '', en: '', fr: '', ru: '' },
      specialtySlug: body.specialtySlug || existing?.specialtySlug || 'cardiology',
      specialtyName: body.specialtyName || existing?.specialtyName || { ar: '', en: '', fr: '', ru: '' },
      hospitalId: body.hospitalId ?? existing?.hospitalId ?? '',
      hospital: body.hospital || existing?.hospital || { ar: '', en: '', fr: '', ru: '' },
      image: body.image ?? existing?.image ?? '',
      languages: body.languages ?? existing?.languages ?? [],
      biography: body.biography || existing?.biography || { ar: '', en: '', fr: '', ru: '' },
      areasOfExpertise: body.areasOfExpertise || existing?.areasOfExpertise || { ar: [], en: [], fr: [], ru: [] },
      procedures: body.procedures || existing?.procedures || { ar: [], en: [], fr: [], ru: [] },
      education: body.education || existing?.education || { ar: [], en: [], fr: [], ru: [] },
      careerHistory: body.careerHistory ?? existing?.careerHistory ?? [],
      memberships: body.memberships || existing?.memberships || { ar: [], en: [], fr: [], ru: [] },
      technologies: body.technologies || existing?.technologies || { ar: [], en: [], fr: [], ru: [] },
      isHidden: body.isHidden !== undefined ? Boolean(body.isHidden) : Boolean(existing?.isHidden),
      updatedAt: new Date().toISOString(),
    };

    const saved = upsertSingleDoctor(merged);

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: 'doctor_updated',
      targetType: 'doctor',
      targetId: saved.id,
      details: `Updated doctor "${saved.name.en || saved.name.ar}" (${saved.slug})`,
      ipAddress: clientIp,
    });

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/sitemap.xml');
    } catch {
      // ignore outside next revalidate context
    }

    return NextResponse.json({ success: true, doctor: saved });
  } catch (err) {
    console.error('[api/doctors/[id] PUT]:', err);
    return NextResponse.json({ error: 'Failed to update doctor' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(req, context);
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const clientIp = getClientIp(req);

  try {
    const { id } = await context.params;
    const decodedId = decodeURIComponent(id);
    const existing = getDoctorBySlugOrId(decodedId);
    if (!existing) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    const deleted = deleteSingleDoctor(existing.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete doctor' }, { status: 500 });
    }

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: 'doctor_deleted',
      targetType: 'doctor',
      targetId: existing.id,
      details: `Deleted doctor "${existing.name.en || existing.name.ar}" (${existing.slug})`,
      ipAddress: clientIp,
    });

    try {
      revalidatePath('/', 'layout');
      revalidatePath('/sitemap.xml');
    } catch {
      // ignore outside next revalidate context
    }

    return NextResponse.json({ success: true, id: existing.id });
  } catch (err) {
    console.error('[api/doctors/[id] DELETE]:', err);
    return NextResponse.json({ error: 'Failed to delete doctor' }, { status: 500 });
  }
}
