import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { AssetType } from '@/lib/types';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const assets = db.getVerifiedAssets(userId);
  return NextResponse.json({ success: true, assets });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { assetType, identifier } = await req.json();

    if (!assetType || !['website', 'youtube', 'instagram', 'tiktok'].includes(assetType)) {
      return NextResponse.json(
        { error: 'Valid asset type is required: website, youtube, instagram, or tiktok.' },
        { status: 400 }
      );
    }

    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
      return NextResponse.json(
        { error: 'Valid website domain or creator channel/handle is required.' },
        { status: 400 }
      );
    }

    const result = db.createAssetVerification(
      userId,
      assetType as AssetType,
      identifier.trim()
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      asset: result.asset,
      alreadyVerified: result.alreadyVerified,
    });
  } catch (err: unknown) {
    console.error('Create asset verification error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error registering asset for verification' },
      { status: 500 }
    );
  }
}
