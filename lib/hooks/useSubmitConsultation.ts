"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

import { queryKeys } from "@/lib/api/queryKeys";
import { AudioMime, CreatedConsultation } from "@/lib/api/types";
import { uuid } from "@/lib/api/uuid";
import { ConsultationsService } from "@/lib/services/ConsultationsService";

export type SubmitInput = {
  file: Blob;
  fileName: string;
  mimeType: AudioMime;
  durationSec: number;
  specialtyId: string;
};

export type SubmitStage = "idle" | "creating" | "uploading" | "uploaded" | "finalizing";

/**
 * Envio de uma consulta em duas partes, como na tela "Nova consulta" do protótipo:
 * - `upload`: POST /consultations e PUT no storage (com progresso);
 * - `finalize`: POST /consultations/{id}/finalize ("Processar consulta").
 * Repetir com o mesmo arquivo reaproveita a consulta já criada (mesma Idempotency-Key),
 * então uma queda de rede no upload não gasta outra consulta da cota.
 */
export function useSubmitConsultation() {
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<SubmitStage>("idle");
  const [progress, setProgress] = useState(0);
  const attemptRef = useRef<{ file: Blob; idempotencyKey: string; created: CreatedConsultation | null; uploaded: boolean } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const upload = useCallback(async (input: SubmitInput): Promise<string> => {
    if (attemptRef.current?.file !== input.file) {
      attemptRef.current = { file: input.file, idempotencyKey: uuid(), created: null, uploaded: false };
    }

    const attempt = attemptRef.current;

    try {
      if (!attempt.created) {
        setStage("creating");
        attempt.created = await ConsultationsService.create(
          {
            source: "upload",
            specialtyId: input.specialtyId,
            setting: "ambulatory",
            file: {
              name: input.fileName,
              mimeType: input.mimeType,
              sizeBytes: input.file.size,
              durationSec: Math.max(1, Math.round(input.durationSec)),
            },
          },
          attempt.idempotencyKey,
        );
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      }

      const { consultation, upload: target } = attempt.created;

      if (target && !attempt.uploaded) {
        setStage("uploading");
        setProgress(0);
        abortRef.current = new AbortController();
        await ConsultationsService.uploadAudio(target, input.file, setProgress, abortRef.current.signal);
        attempt.uploaded = true;
      }

      setProgress(1);
      setStage("uploaded");
      return consultation.id;
    } catch (error) {
      setStage("idle");
      throw error;
    }
  }, [queryClient]);

  const finalize = useCallback(async (consultationId: string, specialtyId: string) => {
    setStage("finalizing");

    try {
      await ConsultationsService.finalize(consultationId, { specialtyId });
      attemptRef.current = null;
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    } finally {
      setStage("uploaded");
    }
  }, [queryClient]);

  /** Gravação: os dois passos em sequência. */
  const submit = useCallback(async (input: SubmitInput) => {
    const id = await upload(input);
    await finalize(id, input.specialtyId);
    return id;
  }, [finalize, upload]);

  /** Desiste do arquivo atual: cancela o PUT e apaga o rascunho, que devolve a cota. */
  const discard = useCallback(async () => {
    abortRef.current?.abort();
    const created = attemptRef.current?.created;
    attemptRef.current = null;
    setStage("idle");
    setProgress(0);

    if (created) {
      await ConsultationsService.delete(created.consultation.id).catch(() => undefined);
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    }
  }, [queryClient]);

  return { upload, finalize, submit, discard, stage, progress, busy: stage === "creating" || stage === "uploading" || stage === "finalizing" };
}
