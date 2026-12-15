import { NextRequest, NextResponse } from 'next/server';
import { specializations } from '@/data/specializations';
import { questions } from '@/data/questions';
import { scoreAnswers, type Answers } from '@/lib/scoring';

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json({ specializations, questions });
}

/**
 * POST { answers } where answers is either
 *  - an object { [questionId]: optionId }, or
 *  - an array of option ids in question order (legacy format).
 * Returns every specialization ranked by normalised match percentage.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body must be JSON' }, { status: 400 });
  }

  const raw = (body as { answers?: unknown })?.answers;
  let answers: Answers;
  if (Array.isArray(raw)) {
    answers = Object.fromEntries(
      questions.flatMap((q, i) => (typeof raw[i] === 'string' ? [[q.id, raw[i] as string]] : [])),
    );
  } else if (raw && typeof raw === 'object') {
    answers = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === 'string')) as Answers;
  } else {
    return NextResponse.json({ error: 'answers must be an object or array' }, { status: 400 });
  }

  const invalid = questions.filter((q) => answers[q.id] && !q.options.some((o) => o.id === answers[q.id]));
  if (invalid.length) {
    return NextResponse.json({ error: `Unknown option for: ${invalid.map((q) => q.id).join(', ')}` }, { status: 400 });
  }
  if (!questions.some((q) => answers[q.id])) {
    return NextResponse.json({ error: 'No answers given' }, { status: 400 });
  }

  const results = scoreAnswers(answers, questions, specializations);
  return NextResponse.json({ answered: Object.keys(answers).length, total: questions.length, results });
}
