import { BancaRef } from './catalog';

export type StudyFocusParams = {
  /** Sem `bancaId`, usa a banca do perfil. Trocar o chip na tela 21 não altera o perfil. */
  bancaId?: string;
  /** Sem `topicId`, usa o tema prioritário calculado pelas últimas consultas. */
  topicId?: string;
};

/** GET /study/focus — tela 21. */
export type StudyFocus = {
  banca: BancaRef;
  topic: { id: string; name: string };
  /** Barras de "recorrência"; `share` de 0 a 1. */
  subtopics: { label: string; share: number }[];
  /** "Pérola da banca". */
  pearl: string;
  nextTopics: { rank: number; topicId: string; name: string; share: number }[];
  source: { years: string; questionsAnalyzed: number };
};
