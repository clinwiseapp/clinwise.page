"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/lib/api/queryKeys";
import { AnamnesisFormat, ConsultationStatus } from "@/lib/api/types";
import { CatalogService } from "@/lib/services/CatalogService";
import { ConsultationsService } from "@/lib/services/ConsultationsService";
import { MeService } from "@/lib/services/MeService";
import { StudyService } from "@/lib/services/StudyService";

/** Hooks de leitura do app web. Mesmas chaves e regras de cache do app mobile (src/app/hooks/queries). */

const ONE_DAY = 24 * 60 * 60 * 1000;

export function useMe(enabled = true) {
  return useQuery({ queryKey: queryKeys.me, queryFn: () => MeService.getMe(), enabled });
}

export function useDashboard(enabled = true) {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: () => MeService.getDashboard(), enabled });
}

export function useStats() {
  return useQuery({ queryKey: queryKeys.stats, queryFn: () => MeService.getStats() });
}

export function useSubscription() {
  return useQuery({ queryKey: queryKeys.subscription, queryFn: () => MeService.getSubscription() });
}

export function useBancas() {
  return useQuery({ queryKey: queryKeys.bancas, queryFn: () => CatalogService.getBancas(), staleTime: ONE_DAY });
}

export function useSpecialties() {
  return useQuery({ queryKey: queryKeys.specialties, queryFn: () => CatalogService.getSpecialties(), staleTime: ONE_DAY });
}

const RECENT_PARAMS = { limit: 4, status: "ready" as ConsultationStatus };

/** "Consultas recentes" da Início. */
export function useRecentConsultations() {
  return useQuery({ queryKey: queryKeys.consultationList(RECENT_PARAMS), queryFn: () => ConsultationsService.list(RECENT_PARAMS) });
}

const HISTORY_PAGE = 50;

/** Histórico paginado por cursor. Busca e filtro são feitos no navegador sobre o que já veio. */
export function useConsultationHistory() {
  return useInfiniteQuery({
    queryKey: [...queryKeys.consultations, "history"],
    queryFn: ({ pageParam }) => ConsultationsService.list({ limit: HISTORY_PAGE, status: "ready", cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useConsultation(id: string) {
  return useQuery({ queryKey: queryKeys.consultation(id), queryFn: () => ConsultationsService.getById(id) });
}

const FINAL_STATUSES: ConsultationStatus[] = ["ready", "failed"];

/** Progresso da análise: consulta a cada 2 s até ficar pronta ou falhar. */
export function useProcessingStatus(id: string) {
  return useQuery({
    queryKey: queryKeys.processingStatus(id),
    queryFn: () => ConsultationsService.getStatus(id),
    refetchInterval: (query) => (query.state.data && FINAL_STATUSES.includes(query.state.data.status) ? false : 2000),
    // Uma falha de rede no meio do polling não para a tela.
    retry: 3,
  });
}

/** O resultado não muda depois de pronto: cache sem prazo. */
const RESULT = { staleTime: Infinity } as const;

export function useAnamnesis(id: string, format: AnamnesisFormat, enabled = true) {
  return useQuery({ ...RESULT, queryKey: queryKeys.anamnesis(id, format), queryFn: () => ConsultationsService.getAnamnesis(id, format), enabled });
}

export function useHypotheses(id: string, enabled = true) {
  return useQuery({ ...RESULT, queryKey: queryKeys.hypotheses(id), queryFn: () => ConsultationsService.getHypotheses(id), enabled });
}

export function useMedScore(id: string, enabled = true) {
  return useQuery({ ...RESULT, queryKey: queryKeys.medScore(id), queryFn: () => ConsultationsService.getMedScore(id), enabled });
}

export function usePhysicalExam(id: string, enabled = true) {
  return useQuery({ queryKey: queryKeys.physicalExam(id), queryFn: () => ConsultationsService.getPhysicalExam(id), enabled });
}

export function useStudyFocus(bancaId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studyFocus(bancaId),
    queryFn: () => StudyService.getFocus(bancaId ? { bancaId } : {}),
    enabled,
    placeholderData: (previous) => previous,
  });
}
