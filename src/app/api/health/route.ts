import { NextResponse } from 'next/server';
import { getEntityCounts } from '@/lib/cmsStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const counts = getEntityCounts();
    const mem = process.memoryUsage();
    return NextResponse.json(
      {
        status: 'ok',
        service: 'avicinna-web',
        database: 'sqlite',
        nodeVersion: process.version,
        uptimeSeconds: Math.round(process.uptime()),
        memoryMb: {
          rss: Math.round(mem.rss / 1024 / 1024),
          heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
          heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
        },
        counts,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (err) {
    console.error('[api/health GET]:', err);
    return NextResponse.json(
      {
        status: 'error',
        error: err instanceof Error ? err.message : 'Health check failed',
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
