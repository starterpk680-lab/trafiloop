import { redirect } from 'next/navigation';

/** The authenticator step was removed; old links land on the dashboard. */
export default function MfaPage(): never {
  redirect('/admin');
}
