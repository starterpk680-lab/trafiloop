import { OWNER_ROLE_KEY } from '@trafiloop/shared';
import { afterAll, describe, expect, it } from 'vitest';
import { findSession } from '../auth/sessions';
import {
  APP_URL,
  createTestAdmin,
  removeSchools,
  testDb,
  testDbUrl,
  uniqueSuffix,
  verifiedSchool,
} from '../test-helpers';
import { approveRegistration } from './review';
import { resetPassword, signInToSchool } from './school-auth';
import {
  assignableRoles,
  changeMemberRole,
  inviteMember,
  resendInvitation,
  setMemberAccess,
  TeamError,
} from './team';

const PASSWORD = 'valid password 123';

describe.skipIf(!testDbUrl)('team sign-ins', async () => {
  const db = await testDb();
  const admin = await createTestAdmin(db);
  const made: string[] = [];
  const invitedEmails: string[] = [];

  afterAll(async () => {
    await removeSchools(db, made);
    await db.user.deleteMany({ where: { email: { in: invitedEmails }, isPlatformAdmin: false } });
    await db.user.delete({ where: { id: admin.id } });
    await db.$disconnect();
  });

  const school = async () => {
    const s = await verifiedSchool(db);
    made.push(s.tenantId);
    await approveRegistration(db, s.registrationId, s.version, {
      adminId: admin.id,
      appUrl: APP_URL,
    });
    const roles = await assignableRoles(db, s.tenantId);
    const owner = { userId: s.adminUserId };
    return { ...s, roles, owner };
  };
  const signIn = (slug: string, email: string, password = PASSWORD) =>
    signInToSchool(db, { slug, email, password, host: 'trafiloop.test' });
  const newEmail = () => {
    const email = `teacher-${uniqueSuffix()}@example.org`;
    invitedEmails.push(email);
    return email;
  };
  /** The invitation link's token, read from the queued email. */
  const inviteToken = async (email: string) => {
    const mail = await db.emailOutbox.findFirstOrThrow({
      where: { toEmail: email, template: 'team_invitation' },
      orderBy: { createdAt: 'desc' },
    });
    const link = new URL((mail.data as { link: string }).link);
    return link.searchParams.get('token') ?? '';
  };

  it('invites a new person, who signs in only after choosing a password', async () => {
    const s = await school();
    expect(s.roles.length).toBeGreaterThan(0);
    expect(s.roles.some((r) => r.key === OWNER_ROLE_KEY)).toBe(false);
    const email = newEmail();
    const m = await inviteMember(
      db,
      s.tenantId,
      { name: 'Bilal Ahmed', email, roleId: s.roles[0]!.id },
      s.owner,
      { appUrl: APP_URL },
    );
    expect(m.status).toBe('invited');

    // The unusable password they were given cannot be guessed, and an invited membership is closed.
    expect(await signIn(s.slug, email)).toMatchObject({ ok: false });

    await resetPassword(db, await inviteToken(email), PASSWORD);
    const member = await db.schoolMembership.findUniqueOrThrow({ where: { id: m.id } });
    expect(member.status).toBe('active');
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(user.emailVerifiedAt).not.toBeNull();
    expect((await signIn(s.slug, email)).ok).toBe(true);

    // Inviting the same person twice is refused.
    await expect(
      inviteMember(db, s.tenantId, { name: 'Bilal', email, roleId: s.roles[0]!.id }, s.owner, {
        appUrl: APP_URL,
      }),
    ).rejects.toMatchObject({ problem: 'already_member' });
  });

  it('gives someone with an account access at once, at that school only', async () => {
    const a = await school();
    const b = await school();
    // B's owner already has an account, so joining A needs no new password.
    const m = await inviteMember(
      db,
      a.tenantId,
      { name: 'Other owner', email: b.email, roleId: a.roles[0]!.id },
      a.owner,
      { appUrl: APP_URL },
    );
    expect(m.status).toBe('active');
    expect((await signIn(a.slug, b.email)).ok).toBe(true);
    expect(
      await db.emailOutbox.count({ where: { toEmail: b.email, template: 'team_added' } }),
    ).toBe(1);

    // A cannot change B's team, even with a real membership id.
    const bOwner = await db.schoolMembership.findFirstOrThrow({ where: { tenantId: b.tenantId } });
    await expect(setMemberAccess(db, a.tenantId, bOwner.id, false, a.owner)).rejects.toMatchObject({
      problem: 'not_found',
    });
  });

  it('turns access off and signs the person out of that school', async () => {
    const s = await school();
    const email = newEmail();
    const m = await inviteMember(
      db,
      s.tenantId,
      { name: 'Sara Malik', email, roleId: s.roles[0]!.id },
      s.owner,
      { appUrl: APP_URL },
    );
    await resetPassword(db, await inviteToken(email), PASSWORD);
    const result = await signIn(s.slug, email);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    await setMemberAccess(db, s.tenantId, m.id, false, s.owner);
    expect(await findSession(db, result.token, { tenantId: s.tenantId })).toBeNull();
    expect(await signIn(s.slug, email)).toMatchObject({ ok: false, problem: 'invalid' });

    await setMemberAccess(db, s.tenantId, m.id, true, s.owner);
    expect((await signIn(s.slug, email)).ok).toBe(true);
  });

  it('protects the owner, the person acting, and platform accounts', async () => {
    const s = await school();
    const ownerMembership = await db.schoolMembership.findFirstOrThrow({
      where: { tenantId: s.tenantId, userId: s.adminUserId },
    });
    await expect(
      setMemberAccess(db, s.tenantId, ownerMembership.id, false, s.owner),
    ).rejects.toMatchObject({ problem: 'self' });

    const email = newEmail();
    const m = await inviteMember(
      db,
      s.tenantId,
      { name: 'Deputy', email, roleId: s.roles[0]!.id },
      s.owner,
      { appUrl: APP_URL },
    );
    await expect(
      changeMemberRole(db, s.tenantId, ownerMembership.id, s.roles[0]!.id, { userId: m.userId }),
    ).rejects.toMatchObject({ problem: 'owner_protected' });

    const ownerRole = await db.role.findFirstOrThrow({
      where: { tenantId: s.tenantId, key: OWNER_ROLE_KEY },
    });
    await expect(
      changeMemberRole(db, s.tenantId, m.id, ownerRole.id, s.owner),
    ).rejects.toBeInstanceOf(TeamError);

    await expect(
      inviteMember(
        db,
        s.tenantId,
        { name: 'Admin', email: admin.email, roleId: s.roles[0]!.id },
        s.owner,
        { appUrl: APP_URL },
      ),
    ).rejects.toMatchObject({ problem: 'platform_account' });
  });

  it('replaces the old link when an invitation is sent again', async () => {
    const s = await school();
    const email = newEmail();
    const m = await inviteMember(
      db,
      s.tenantId,
      { name: 'Hina', email, roleId: s.roles[0]!.id },
      s.owner,
      { appUrl: APP_URL },
    );
    const first = await inviteToken(email);
    await new Promise((r) => setTimeout(r, 5));
    expect(await resendInvitation(db, s.tenantId, m.id, s.owner, { appUrl: APP_URL })).toBe(true);
    const second = await inviteToken(email);
    expect(second).not.toBe(first);
    await expect(resetPassword(db, first, PASSWORD)).rejects.toMatchObject({
      problem: 'invalid_link',
    });
    await resetPassword(db, second, PASSWORD);
    expect((await signIn(s.slug, email)).ok).toBe(true);
  });
});
