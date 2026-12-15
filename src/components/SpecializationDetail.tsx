'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { Specialization } from '@/data/specializations';
import type { CareerJump, CareerPathStep } from '@/data/careerGrowth';

export type ResolvedJump = CareerJump & { toName: string; toHref: string | null };

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'skills', label: 'Skills & tools' },
  { id: 'career', label: 'Career' },
  { id: 'growth', label: 'Growth' },
] as const;
type TabId = (typeof tabs)[number]['id'];

const isTab = (v: string): v is TabId => tabs.some((t) => t.id === v);

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h3 className="text-sm font-medium text-muted">{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed">
            <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-muted" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Chips({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-muted">{title}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Prose({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <h3 className="text-sm font-medium text-muted">{title}</h3>
      <p className="mt-3 leading-relaxed">{body}</p>
    </section>
  );
}

const difficultyStyle: Record<CareerJump['transitionDifficulty'], string> = {
  Easy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  Medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  Hard: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
};

interface Props {
  specialization: Specialization;
  ladder: CareerPathStep[];
  jumps: ResolvedJump[];
}

export default function SpecializationDetail({ specialization: s, ladder, jumps }: Props) {
  const [active, setActive] = useState<TabId>('overview');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  // Deep links: /specializations/x#growth opens the Growth tab.
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1);
      if (isTab(hash)) {
        setActive(hash);
        if (hash !== 'overview') tabBarRef.current?.scrollIntoView({ block: 'start' });
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const select = (id: TabId, focus = false) => {
    setActive(id);
    history.replaceState(null, '', id === 'overview' ? window.location.pathname : `#${id}`);
    const i = tabs.findIndex((t) => t.id === id);
    tabRefs.current[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === active);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    select(tabs[(next + tabs.length) % tabs.length].id, true);
  };

  return (
    <article className="mt-4">
      <header className="animate-enter">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{s.name}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted text-pretty">{s.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          <div className="bg-surface p-4">
            <dt className="text-xs text-muted">Average salary</dt>
            <dd className="mt-1 font-semibold">{s.averageSalary}</dd>
          </div>
          <div className="bg-surface p-4">
            <dt className="text-xs text-muted">Job titles</dt>
            <dd className="mt-1 font-semibold">{s.jobTitles.length}</dd>
          </div>
          <div className="col-span-2 bg-surface p-4 sm:col-span-1">
            <dt className="text-xs text-muted">Typical first role</dt>
            <dd className="mt-1 truncate font-semibold">{ladder[0]?.title ?? s.jobTitles[0]}</dd>
          </div>
        </dl>
      </header>

      <div ref={tabBarRef} className="sticky top-14 z-30 -mx-4 mt-8 scroll-mt-14 border-b border-line bg-bg/90 backdrop-blur-md sm:-mx-6">
        <div role="tablist" aria-label="Sections" onKeyDown={onKeyDown} className="no-scrollbar flex gap-1 overflow-x-auto px-4 sm:px-6">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${uid}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={active === t.id}
              aria-controls={`${uid}-panel`}
              tabIndex={active === t.id ? 0 : -1}
              onClick={() => select(t.id)}
              className={`relative h-12 shrink-0 px-3 text-sm transition-colors ${
                active === t.id ? 'font-medium text-fg' : 'text-muted hover:text-fg'
              }`}
            >
              {t.label}
              {active === t.id && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-fg" />}
            </button>
          ))}
        </div>
      </div>

      <div
        key={active}
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${active}`}
        tabIndex={0}
        className="animate-enter mt-8 outline-none"
      >
        {active === 'overview' && (
          <div className="grid gap-10 md:grid-cols-2">
            <List title="Common job titles" items={s.jobTitles} />
            <List title="Suits people who are" items={s.suitableFor} />
            <List title="Typical requirements" items={s.requirements} />
          </div>
        )}

        {active === 'skills' && (
          <div className="space-y-10">
            <Chips title="Key skills" items={s.skills} />
            <Chips title="Tools & technologies" items={s.tools} />
            <List title="Challenges to expect" items={s.challenges} />
          </div>
        )}

        {active === 'career' && (
          <div className="grid gap-10 md:grid-cols-2">
            <Prose title="Future outlook" body={s.futureOutlook} />
            <Prose title="Growth trajectory" body={s.growthTrajectory} />
            <List title="What you might build" items={s.keyProjects} />
            <List title="Recommended certifications" items={s.certifications} />
            {s.externalResources.length > 0 && (
              <section className="md:col-span-2">
                <h3 className="text-sm font-medium text-muted">Resources</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {s.externalResources.map((r) => (
                    <li key={r.url}>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-fg/25"
                      >
                        <span>{r.name}</span>
                        <span aria-hidden className="text-muted">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {active === 'growth' && (
          <div className="space-y-12">
            {ladder.length === 0 && jumps.length === 0 ? (
              <p className="text-muted">No career growth data for this specialization yet.</p>
            ) : null}

            {ladder.length > 0 && (
              <section>
                <h3 className="text-sm font-medium text-muted">Career ladder</h3>
                <ol className="mt-4">
                  {ladder.map((step, i) => (
                    <li key={step.id} className="relative pb-8 pl-8 last:pb-0">
                      {i < ladder.length - 1 && <span aria-hidden className="absolute left-[7px] top-5 h-full w-px bg-line" />}
                      <span aria-hidden className="absolute left-0 top-1.5 size-[15px] rounded-full border-2 border-fg bg-bg" />
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h4 className="font-semibold">{step.title}</h4>
                        <span className="text-sm tabular-nums text-muted">{step.typicalYearsOfExperience}</span>
                      </div>
                      {step.averageSalaryRange && <p className="mt-0.5 text-sm font-medium">{step.averageSalaryRange}</p>}
                      <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {step.requiredSkills.map((sk) => (
                          <li key={sk} className="rounded-md bg-subtle px-2 py-1 text-xs">
                            {sk}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {jumps.length > 0 && (
              <section>
                <h3 className="text-sm font-medium text-muted">Where you can move next</h3>
                <ul className="mt-4 grid gap-3 md:grid-cols-2">
                  {jumps.map((j) => (
                    <li key={j.id} className="rounded-2xl border border-line bg-surface p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-semibold">
                          {j.toHref ? (
                            <Link href={j.toHref} className="hover:underline">
                              {j.toName}
                            </Link>
                          ) : (
                            j.toName
                          )}
                        </h4>
                        <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${difficultyStyle[j.transitionDifficulty]}`}>
                          {j.transitionDifficulty}
                        </span>
                      </div>
                      {j.notes && <p className="mt-2 text-sm leading-relaxed text-muted">{j.notes}</p>}
                      <p className="mt-3 text-xs text-muted">
                        Shared skills: <span className="text-fg">{j.commonSkillsOverlap.join(', ')}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
