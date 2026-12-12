import { useMemo } from 'react';
import { scoreBreed } from './matching';
import { useMyAnswers } from './myAnswers';

// Map of breed id -> scored breed for the visitor's saved answers (empty if no quiz yet).
export function useMatchScores(breeds) {
  const answers = useMyAnswers();
  const scores = useMemo(() => {
    const map = new Map();
    if (!answers) return map;
    for (const b of breeds) map.set(String(b.id), scoreBreed(b, answers));
    return map;
  }, [breeds, answers]);
  return { answers, scores };
}
