import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-muted">That path does not exist. Try one of these instead.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/quiz" className="inline-flex h-12 items-center justify-center rounded-xl bg-fg px-6 font-medium text-bg">
          Take the quiz
        </Link>
        <Link href="/specializations" className="inline-flex h-12 items-center justify-center rounded-xl border border-line px-6 font-medium">
          Browse specializations
        </Link>
      </div>
    </div>
  );
}
