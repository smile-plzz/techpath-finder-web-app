import type { Question } from '@/data/questions';

/** Answers keyed by question id, value is the chosen option id. */
export type Answers = Record<string, string>;

export interface SpecSummary {
  id: string;
  name: string;
}

export interface MatchResult {
  id: string;
  name: string;
  /** Raw weighted points earned. */
  score: number;
  /** Highest points this specialization could earn from the questions answered. */
  max: number;
  /** score / max, 0-100. Normalised so specializations that appear in fewer options are not penalised. */
  percent: number;
  /** Option texts that contributed most to this match, strongest first. */
  reasons: string[];
}

/** Best possible weight per specialization for each question, summed over the given questions. */
export function maxScores(questions: Question[]): Record<string, number> {
  const max: Record<string, number> = {};
  for (const q of questions) {
    const best: Record<string, number> = {};
    for (const option of q.options) {
      for (const s of option.specializations) {
        best[s.id] = Math.max(best[s.id] ?? 0, s.weight);
      }
    }
    for (const [id, w] of Object.entries(best)) max[id] = (max[id] ?? 0) + w;
  }
  return max;
}

/**
 * Score answers against every specialization.
 *
 * Raw sums favour specializations that are reachable from more questions
 * (e.g. AI/ML can reach 45 points, Computer Forensics only 35), so ranking uses
 * the share of the achievable maximum instead. Ties fall back to raw score.
 */
export function scoreAnswers(
  answers: Answers,
  questions: Question[],
  specs: SpecSummary[],
): MatchResult[] {
  const answered = questions.filter((q) => answers[q.id]);
  const max = maxScores(answered);
  const score: Record<string, number> = {};
  const contributions: Record<string, { text: string; weight: number }[]> = {};

  for (const q of answered) {
    const option = q.options.find((o) => o.id === answers[q.id]);
    if (!option) continue;
    for (const s of option.specializations) {
      score[s.id] = (score[s.id] ?? 0) + s.weight;
      (contributions[s.id] ??= []).push({ text: option.text, weight: s.weight });
    }
  }

  return specs
    .map((spec) => {
      const earned = score[spec.id] ?? 0;
      const possible = max[spec.id] ?? 0;
      return {
        id: spec.id,
        name: spec.name,
        score: earned,
        max: possible,
        percent: possible > 0 ? Math.round((earned / possible) * 100) : 0,
        reasons: (contributions[spec.id] ?? [])
          .sort((a, b) => b.weight - a.weight)
          .slice(0, 3)
          .map((c) => c.text),
      };
    })
    .sort((a, b) => b.percent - a.percent || b.score - a.score);
}
