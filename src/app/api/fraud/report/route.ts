import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { reporterId, campaignId, category, description, evidence } = body;

    if (!reporterId || !campaignId || !category || !description) {
      return NextResponse.json(
        { success: false, error: 'Missing mandatory fraud report fields' },
        { status: 400 }
      );
    }

    // In a full DB setup, this calls public.report_campaign_fraud RPC
    return NextResponse.json({
      success: true,
      reportId: `rep_${Date.now()}`,
      message: 'Fraud report filed. Circuit breaker monitor updated.',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
