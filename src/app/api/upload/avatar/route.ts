import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }

    // Size limit: 2MB (2,097,152 bytes)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds maximum 2MB limit' }, { status: 400 });
    }

    // Allowed mime types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file format. Only JPEG, PNG, and WebP images are permitted.' },
        { status: 400 }
      );
    }

    // Convert to Base64 data URL for instant zero-dependency preview & persistence
    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const avatarUrl = `data:${file.type};base64,${base64}`;

    db.updateProfile(userId, { avatar_url: avatarUrl });

    return NextResponse.json({
      success: true,
      avatarUrl,
      message: 'Profile picture updated successfully!',
    });
  } catch (err) {
    console.error('Avatar upload error:', err);
    return NextResponse.json({ error: 'Failed to upload profile picture' }, { status: 500 });
  }
}
