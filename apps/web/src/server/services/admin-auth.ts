import type { PrismaClient, User } from '@trafiloop/db';
import { passwordSchema } from '@trafiloop/shared';
import { hashPassword } from '../crypto';
import { audit, type RequestContext } from '../messages';

export class SetupError extends Error {
  constructor(readonly problem: 'already_done' | 'email_taken' | 'weak_password') {
    super(problem);
    this.name = 'SetupError';
  }
}

export async function platformAdminCount(db: PrismaClient): Promise<number> {
  return db.user.count({ where: { isPlatformAdmin: true } });
}

/** Creates the first Super Admin. Works only while there is none. */
export async function createFirstAdmin(
  db: PrismaClient,
  input: { name: string; email: string; password: string },
  context: RequestContext = {},
): Promise<User> {
  if (!passwordSchema.safeParse(input.password).success) throw new SetupError('weak_password');
  const passwordHash = await hashPassword(input.password);
  return db.$transaction(async (tx) => {
    if ((await tx.user.count({ where: { isPlatformAdmin: true } })) > 0)
      throw new SetupError('already_done');
    const email = input.email.trim().toLowerCase();
    if (await tx.user.findUnique({ where: { email } })) throw new SetupError('email_taken');
    const user = await tx.user.create({
      data: {
        name: input.name.trim().slice(0, 120),
        email,
        passwordHash,
        emailVerifiedAt: new Date(),
        isPlatformAdmin: true,
      },
    });
    await audit(
      tx,
      {
        actorUserId: user.id,
        action: 'admin.created_first',
        entityType: 'user',
        entityId: user.id,
      },
      context,
    );
    return user;
  });
}
