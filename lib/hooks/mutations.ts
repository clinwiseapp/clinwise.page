"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/api/queryKeys";
import { PhysicalExamPlan, UpdateMePayload, UpdatePreferencesPayload, User } from "@/lib/api/types";
import { ConsentsService } from "@/lib/services/ConsentsService";
import { ConsultationsService } from "@/lib/services/ConsultationsService";
import { MeService } from "@/lib/services/MeService";

/** Hooks de escrita do app web (portados de clinwise.client.mobile/src/app/hooks/mutations). */

/** PATCH /me (banca e padrão de anamnese). */
export function useUpdateMe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMePayload) => MeService.updateMe(payload),
    onSuccess: (me) => {
      queryClient.setQueryData(queryKeys.me, me);
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      queryClient.invalidateQueries({ queryKey: ["study"] });
    },
  });
}

/** PATCH /me/preferences, com atualização otimista do User em cache. */
export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdatePreferencesPayload) => MeService.updatePreferences(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.me });
      const previous = queryClient.getQueryData<User>(queryKeys.me);

      if (previous) {
        queryClient.setQueryData<User>(queryKeys.me, {
          ...previous,
          preferences: {
            deleteAudioAfterAnalysis: payload.deleteAudioAfterAnalysis ?? previous.preferences.deleteAudioAfterAnalysis,
            studyNotifications: { ...previous.preferences.studyNotifications, ...payload.studyNotifications },
          },
        });
      }

      return { previous };
    },
    onError: (_error, _payload, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.me, context.previous);
    },
    onSuccess: (preferences) => {
      queryClient.setQueryData<User>(queryKeys.me, (current) => (current ? { ...current, preferences } : current));
    },
  });
}

/** Aceite `audio_processing`, pedido no primeiro "Gravar"/"Enviar áudio" de quem pulou no cadastro. */
export function useGrantAudioConsent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => ConsentsService.grantMany(["audio_processing"]),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.consents }),
  });
}

/** "Tentar de novo" quando a análise falha com `retryable`. */
export function useRetryProcessing(consultationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => ConsultationsService.finalize(consultationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.processingStatus(consultationId) }),
  });
}

function withItem(plan: PhysicalExamPlan, itemId: string, checked: boolean): PhysicalExamPlan {
  const groups = plan.groups.map((group) => ({
    ...group,
    items: group.items.map((item) => (item.id === itemId ? { ...item, checked } : item)),
  }));

  return { ...plan, groups, checkedCount: groups.flatMap((group) => group.items).filter((item) => item.checked).length };
}

/** Marca um item do exame físico antes da resposta (otimista) e desfaz se a chamada falhar. */
export function useTogglePhysicalExamItem(consultationId: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.physicalExam(consultationId);

  return useMutation({
    mutationFn: ({ itemId, checked }: { itemId: string; checked: boolean }) =>
      ConsultationsService.updatePhysicalExamItem(consultationId, itemId, checked),
    onMutate: async ({ itemId, checked }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PhysicalExamPlan>(key);
      if (previous) queryClient.setQueryData(key, withItem(previous, itemId, checked));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (result) => {
      queryClient.setQueryData<PhysicalExamPlan>(key, (current) =>
        current ? { ...current, checkedCount: result.checkedCount, totalCount: result.totalCount } : current,
      );
    },
  });
}
