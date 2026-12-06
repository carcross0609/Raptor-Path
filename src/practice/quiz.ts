import { createRng } from '../lib/rng';
import { AVIATION_BANK } from '../content/aviation';
import type { VocabCard } from '../types';

export interface TextQuizItem {
  id: string;
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation?: string;
  cardId?: string;
}

export function aviationItem(seed: number): TextQuizItem {
  const rng = createRng(seed);
  const q = rng.pick(AVIATION_BANK);
  const choices = rng.shuffle([q.answer, ...q.wrong]);
  return {
    id: q.id,
    prompt: q.question,
    choices,
    answerIndex: choices.indexOf(q.answer),
    explanation: q.explanation,
  };
}

/** Word → pick the definition, with distractor definitions from other cards. */
export function vocabItem(seed: number, cards: VocabCard[]): TextQuizItem {
  const rng = createRng(seed);
  const card = rng.pick(cards);
  const others = rng
    .shuffle(cards.filter((c) => c.id !== card.id && c.definition !== card.definition))
    .slice(0, 4);
  const choices = rng.shuffle([card.definition, ...others.map((o) => o.definition)]);
  return {
    id: card.id,
    cardId: card.id,
    prompt: card.word,
    choices,
    answerIndex: choices.indexOf(card.definition),
    explanation: card.example
      ? `${card.word}: ${card.definition}. Example: ${card.example}`
      : `${card.word}: ${card.definition}.`,
  };
}
