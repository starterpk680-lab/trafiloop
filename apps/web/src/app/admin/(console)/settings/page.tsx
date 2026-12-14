import { formatMoney } from '@trafiloop/shared';
import { Input, Label, Select, Textarea } from '@trafiloop/ui/components/input';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/server/auth/admin';
import { db } from '@/server/db';
import { getSettings } from '@/server/settings';
import { PageTitle } from '../ui';
import { savePlan, savePrice, saveSettings } from './actions';
import { ActionForm } from './forms';

export const metadata = { title: 'Plans and settings' };

export default async function SettingsPage() {
  await requireAdmin();
  const [settings, plans] = await Promise.all([
    getSettings(db()),
    db().subscriptionPlan.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { prices: { orderBy: [{ currency: 'asc' }, { interval: 'asc' }] } },
    }),
  ]);

  return (
    <>
      <PageTitle
        title="Plans and settings"
        description="Trial rules, plan limits and prices. Every change is kept in the audit history."
      />

      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Trial and registration</h2>
        <ActionForm
          action={saveSettings}
          submit="Save settings"
          className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Field
            label="Free trial length (days)"
            hint="Counted from approval. A plan can set its own."
          >
            <Input
              type="number"
              name="trial.duration_days"
              min={1}
              max={365}
              defaultValue={settings['trial.duration_days']}
            />
          </Field>
          <Field label="Grace period after the trial (days)">
            <Input
              type="number"
              name="trial.grace_days"
              min={0}
              max={90}
              defaultValue={settings['trial.grace_days']}
            />
          </Field>
          <label className="flex items-center gap-3 self-end pb-2 text-sm">
            <input
              type="checkbox"
              name="trial.grace_enabled"
              defaultChecked={settings['trial.grace_enabled']}
              className="size-4"
            />
            Give expired trials a grace period
          </label>
          <Field
            label="Hours to confirm the email"
            hint="Unconfirmed applications are removed after this"
          >
            <Input
              type="number"
              name="registration.verification_hours"
              min={1}
              max={720}
              defaultValue={settings['registration.verification_hours']}
            />
          </Field>
          <Field label="Days a rejected address stays held">
            <Input
              type="number"
              name="registration.rejected_hold_days"
              min={0}
              max={365}
              defaultValue={settings['registration.rejected_hold_days']}
            />
          </Field>
        </ActionForm>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {plans.map((plan) => (
          <section key={plan.id} className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{plan.name}</h2>
              <span className="text-xs text-muted-foreground">
                {plan.isActive ? 'Offered' : 'Hidden'}
              </span>
            </div>
            <ActionForm
              action={savePlan}
              submit="Save plan"
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <input type="hidden" name="planId" value={plan.id} />
              <Field label="Name">
                <Input name="name" defaultValue={plan.name} required />
              </Field>
              <Field label="Trial days for this plan" hint="Empty uses the platform setting">
                <Input
                  type="number"
                  name="trialDurationDays"
                  min={0}
                  defaultValue={plan.trialDurationDays ?? ''}
                />
              </Field>
              <Field label="Students" hint="Empty means unlimited">
                <Input
                  type="number"
                  name="studentLimit"
                  min={0}
                  defaultValue={plan.studentLimit ?? ''}
                />
              </Field>
              <Field label="Staff">
                <Input
                  type="number"
                  name="staffLimit"
                  min={0}
                  defaultValue={plan.staffLimit ?? ''}
                />
              </Field>
              <Field label="Campuses">
                <Input
                  type="number"
                  name="campusLimit"
                  min={0}
                  defaultValue={plan.campusLimit ?? ''}
                />
              </Field>
              <Field label="Storage (MB)">
                <Input
                  type="number"
                  name="storageLimitMb"
                  min={0}
                  defaultValue={plan.storageLimitMb ?? ''}
                />
              </Field>
              <Field label="Description shown to schools" wide>
                <Textarea name="description" defaultValue={plan.description ?? ''} />
              </Field>
              <label className="flex items-center gap-3 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={plan.isActive}
                  className="size-4"
                />
                Offer this plan to schools
              </label>
            </ActionForm>

            <h3 className="mt-6 text-sm font-semibold">Prices</h3>
            {plan.prices.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No prices yet. Schools cannot buy this plan until it has one.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {plan.prices.map((p) => (
                  <li key={p.id} className={p.isActive ? '' : 'text-muted-foreground line-through'}>
                    {formatMoney(p.amountMinor, p.currency)}{' '}
                    {p.interval === 'monthly' ? 'per month' : 'per year'}
                  </li>
                ))}
              </ul>
            )}
            <ActionForm
              action={savePrice}
              submit="Set price"
              className="mt-3 grid grid-cols-3 gap-2"
            >
              <input type="hidden" name="planId" value={plan.id} />
              <Input
                name="currency"
                placeholder="USD"
                maxLength={3}
                required
                aria-label="Currency"
              />
              <Select name="interval" aria-label="Billing period" defaultValue="monthly">
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </Select>
              <Input
                name="amount"
                type="number"
                step="0.01"
                min={0}
                placeholder="Amount"
                required
                aria-label="Amount"
              />
            </ActionForm>
            <p className="mt-2 text-xs text-muted-foreground">
              Set an amount of 0 to stop offering that price.
            </p>
          </section>
        ))}
      </div>
    </>
  );
}

function Field({
  label,
  hint,
  wide,
  children,
}: {
  label: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`block space-y-2 ${wide ? 'sm:col-span-2' : ''}`}>
      <Label as="span">{label}</Label>
      {children}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}
