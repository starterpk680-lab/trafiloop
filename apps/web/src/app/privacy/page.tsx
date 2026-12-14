import { PRIVACY_VERSION } from '@trafiloop/shared';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';

export const metadata: Metadata = { title: 'Privacy policy' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated={PRIVACY_VERSION}>
      <p>
        This policy explains what personal data Trafiloop collects, why, and what choices people
        have. It covers people who register an institute and people who use an institute&apos;s
        workspace.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          Registration details: the institute&apos;s name, address and contact details, and the
          administrator&apos;s name, designation, email and mobile number.
        </li>
        <li>
          Account and security data: email address, a one-way hash of the password, sign-in times,
          IP addresses and browser details, kept to protect accounts and investigate misuse.
        </li>
        <li>
          Data an institute enters about its students, guardians and staff. The institute decides
          what to enter and is responsible for it; we process it only to provide the service.
        </li>
        <li>
          Billing data: plan, invoices and payment status. Card details are handled by the payment
          provider and never stored by us.
        </li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>
          To review applications, run workspaces and send service emails such as verification links,
          approval notices, trial reminders and invoices.
        </li>
        <li>
          To keep the service secure, including rate limits, sign-in monitoring and audit records of
          important actions.
        </li>
        <li>We do not sell personal data and do not use institute data for advertising.</li>
      </ul>
      <h2>Separation between institutes</h2>
      <p>
        Every record belongs to one institute. The application checks this on every request, so one
        institute cannot see another&apos;s data.
      </p>
      <h2>Sharing</h2>
      <ul>
        <li>
          Hosting, email delivery and payment providers process data for us under contract, only as
          needed to provide the service.
        </li>
        <li>We disclose data to authorities only when the law requires it.</li>
      </ul>
      <h2>Keeping and deleting data</h2>
      <ul>
        <li>
          Applications that are never confirmed are deleted after the verification link expires.
        </li>
        <li>
          Institute data is kept while the subscription is active or restricted, and exported or
          deleted on written request after it ends.
        </li>
        <li>
          Security and audit records are kept for as long as needed to protect the service and meet
          legal duties.
        </li>
      </ul>
      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may ask to see, correct, export or delete your personal
        data, or object to how it is used. Students, guardians and staff should first contact their
        institute, which controls their records. Administrators can contact us through the support
        address in their emails.
      </p>
      <h2>Changes</h2>
      <p>We will email workspace owners before a material change to this policy takes effect.</p>
    </LegalPage>
  );
}
