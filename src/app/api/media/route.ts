import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/serverAuth';
import {
  appendActivityLog,
  getAllMedia,
  getMediaUploadsDirectory,
  writePartialCmsState,
} from '@/lib/cmsStore';
import { getClientIp } from '@/lib/rateLimit';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { LocalizedString, MediaItem } from '@/types/cms';

const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB limit
const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['image/avif', '.avif'],
  ['image/svg+xml', '.svg'],
]);

const ALLOWED_IMAGE_EXT = new Map<string, string>([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
  ['.avif', 'image/avif'],
  ['.svg', 'image/svg+xml'],
]);

function getPublicUploadDir(): string {
  const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'uploads', 'media');
  if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  }
  return dir;
}

function resolveExtensionAndMime(mimeType: string, filename: string): { ext: string; mime: string } | null {
  const cleanMime = (mimeType || '').split(';')[0].trim().toLowerCase();
  const byMime = ALLOWED_IMAGE_MIME.get(cleanMime);
  if (byMime) return { ext: byMime, mime: cleanMime };

  const extLower = path.extname(filename || '').toLowerCase();
  const byExt = ALLOWED_IMAGE_EXT.get(extLower);
  if (byExt) {
    return { ext: extLower === '.jpeg' ? '.jpg' : extLower, mime: byExt };
  }
  return null;
}

async function saveImageBytes(
  filename: string,
  mimeType: string,
  buffer: Buffer,
  alt: LocalizedString,
  caption: LocalizedString,
  folder: string,
  username: string,
  ipAddress: string
): Promise<MediaItem> {
  const resolved = resolveExtensionAndMime(mimeType, filename);
  if (!resolved) {
    throw new Error('UNSUPPORTED_FORMAT');
  }

  const safeBaseName =
    filename
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60) || 'media-image';
  const diskFilename = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}-${safeBaseName}${resolved.ext}`;

  let publicUrl = `/api/media/file/${diskFilename}`;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.storage
      .from('avicinna-media')
      .upload(`media/${diskFilename}`, buffer, {
        contentType: resolved.mime,
        cacheControl: '31536000',
        upsert: false,
      });
    if (!error && data) {
      const { data: urlData } = supabase.storage
        .from('avicinna-media')
        .getPublicUrl(data.path);
      if (urlData?.publicUrl) {
        publicUrl = urlData.publicUrl;
      }
    } else {
      fs.writeFileSync(path.join(/*turbopackIgnore: true*/ getMediaUploadsDirectory(), diskFilename), buffer);
    }
  } else {
    fs.writeFileSync(path.join(/*turbopackIgnore: true*/ getMediaUploadsDirectory(), diskFilename), buffer);
  }

  const item: MediaItem = {
    id: `media-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    url: publicUrl,
    filename,
    mimeType: resolved.mime,
    size: buffer.length,
    alt,
    caption,
    folder,
    uploadedBy: username,
    createdAt: new Date().toISOString(),
  };

  const currentMedia = getAllMedia();
  writePartialCmsState({ media: [item, ...currentMedia] });

  appendActivityLog({
    actorId: username,
    actorUsername: username,
    actorRole: 'admin',
    action: 'media_uploaded',
    targetType: 'media',
    targetId: item.id,
    details: `Uploaded media "${item.filename}" (${Math.round(item.size / 1024)} KB) into /${item.folder}`,
    ipAddress,
  });

  return item;
}

