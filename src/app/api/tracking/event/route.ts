import { NextResponse } from 'next/server';
import { readCmsStore } from '@/lib/cmsStore';
import { sendMetaCapiEvent } from '@/lib/trackingServer';
import { getClientIp } from '@/lib/rateLimit';

const trackingIpWindow = new Map<string, { count: number; resetAt: number }>();

function allowTrackingEvent(ip: string): boolean {
  const now = Date.now();
  const entry = trackingIpWindow.get(ip);
  if (!entry || now > entry.resetAt) {
    trackingIpWindow.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 40) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    if (!allowTrackingEvent(clientIp)) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await req.json();
    const { eventName, eventId, sourceUrl, customData } = body as {
      eventName?: 'Lead' | 'Contact' | 'PageView' | 'SubmitApplication';
      eventId?: string;
      sourceUrl?: string;
      customData?: Record<string, unknown>;
    };

    const allowed: Array<'Lead' | 'Contact' | 'PageView' | 'SubmitApplication'> = [
      'Lead',
      'Contact',
      'PageView',
      'SubmitApplication',
    ];
    if (!eventName || !allowed.includes(eventName)) {
      return NextResponse.json({ error: 'Unsupported eventName' }, { status: 400 });
    }

    const store = readCmsStore();
    const result = await sendMetaCapiEvent({
      tracking: store.settings.tracking!,
      eventName,
      eventId: eventId || `evt-${Date.now()}`,
      sourceUrl,
      clientIp: getClientIp(req),
      userAgent: req.headers.get('user-agent') || undefined,
      customData,
    });

    return NextResponse.json({ success: true, capi: result });
  } catch (err) {
    console.error('[api/tracking/event POST]:', err);
    return NextResponse.json({ error: 'Tracking dispatch error' }, { status: 500 });
  }
}

