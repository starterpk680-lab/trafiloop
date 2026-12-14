import { Building2, CalendarCheck, ShieldCheck } from 'lucide-react';
import { FadeIn } from './fade-in';

const points = [
  {
    icon: Building2,
    title: 'One platform, every kind of institute',
    body: 'Schools, academies, centers and coaching institutes each get their own workspace and web address.',
  },
  {
    icon: ShieldCheck,
    title: 'Every workspace kept apart',
    body: 'Each institute sees only its own data, enforced by the server and the database.',
  },
  {
    icon: CalendarCheck,
    title: 'Seven days free after approval',
    body: 'The free trial starts when your workspace is approved, not when you apply.',
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-16 px-6 py-20">
      <FadeIn>
        <p className="text-sm font-medium text-primary">Trafiloop</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          School management for institutes around the world
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground text-pretty">
          Registration for new institutes opens soon.
        </p>
      </FadeIn>
      <ul className="grid gap-6 sm:grid-cols-3">
        {points.map(({ icon: Icon, title, body }, index) => (
          <FadeIn
            as="li"
            key={title}
            delay={0.1 * (index + 1)}
            className="rounded-xl border bg-card p-6"
          >
            <Icon aria-hidden className="size-6 text-primary" />
            <h2 className="mt-4 font-medium">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{body}</p>
          </FadeIn>
        ))}
      </ul>
    </main>
  );
}
