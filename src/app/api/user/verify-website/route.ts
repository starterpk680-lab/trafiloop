import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const details = db.getWebsiteVerificationDetails(userId);
  return NextResponse.json({ success: true, details });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { method } = await req.json();

    if (!method || !['meta_tag', 'file_upload', 'dns_txt'].includes(method)) {
      return NextResponse.json(
        { error: 'Valid verification method is required: meta_tag, file_upload, or dns_txt.' },
        { status: 400 }
      );
    }

    const result = await db.verifyWebsiteOwnership(
      userId,
      method as 'meta_tag' | 'file_upload' | 'dns_txt'
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const wallet = db.getWallet(userId);
    const profile = db.getProfileById(userId);

    return NextResponse.json({
      success: true,
      message: 'Website ownership verified successfully! +30 Bonus Credits deposited.',
      rewardAwarded: result.rewardAwarded,
      verifiedAt: result.verifiedAt,
      wallet,
      user: profile,
    });
  } catch (err: unknown) {
    console.error('Website verification error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error verifying website.' },
      { status: 500 }
    );
  }
}
