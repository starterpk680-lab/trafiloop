import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawUsername = searchParams.get('username') || '';
    const username = rawUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (!username) {
      return NextResponse.json({ available: false, error: 'Username is required' });
    }

    if (username.length < 5) {
      return NextResponse.json({
        available: false,
        error: 'Username must be at least 5 characters',
      });
    }

    if (username.length > 20) {
      return NextResponse.json({
        available: false,
        error: 'Username cannot exceed 20 characters',
      });
    }

    const existing = db.getProfileByUsername(username);
    if (!existing) {
      return NextResponse.json({
        available: true,
        username,
      });
    }

    // Generate smart, unique suggestions
    const suggestions: string[] = [];
    const candidates = [
      `${username}_${Math.floor(10 + Math.random() * 89)}`,
      `${username}_pro`,
      `${username}_web`,
      `${username}_vip`,
      `${username}${new Date().getFullYear().toString().slice(-2)}`,
    ];

    for (const cand of candidates) {
      if (!db.getProfileByUsername(cand) && cand.length <= 20 && !suggestions.includes(cand)) {
        suggestions.push(cand);
      }
      if (suggestions.length >= 3) break;
    }

    return NextResponse.json({
      available: false,
      username,
      error: `@${username} is already taken`,
      suggestions,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { available: false, error: 'Failed to verify username availability' },
      { status: 500 }
    );
  }
}
