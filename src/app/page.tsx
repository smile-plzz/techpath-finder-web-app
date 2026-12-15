import Link from 'next/link';
import { specializations } from '@/data/specializations';
import { questions } from '@/data/questions';
import SpecializationCard from '@/components/SpecializationCard';

const steps = [
  { title: 'Answer', body: `${questions.length} quick questions on what you enjoy, how you work and where you want to go.` },
  { title: 'Match', body: 'Each answer is weighted against every specialization and scored as a share of the best possible fit.' },
  { title: 'Explore', body: 'See why you matched, then dig into skills, tools, salaries and the career ladder for each path.' },
];

export default function HomePage() {
  return (
    <>
      <section className="animate-enter py-16 sm:py-24">
        <p className="text-sm font-medium text-accent">Career quiz · about 3 minutes</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Find the tech path that fits how you think.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted text-pretty">
          Get a ranked match across {specializations.length} specializations, with the reasons behind it and a clear
          view of where each path leads.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/quiz"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-fg px-6 font-medium text-bg transition-opacity hover:opacity-85"
          >
            Start the quiz
          </Link>
          <Link
            href="/specializations"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-6 font-medium transition-colors hover:bg-subtle"
          >
            Browse specializations
          </Link>
        </div>
      </section>

      <section aria-labelledby="how" className="border-t border-line py-12">
        <h2 id="how" className="text-sm font-medium text-muted">
          How it works
        </h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="text-sm tabular-nums text-muted">0{i + 1}</span>
              <h3 className="mt-1 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="paths" className="border-t border-line py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 id="paths" className="text-2xl font-semibold tracking-tight">
            Specializations
          </h2>
          <Link href="/specializations" className="shrink-0 text-sm text-muted hover:text-fg">
            Search all →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {specializations.map((spec) => (
            <SpecializationCard key={spec.id} specialization={spec} />
          ))}
        </div>
      </section>
    </>
  );
}
