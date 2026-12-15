import type { Metadata } from 'next';
import { questions } from '@/data/questions';
import { specializations } from '@/data/specializations';
import Quiz from '@/components/Quiz';

export const metadata: Metadata = {
  title: 'Career quiz',
  description: `Answer ${questions.length} questions to see which tech specializations fit you best.`,
};

export default function QuizPage() {
  const specs = specializations.map(({ id, name, description, averageSalary }) => ({ id, name, description, averageSalary }));
  return <Quiz questions={questions} specs={specs} />;
}
