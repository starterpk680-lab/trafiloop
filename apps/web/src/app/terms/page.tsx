import { TERMS_VERSION } from '@trafiloop/shared';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal-page';

export const metadata: Metadata = { title: 'Terms and conditions' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms and conditions" updated={TERMS_VERSION}>
      <p>
        These terms apply when an institute registers for and uses Trafiloop, an online school
        management service. By registering, the person submitting the application confirms that they
        may act for the institute and accepts these terms on its behalf.
      </p>
      <h2>1. Registration and approval</h2>
      <ul>
        <li>
          Every application is reviewed by our team. We may approve, reject or ask for more
          information.
        </li>
        <li>The details given at registration must be true and kept up to date.</li>
        <li>
          A workspace address (for example trafiloop.org/your-school) is held for the institute once
          its email is confirmed, and released if the application is rejected or not confirmed in
          time.
        </li>
      </ul>
      <h2>2. Free trial</h2>
      <ul>
        <li>
          The free trial starts on the day the application is approved and lasts for the number of
          days shown at approval, normally seven.
        </li>
        <li>
          When the trial ends without a paid subscription, the workspace moves to a short grace
          period and then to a restricted mode where only billing is available. Data is kept and
          becomes available again after payment.
        </li>
      </ul>
      <h2>3. Subscriptions and payment</h2>
      <ul>
        <li>
          Prices, limits and billing periods are those shown on the plan at the time of purchase.
        </li>
        <li>Subscriptions renew for the same period unless cancelled before the renewal date.</li>
        <li>
          Unpaid subscriptions move to the restricted mode described above; we do not delete data
          because a payment is late.
        </li>
      </ul>
      <h2>4. The institute&apos;s data</h2>
      <ul>
        <li>
          The institute owns the records it enters about its students, staff, fees and finances.
        </li>
        <li>Each institute&apos;s data is kept separate from every other institute&apos;s.</li>
        <li>
          The institute is responsible for having the right to enter personal data about students,
          guardians and staff, and for the accuracy of that data.
        </li>
        <li>
          On written request after the subscription ends, we export or delete the institute&apos;s
          data.
        </li>
      </ul>
      <h2>5. Acceptable use</h2>
      <ul>
        <li>
          Do not try to reach another institute&apos;s workspace or data, test the service&apos;s
          security without our written permission, or overload it.
        </li>
        <li>Do not use the service to send unsolicited messages or to store unlawful content.</li>
        <li>
          We may suspend a workspace that breaks these rules, after notice where the law allows.
        </li>
      </ul>
      <h2>6. Service and liability</h2>
      <ul>
        <li>
          We work to keep the service available and secure, and take regular backups, but we do not
          promise it will be uninterrupted.
        </li>
        <li>
          To the extent the law allows, our total liability is limited to the fees paid for the
          service in the twelve months before the claim.
        </li>
      </ul>
      <h2>7. Changes</h2>
      <p>
        We may update these terms. We will tell workspace owners by email before a material change
        takes effect. The version date at the top shows which version applies.
      </p>
    </LegalPage>
  );
}
