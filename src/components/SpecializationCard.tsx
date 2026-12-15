import Link from 'next/link';
import type { Specialization } from '@/data/specializations';

export default function SpecializationCard({ specialization }: { specialization: Specialization }) {
  return (
    <Link
      href={`/specializations/${specialization.id}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-fg/25"
    >
      <h3 className="font-semibold tracking-tight">{specialization.name}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{specialization.description}</p>
      <div className="mt-auto flex items-center justify-between pt-5 text-sm">
        <span className="text-muted">
          Avg. <span className="font-medium text-fg">{specialization.averageSalary}</span>
        </span>
        <span aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-fg">
          →
        </span>
      </div>
    </Link>
  );
}
