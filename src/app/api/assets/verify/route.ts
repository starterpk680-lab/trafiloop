import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { assetId, method } = await req.json();

    if (!assetId || typeof assetId !== 'string') {
      return NextResponse.json({ error: 'assetId is required.' }, { status: 400 });
    }

    const result = await db.verifyAsset(
      userId,
      assetId,
      method as 'meta_tag' | 'dns_txt' | 'social_bio' | undefined
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const wallet = db.getWallet(userId);

    return NextResponse.json({
      success: true,
      message: 'Asset ownership verified successfully! Active campaigns unlocked.',
      asset: result.asset,
      rewardAwarded: result.rewardAwarded,
      wallet,
    });
  } catch (err: unknown) {
    console.error('Verify asset error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error checking asset verification' },
      { status: 500 }
    );
  }
}
