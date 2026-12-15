import type { Metadata } from 'next';
import { specializations } from '@/data/specializations';
import SpecializationBrowser from '@/components/SpecializationBrowser';

export const metadata: Metadata = {
  title: 'Specializations',
  description: 'Browse and search tech specializations by name, skill, tool or job title.',
};

export default function SpecializationsPage() {
  return (
    <div className="py-10 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Specializations</h1>
      <p className="mt-2 text-muted">Search by name, skill, tool or job title.</p>
      <SpecializationBrowser specializations={specializations} />
    </div>
  );
}
