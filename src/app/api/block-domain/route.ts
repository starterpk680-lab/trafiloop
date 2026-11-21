import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const blocked = db.getBlockedDomains();
  return NextResponse.json({
    success: true,
    count: blocked.length,
    domains: blocked.map((b) => b.domain),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { domain, reason, requesterEmail } = body;

    if (!domain || typeof domain !== 'string' || domain.trim().length < 3) {
      return NextResponse.json(
        { error: 'Valid website domain or subdomain is required.' },
        { status: 400 }
      );
    }

    const result = db.blockDomain(domain, reason, requesterEmail);
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: result.alreadyBlocked
        ? `Domain ${result.domain} was already on the permanent opt-out blocklist.`
        : `Domain ${result.domain} has been permanently blocked from TrafiLoop campaigns.`,
      domain: result.domain,
    });
  } catch (err: unknown) {
    console.error('Block domain API error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error processing domain block request' },
      { status: 500 }
    );
  }
}
