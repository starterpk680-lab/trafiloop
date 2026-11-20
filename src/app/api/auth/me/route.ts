import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = db.getProfileById(userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const wallet = db.getWallet(userId);
  const socialAccounts = db.getSocialAccounts(userId);

  return NextResponse.json({
    user,
    wallet,
    socialAccounts,
  });
}

export async function PATCH(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { username, display_name, bio, avatar_url } = await req.json();
    const currentUser = db.getProfileById(userId);
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (username && username !== currentUser.username) {
      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (cleanUsername.length < 5 || cleanUsername.length > 20) {
        return NextResponse.json(
          { error: 'Username must be 5-20 characters long (letters, numbers, underscores)' },
          { status: 400 }
        );
      }
      const existing = db.getProfileByUsername(cleanUsername);
      if (existing && existing.id !== userId) {
        return NextResponse.json({ error: 'Username is already taken' }, { status: 409 });
      }
      updates.username = cleanUsername;
    }

    if (display_name !== undefined) {
      updates.display_name = String(display_name).trim().slice(0, 50);
    }

    if (bio !== undefined) {
      updates.bio = String(bio).trim().slice(0, 200);
    }

    if (avatar_url !== undefined) {
      updates.avatar_url = String(avatar_url);
    }

    const updatedUser = db.updateProfile(userId, updates);
    return NextResponse.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