export async function GET(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const media = getAllMedia();
  return NextResponse.json({ media }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  const clientIp = getClientIp(req);

  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      let formData: FormData;
      try {
        formData = await req.formData();
      } catch (parseErr) {
        console.error('[api/media POST] multipart parse error:', parseErr);
        return NextResponse.json(
          { error: 'Invalid or empty multipart/form-data upload body' },
          { status: 400 }
        );
      }

      const file = formData.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
      }

      if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: 'Image file must be between 1 byte and 20MB' },
          { status: 413 }
        );
      }

      const singleAlt = String(formData.get('alt') || formData.get('altText') || '').trim();
      const baseFallback =
        file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .trim() || 'medical image';

      const alt: LocalizedString = {
        ar: String(formData.get('altAr') || singleAlt || baseFallback).trim(),
        en: String(formData.get('altEn') || singleAlt || baseFallback).trim(),
        fr: String(formData.get('altFr') || singleAlt || baseFallback).trim(),
        ru: String(formData.get('altRu') || singleAlt || baseFallback).trim(),
      };

      const caption: LocalizedString = {
        ar: String(formData.get('captionAr') || ''),
        en: String(formData.get('captionEn') || ''),
        fr: String(formData.get('captionFr') || ''),
        ru: String(formData.get('captionRu') || ''),
      };

      const folder = String(formData.get('folder') || 'general').replace(/[^a-z0-9-_]/gi, '-');
      const buffer = Buffer.from(await file.arrayBuffer());

      try {
        const item = await saveImageBytes(
          file.name,
          file.type,
          buffer,
          alt,
          caption,
          folder,
          auth.session.username,
          clientIp
        );
        return NextResponse.json({ success: true, item }, { status: 201 });
      } catch (fmtErr) {
        if (fmtErr instanceof Error && fmtErr.message === 'UNSUPPORTED_FORMAT') {
          return NextResponse.json(
            { error: 'Unsupported image format. Allowed: JPG, PNG, WebP, GIF, AVIF, SVG' },
            { status: 400 }
          );
        }
        throw fmtErr;
      }
    }

    const body = (await req.json()) as {
      url?: string;
      filename?: string;
      mimeType?: string;
      contentBase64?: string;
      alt?: Partial<LocalizedString> | string;
      altText?: string;
      caption?: Partial<LocalizedString>;
      folder?: string;
    };

    // Support direct JSON base64 upload fallback alongside multipart/form-data
    if (body.contentBase64) {
      const stripped = body.contentBase64.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(stripped, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: 'Image file must be between 1 byte and 20MB' },
          { status: 413 }
        );
      }

      const filename = body.filename?.trim() || 'upload.jpg';
      const dataMimeMatch = body.contentBase64.match(/^data:([^;]+);base64,/);
      const mimeType = body.mimeType || dataMimeMatch?.[1] || 'image/jpeg';
      const fallbackAlt =
        typeof body.alt === 'string'
          ? body.alt
          : body.altText || filename.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      const altObj: LocalizedString =
        typeof body.alt === 'object' && body.alt
          ? {
              ar: body.alt.ar || fallbackAlt,
              en: body.alt.en || fallbackAlt,
              fr: body.alt.fr || fallbackAlt,
              ru: body.alt.ru || fallbackAlt,
            }
          : { ar: fallbackAlt, en: fallbackAlt, fr: fallbackAlt, ru: fallbackAlt };

      const captionObj: LocalizedString = {
        ar: body.caption?.ar || '',
        en: body.caption?.en || '',
        fr: body.caption?.fr || '',
        ru: body.caption?.ru || '',
      };

      const item = await saveImageBytes(
        filename,
        mimeType,
        buffer,
        altObj,
        captionObj,
        (body.folder || 'general').replace(/[^a-z0-9-_]/gi, '-'),
        auth.session.username,
        clientIp
      );
      return NextResponse.json({ success: true, item }, { status: 201 });
    }

    // JSON registration (e.g. external image URL with multilingual alt text)
    const { url, filename, alt, altText, caption, folder } = body;
    if (!url?.trim()) {
      return NextResponse.json({ error: 'Media URL is required' }, { status: 400 });
    }

    const fallbackAlt = typeof alt === 'string' ? alt : altText || '';
    const item: MediaItem = {
      id: `media-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      url: url.trim(),
      filename: filename?.trim() || url.split('/').pop() || 'external-media',
      mimeType: 'image/external',
      size: 0,
      alt:
        typeof alt === 'object' && alt
          ? {
              ar: alt.ar || fallbackAlt,
              en: alt.en || fallbackAlt,
              fr: alt.fr || fallbackAlt,
              ru: alt.ru || fallbackAlt,
            }
          : { ar: fallbackAlt, en: fallbackAlt, fr: fallbackAlt, ru: fallbackAlt },
      caption: {
        ar: caption?.ar || '',
        en: caption?.en || '',
        fr: caption?.fr || '',
        ru: caption?.ru || '',
      },
      folder: folder || 'general',
      uploadedBy: auth.session.username,
      createdAt: new Date().toISOString(),
    };

    const currentMedia = getAllMedia();
    writePartialCmsState({ media: [item, ...currentMedia] });

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: 'media_registered',
      targetType: 'media',
      targetId: item.id,
      details: `Registered media "${item.filename}"`,
      ipAddress: clientIp,
    });

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (err) {
    console.error('[api/media POST]:', err);
    return NextResponse.json({ error: 'Failed to process media upload' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { id, alt, caption, folder } = body as Partial<MediaItem>;
    if (!id) {
      return NextResponse.json({ error: 'Media item ID is required' }, { status: 400 });
    }

    const mediaList = getAllMedia();
    const existing = mediaList.find((m) => m.id === id);
    if (!existing) {
      return NextResponse.json({ error: 'Media item not found' }, { status: 404 });
    }

    const updated: MediaItem = {
      ...existing,
      alt: alt ? { ...existing.alt, ...alt } : existing.alt,
      caption: caption ? { ...existing.caption, ...caption } : existing.caption,
      folder: folder || existing.folder,
    };

    writePartialCmsState({
      media: mediaList.map((m) => (m.id === id ? updated : m)),
    });

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: 'media_updated',
      targetType: 'media',
      targetId: id,
      details: `Updated alt text / metadata for media "${updated.filename}"`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (err) {
    console.error('[api/media PATCH]:', err);
    return NextResponse.json({ error: 'Failed to update media item' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Media item ID is required' }, { status: 400 });
    }

    const mediaList = getAllMedia();
    const existing = mediaList.find((m) => m.id === id);
    if (!existing) {
      return NextResponse.json({ error: 'Media item not found' }, { status: 404 });
    }

    if (existing.url.startsWith('/uploads/media/') || existing.url.startsWith('/api/media/file/')) {
      const safeRel = path.basename(existing.url);
      const persistentPath = path.join(/*turbopackIgnore: true*/ getMediaUploadsDirectory(), safeRel);
      const legacyPublicPath = path.join(/*turbopackIgnore: true*/ getPublicUploadDir(), safeRel);
      if (fs.existsSync(/*turbopackIgnore: true*/ persistentPath)) {
        fs.unlinkSync(/*turbopackIgnore: true*/ persistentPath);
      }
      if (fs.existsSync(/*turbopackIgnore: true*/ legacyPublicPath)) {
        fs.unlinkSync(/*turbopackIgnore: true*/ legacyPublicPath);
      }
    }

    writePartialCmsState({
      media: mediaList.filter((m) => m.id !== id),
    });

    appendActivityLog({
      actorId: auth.session.userId,
      actorUsername: auth.session.username,
      actorRole: auth.session.role,
      action: 'media_deleted',
      targetType: 'media',
      targetId: id,
      details: `Deleted media item "${existing.filename}"`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[api/media DELETE]:', err);
    return NextResponse.json({ error: 'Failed to delete media item' }, { status: 500 });
  }
}
