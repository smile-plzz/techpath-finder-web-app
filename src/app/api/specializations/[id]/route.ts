import { NextResponse } from 'next/server';
import { specializations } from '@/data/specializations';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const specialization = specializations.find((spec) => spec.id === id);
  if (!specialization) {
    return NextResponse.json({ error: 'Specialization not found' }, { status: 404 });
  }
  return NextResponse.json({ specialization });
}
