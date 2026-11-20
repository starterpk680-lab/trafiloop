import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const publishers = db.getVerifiedPublishers();
  return NextResponse.json({ success: true, publishers });
}
