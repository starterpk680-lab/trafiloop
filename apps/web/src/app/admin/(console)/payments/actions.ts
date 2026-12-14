'use server';

import { revalidatePath } from 'next/cache';
import type { ActionState } from '@/components/action-form';
import { requireAdmin } from '@/server/auth/admin';
import { requestContext } from '@/server/auth/cookies';
import { db } from '@/server/db';
import { appUrl } from '@/server/env';
import {
  BILLING_MESSAGES,
  BillingError,
  confirmBankTransfer,
  recordManualPayment,
  rejectBankTransfer,
  type PaymentOutcome,
} from '@/server/services/billing';

async function admin() {
  const session = await requireAdmin();
  return { adminId: session.userId, ctx: await requestContext() };
}

function result(outcome: PaymentOutcome): ActionState {
  revalidatePath('/admin/payments');
  if (outcome.status === 'applied')
    return { success: 'Payment confirmed. The school has full access again.' };
  if (outcome.status === 'already_applied')
    return { success: 'This payment was already confirmed.' };
  return { error: outcome.reason };
}

function problem(error: unknown): ActionState {
  if (error instanceof BillingError) return { error: BILLING_MESSAGES[error.problem] };
  throw error;
}

export async function confirmTransfer(form: FormData): Promise<ActionState> {
  const { adminId, ctx } = await admin();
  try {
    return result(
      await confirmBankTransfer(
        db(),
        { paymentId: String(form.get('paymentId') ?? ''), adminId, appUrl: appUrl() },
        ctx,
      ),
    );
  } catch (error) {
    return problem(error);
  }
}

export async function rejectTransfer(form: FormData): Promise<ActionState> {
  const { adminId, ctx } = await admin();
  try {
    const changed = await rejectBankTransfer(
      db(),
      {
        paymentId: String(form.get('paymentId') ?? ''),
        adminId,
        reason: String(form.get('reason') ?? ''),
      },
      ctx,
    );
    revalidatePath('/admin/payments');
    return changed ? { success: 'Marked as not received. The school has been told.' } : {};
  } catch (error) {
    return problem(error);
  }
}

export async function recordPaymentManually(form: FormData): Promise<ActionState> {
  const { adminId, ctx } = await admin();
  try {
    return result(
      await recordManualPayment(
        db(),
        {
          invoiceId: String(form.get('invoiceId') ?? ''),
          reference: String(form.get('reference') ?? ''),
          adminId,
          appUrl: appUrl(),
        },
        ctx,
      ),
    );
  } catch (error) {
    return problem(error);
  }
}
