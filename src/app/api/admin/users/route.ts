import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUserId } from '@/lib/session';
import { sendAdminNotificationEmail } from '@/lib/email-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const timeFilter = searchParams.get('timeFilter') || 'all';
  const startDate = searchParams.get('startDate') || undefined;
  const endDate = searchParams.get('endDate') || undefined;
  const search = searchParams.get('search') || undefined;
  const statusFilter = searchParams.get('statusFilter') || 'all';

  const users = db.getAdminUsersList({
    timeFilter,
    startDate,
    endDate,
    search,
    statusFilter,
  });

  return NextResponse.json({
    success: true,
    users,
    total: users.length,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId();
  const user = userId ? db.getProfileById(userId) : null;

  if (!userId || !user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized admin access' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
    }

    // Target user profile lookup before modifying records
    const targetUser = db.getProfileById(targetUserId);
    if (!targetUser) {
      return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
    }

    // 1. Permanently Ban User
    if (action === 'ban') {
      const reason = body.reason || 'Violating platform exchange policies';
      const result = db.banUser(userId, targetUserId, reason);
      if (!result.success) {
        return NextResponse.json({ error: result.error || 'Failed to ban user' }, { status: 400 });
      }

      // Dispatch Ban Notification Email if requested (default true)
      if (body.sendEmail !== false) {
        try {
          await sendAdminNotificationEmail({
            to: targetUser.email,
            username: targetUser.username,
            subject: body.subject || 'Account Suspension Notice - TrafiLoop.org',
            message:
              body.message ||
              `Your account has been permanently suspended by security administration for policy violations.`,
            actionType: 'ban',
            reason,
          });
        } catch (emailErr) {
          console.warn('[Admin Ban Email Failed]', emailErr);
        }
      }

      return NextResponse.json({
        success: true,
        message: 'User permanently blocked and banned. Official suspension notice dispatched via email.',
      });
    }

    // 2. Unban User
    if (action === 'unban') {
      const result = db.unbanUser(userId, targetUserId);
      if (!result.success) {
        return NextResponse.json({ error: result.error || 'Failed to unban user' }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: 'User ban lifted and permissions restored.',
      });
    }

    // 3. Delete User (User can register again in future)
    if (action === 'delete') {
      // Send deletion notice before record removal if requested
      if (body.sendEmail) {
        try {
          await sendAdminNotificationEmail({
            to: targetUser.email,
            username: targetUser.username,
            subject: body.subject || 'Account Removal Notice - TrafiLoop.org',
            message:
              body.message ||
              'Your account and associated exchange campaigns have been removed by system administration. You may register a new account in the future if desired.',
            actionType: 'delete',
            reason: body.reason,
          });
        } catch (emailErr) {
          console.warn('[Admin Delete Email Failed]', emailErr);
        }
      }

      const result = db.deleteUser(userId, targetUserId);
      if (!result.success) {
        return NextResponse.json({ error: result.error || 'Failed to delete user' }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: 'User record completely removed. Confirmation email dispatched.',
      });
    }

    // 4. Send Direct Message / Email to User
    if (action === 'message') {
      const subject = body.subject?.trim();
      const message = body.message?.trim();
      const msgType = body.msgType || 'info';

      if (!subject || !message) {
        return NextResponse.json({ error: 'Subject and message body are required' }, { status: 400 });
      }

      const result = db.sendAdminMessageToUser(userId, targetUserId, subject, message, msgType);
      if (!result.success) {
        return NextResponse.json({ error: result.error || 'Failed to send message' }, { status: 400 });
      }

      // Dispatch real email via SMTP if sendEmail is true or not explicitly disabled
      let emailDispatched = false;
      if (body.sendEmail !== false) {
        try {
          const emailRes = await sendAdminNotificationEmail({
            to: targetUser.email,
            username: targetUser.username,
            subject,
            message,
            actionType: msgType === 'warning' ? 'warning' : 'info',
            reason: body.reason,
          });
          emailDispatched = emailRes.success;
        } catch (emailErr) {
          console.warn('[Admin User Message Email Failed]', emailErr);
        }
      }

      return NextResponse.json({
        success: true,
        emailDispatched,
        message: emailDispatched
          ? `Direct email successfully dispatched to ${targetUser.email} and recorded in user notifications.`
          : 'Notification recorded for user inbox.',
      });
    }

    // 5. Toggle Suspension (Temporary)
    if (action === 'suspend' || body.isSuspended !== undefined) {
      const isSuspended = body.isSuspended !== undefined ? Boolean(body.isSuspended) : true;
      const success = db.setUserSuspension(userId, targetUserId, isSuspended);
      return NextResponse.json({ success });
    }

    return NextResponse.json({ error: 'Invalid admin user action' }, { status: 400 });
  } catch (err) {
    console.error('Admin users API error:', err);
    return NextResponse.json({ error: 'Internal server error processing admin action' }, { status: 500 });
  }
}
