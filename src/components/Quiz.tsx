'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '@/data/questions';
import { scoreAnswers, type Answers } from '@/lib/scoring';

interface SpecInfo {
  id: string;
  name: string;
  description: string;
  averageSalary: string;
}

interface Saved {
  answers: Answers;
  index: number;
  done: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'pathfinder:quiz:v2';
const ADVANCE_DELAY = 220;

function load(questions: Question[]): Saved | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    // Drop answers to questions or options that no longer exist.
    const answers: Answers = {};
    for (const q of questions) {
      const a = saved.answers?.[q.id];
      if (a && q.options.some((o) => o.id === a)) answers[q.id] = a;
    }
    if (!Object.keys(answers).length) return null;
    const done = questions.every((q) => answers[q.id]);
    return { answers, index: Math.min(saved.index ?? 0, questions.length - 1), done, updatedAt: saved.updatedAt ?? Date.now() };
  } catch {
    return null;
  }
}

function persist(value: Saved | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable (private mode): quiz still works, just not resumable */
  }
}

type Phase = 'loading' | 'resume' | 'quiz' | 'results';

export default function Quiz({ questions, specs }: { questions: Question[]; specs: SpecInfo[] }) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [saved, setSaved] = useState<Saved | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);

  const total = questions.length;
  const question = questions[index];
  const answeredCount = questions.filter((q) => answers[q.id]).length;

  // Read storage after mount so server and client markup match.
  useEffect(() => {
    const s = load(questions);
    setSaved(s);
    setPhase(s ? 'resume' : 'quiz');
  }, [questions]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  const goTo = useCallback((i: number) => {
    setIndex(i);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  }, []);

  const finish = useCallback(
    (final: Answers) => {
      persist({ answers: final, index: total - 1, done: true, updatedAt: Date.now() });
      setPhase('results');
      window.scrollTo({ top: 0 });
    },
    [total],
  );

  const next = useCallback(
    (current: Answers = answers) => {
      if (!question || !current[question.id]) return;
      if (index < total - 1) goTo(index + 1);
      else finish(current);
    },
    [answers, finish, goTo, index, question, total],
  );

  const back = useCallback(() => {
    window.clearTimeout(advanceTimer.current);
    if (index > 0) goTo(index - 1);
  }, [goTo, index]);

  const choose = useCallback(
    (optionId: string) => {
      const updated = { ...answers, [question.id]: optionId };
      setAnswers(updated);
      persist({ answers: updated, index, done: false, updatedAt: Date.now() });
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => next(updated), ADVANCE_DELAY);
    },
    [answers, index, next, question],
  );

  const restart = () => {
    window.clearTimeout(advanceTimer.current);
    persist(null);
    setSaved(null);
    setAnswers({});
    setIndex(0);
    setPhase('quiz');
    window.scrollTo({ top: 0 });
  };

  // Keyboard: 1-9 picks an option, Enter/→ continues, ←/Backspace goes back.
  useEffect(() => {
    if (phase !== 'quiz' || !question) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) {
        e.preventDefault();
        choose(question.options[n - 1].id);
      } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement))) {
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        back();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, choose, next, phase, question]);

  if (phase === 'loading') {
    return <div className="mx-auto max-w-2xl py-10 sm:py-14" aria-busy="true" />;
  }

  if (phase === 'resume' && saved) {
    const count = Object.keys(saved.answers).length;
    return (
      <div className="animate-enter mx-auto max-w-2xl py-10 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight">{saved.done ? 'Welcome back' : 'Pick up where you left off?'}</h1>
        <p className="mt-2 text-muted">
          {saved.done
            ? 'You finished the quiz earlier. Your answers are saved on this device.'
            : `You answered ${count} of ${total} questions. Your answers are saved on this device.`}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setAnswers(saved.answers);
              if (saved.done) {
                setPhase('results');
              } else {
                const firstOpen = questions.findIndex((q) => !saved.answers[q.id]);
                setIndex(firstOpen === -1 ? saved.index : firstOpen);
                setPhase('quiz');
              }
            }}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-fg px-6 font-medium text-bg transition-opacity hover:opacity-85"
          >
            {saved.done ? 'See my results' : `Continue (${count}/${total})`}
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-6 font-medium transition-colors hover:bg-subtle"
          >
            Start over
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    return <Results answers={answers} questions={questions} specs={specs} onRestart={restart} onReview={() => { setPhase('quiz'); goTo(0); }} />;
  }

  const selected = answers[question.id];
  const progress = ((index + (selected ? 1 : 0)) / total) * 100;

  return (
    <div className="mx-auto max-w-2xl py-8 sm:py-12">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">
          Question {index + 1} of {total}
        </span>
        <span className="tabular-nums">{answeredCount} answered</span>
      </div>
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        className="mt-3 h-1 overflow-hidden rounded-full bg-subtle"
      >
        <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div key={question.id} className="animate-enter">
        <h1
          ref={headingRef}
          tabIndex={-1}
          id="question"
          className="mt-8 text-2xl font-semibold tracking-tight text-balance outline-none sm:text-3xl"
        >
          {question.text}
        </h1>
        <p className="mt-2 text-sm text-muted">Pick the one that fits best.</p>

        <div role="radiogroup" aria-labelledby="question" className="mt-6 space-y-2.5">
          {question.options.map((option, i) => {
            const isSelected = selected === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => choose(option.id)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors active:scale-[0.99] ${
                  isSelected ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-fg/25'
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-md border text-xs tabular-nums ${
                    isSelected ? 'border-accent bg-accent text-accent-fg' : 'border-line text-muted'
                  }`}
                >
                  {isSelected ? '✓' : i + 1}
                </span>
                <span className="leading-snug">{option.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-8 flex items-center justify-between gap-3 border-t border-line bg-bg/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
        <button
          type="button"
          onClick={back}
          disabled={index === 0}
          className="inline-flex h-12 items-center rounded-xl px-4 font-medium text-muted transition-colors hover:text-fg disabled:invisible"
        >
          ← Back
        </button>
        <span className="hidden text-xs text-muted sm:block">Keys 1–{question.options.length} to answer</span>
        <button
          type="button"
          onClick={() => next()}
          disabled={!selected}
          className="inline-flex h-12 items-center rounded-xl bg-fg px-6 font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-30"
        >
          {index === total - 1 ? 'See results' : 'Next →'}
        </button>
      </div>
    </div>
  );
}

function Results({
  answers,
  questions,
  specs,
  onRestart,
  onReview,
}: {
  answers: Answers;
  questions: Question[];
  specs: SpecInfo[];
  onRestart: () => void;
  onReview: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const results = useMemo(() => scoreAnswers(answers, questions, specs), [answers, questions, specs]);
  const [top, second] = results;
  const topSpec = specs.find((s) => s.id === top.id)!;
  const closeCall = second && top.percent - second.percent <= 5;
  const shown = showAll ? results : results.slice(0, 5);

  return (
    <div className="animate-enter mx-auto max-w-2xl py-10 sm:py-14">
      <p className="text-sm font-medium text-accent">Your best match</p>
      <div className="mt-2 flex items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{top.name}</h1>
        <span className="shrink-0 text-3xl font-semibold tabular-nums sm:text-4xl">{top.percent}%</span>
      </div>
      <p className="mt-4 leading-relaxed text-muted">{topSpec.description}</p>

      {top.reasons.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-medium text-muted">Why this fits</h2>
          <ul className="mt-3 space-y-2">
            {top.reasons.map((r) => (
              <li key={r} className="flex gap-3">
                <span aria-hidden className="text-accent">✓</span>
                <span>You chose “{r}”</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {closeCall && (
        <p className="mt-4 rounded-xl bg-subtle px-4 py-3 text-sm">
          Close call: <strong className="font-medium">{second.name}</strong> is only {top.percent - second.percent} percentage
          {top.percent - second.percent === 1 ? ' point' : ' points'} behind. Worth exploring both.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/specializations/${top.id}`}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-fg px-6 font-medium text-bg transition-opacity hover:opacity-85"
        >
          Explore {top.name}
        </Link>
        <Link
          href={`/specializations/${top.id}#growth`}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-6 font-medium transition-colors hover:bg-subtle"
        >
          See career growth
        </Link>
      </div>

      <section aria-labelledby="ranking" className="mt-14">
        <h2 id="ranking" className="text-lg font-semibold tracking-tight">
          All matches
        </h2>
        <p className="mt-1 text-sm text-muted">
          Match = points earned ÷ the most each specialization could earn from your {questions.length} answers.
        </p>
        <ol className="mt-5 divide-y divide-line">
          {shown.map((r, i) => (
            <li key={r.id}>
              <Link href={`/specializations/${r.id}`} className="group flex min-h-14 items-center gap-4 py-3">
                <span className="w-5 text-sm tabular-nums text-muted">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-medium group-hover:underline">{r.name}</span>
                    <span className="text-sm tabular-nums text-muted">{r.percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle">
                    <div
                      className={`h-full rounded-full ${i === 0 ? 'bg-accent' : 'bg-fg/30'}`}
                      style={{ width: `${Math.max(r.percent, 2)}%` }}
                    />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        {results.length > 5 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="mt-2 h-11 text-sm font-medium text-accent hover:underline"
          >
            {showAll ? 'Show top 5' : `Show all ${results.length}`}
          </button>
        )}
      </section>

      <div className="mt-12 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
        <button
          type="button"
          onClick={onReview}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-6 font-medium transition-colors hover:bg-subtle"
        >
          Review my answers
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex h-12 items-center justify-center rounded-xl px-6 font-medium text-muted transition-colors hover:text-fg"
        >
          Retake quiz
        </button>
      </div>
    </div>
  );
}
