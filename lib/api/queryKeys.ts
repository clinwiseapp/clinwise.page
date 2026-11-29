import { AnamnesisFormat, ListConsultationsParams } from '@/lib/api/types';

/** Chaves do React Query num lugar só, para as invalidações não divergirem. */
export const queryKeys = {
  me: ['me'] as const,
  dashboard: ['dashboard'] as const,
  stats: ['stats'] as const,
  consents: ['consents'] as const,
  subscription: ['subscription'] as const,
  bancas: ['catalog', 'bancas'] as const,
  specialties: ['catalog', 'specialties'] as const,
  schools: (query: string) => ['catalog', 'schools', query] as const,
  consultations: ['consultations'] as const,
  consultationList: (params: ListConsultationsParams) => ['consultations', params] as const,
  consultation: (id: string) => ['consultation', id] as const,
  processingStatus: (id: string) => ['consultation', id, 'status'] as const,
  anamnesis: (id: string, format: AnamnesisFormat) => ['consultation', id, 'anamnesis', format] as const,
  hypotheses: (id: string) => ['consultation', id, 'hypotheses'] as const,
  medScore: (id: string) => ['consultation', id, 'medscore'] as const,
  physicalExam: (id: string) => ['consultation', id, 'physical-exam'] as const,
  studyFocus: (bancaId?: string, topicId?: string) => ['study', 'focus', bancaId ?? null, topicId ?? null] as const,
};

/** Depois de uma análise pronta, apagada ou de mudar o perfil: tudo o que mostra números do usuário. */
export const userSummaryKeys = [queryKeys.me, queryKeys.dashboard, queryKeys.stats, queryKeys.consultations, queryKeys.subscription];
