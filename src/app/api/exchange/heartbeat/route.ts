import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sessionId, nonce, activeIncrement, requiredDuration } = body;

    if (!sessionId || !nonce) {
      return NextResponse.json(
        { success: false, error: 'sessionId and nonce are required' },
        { status: 400 }
      );
    }

    // In a full DB setup, this calls public.record_session_heartbeat RPC
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      activeIncrement: Math.min(activeIncrement, 7), // Anti-spoof clamp
      watchUnlocked: Boolean(requiredDuration && activeIncrement >= requiredDuration),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
