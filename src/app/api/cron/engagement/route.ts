import { NextRequest, NextResponse } from 'next/server';
import { executeInactivityEngagementSweep } from '@/lib/engagement-automation';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const res = await executeInactivityEngagementSweep({ opportunistic: false });
  return NextResponse.json({ success: true, ...res });
}
