import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { specializations } from '@/data/specializations';
import { careerGrowthData } from '@/data/careerGrowth';
import SpecializationDetail, { type ResolvedJump } from '@/components/SpecializationDetail';

type Params = Promise<{ id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return specializations.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const spec = specializations.find((s) => s.id === id);
  return spec ? { title: spec.name, description: spec.description } : {};
}

const titleCase = (id: string) => id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default async function SpecializationPage({ params }: { params: Params }) {
  const { id } = await params;
  const spec = specializations.find((s) => s.id === id);
  if (!spec) notFound();

  const growth = careerGrowthData.find((g) => g.specializationId === spec.id) ?? null;
  const jumps: ResolvedJump[] =
    growth?.careerJumps.map((j) => {
      const target = specializations.find((s) => s.id === j.toSpecializationId);
      return { ...j, toName: target?.name ?? titleCase(j.toSpecializationId), toHref: target ? `/specializations/${target.id}` : null };
    }) ?? [];

  return (
    <div className="py-8 sm:py-12">
      <Link href="/specializations" className="inline-flex h-10 items-center gap-1 text-sm text-muted hover:text-fg">
        ← All specializations
      </Link>
      <SpecializationDetail specialization={spec} ladder={growth?.careerPaths ?? []} jumps={jumps} />
    </div>
  );
}
