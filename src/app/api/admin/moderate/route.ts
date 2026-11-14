import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { adminId, campaignId, action, reason } = body;

    if (!adminId || !campaignId || !action) {
      return NextResponse.json(
        { success: false, error: 'adminId, campaignId, and action are required' },
        { status: 400 }
      );
    }

    // In a full DB setup, this calls public.admin_moderate_campaign RPC
    return NextResponse.json({
      success: true,
      actionTaken: action,
      targetCampaign: campaignId,
      resolvedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
