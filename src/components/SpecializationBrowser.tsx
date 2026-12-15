'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import type { Specialization } from '@/data/specializations';
import SpecializationCard from './SpecializationCard';

function haystack(s: Specialization) {
  return [s.name, s.description, ...s.skills, ...s.tools, ...s.jobTitles].join(' ').toLowerCase();
}

export default function SpecializationBrowser({ specializations }: { specializations: Specialization[] }) {
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const index = useMemo(() => specializations.map((s) => ({ s, text: haystack(s) })), [specializations]);

  const terms = deferred.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length ? index.filter(({ text }) => terms.every((t) => text.includes(t))).map((r) => r.s) : specializations;

  return (
    <>
      <div className="sticky top-14 z-30 -mx-4 mt-6 bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <label htmlFor="search" className="sr-only">
          Search specializations
        </label>
        <div className="relative">
          <svg
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="search"
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="e.g. Python, Unity, penetration tester"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-base outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
        </div>
        <p aria-live="polite" className="mt-2 text-xs text-muted">
          {results.length} of {specializations.length}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center">
          <p className="font-medium">No matches for “{deferred}”</p>
          <button type="button" onClick={() => setQuery('')} className="mt-3 text-sm text-accent hover:underline">
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((spec) => (
            <SpecializationCard key={spec.id} specialization={spec} />
          ))}
        </div>
      )}
    </>
  );
}
