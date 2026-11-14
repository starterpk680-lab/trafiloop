import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      google_site_verification_tag, 
      google_adsense_publisher_id, 
      adsense_enabled, 
      ad_slot_dashboard_banner, 
      ad_slot_viewer_sidebar 
    } = body;

    return NextResponse.json({
      success: true,
      updated_at: new Date().toISOString(),
      activeConfig: {
        google_site_verification_tag,
        google_adsense_publisher_id,
        adsense_enabled,
        ad_slot_dashboard_banner,
        ad_slot_viewer_sidebar,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
