"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Card, Spinner } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api/parseApiError";
import { userSummaryKeys } from "@/lib/api/queryKeys";
import { ProcessingStepKey, StepState } from "@/lib/api/types";
import { useRetryProcessing } from "@/lib/hooks/mutations";
import { useProcessingStatus } from "@/lib/hooks/queries";
import { cn } from "@/lib/utils";

/** Subtítulo de cada etapa (o rótulo vem da API). */
const STEP_HINT: Record<ProcessingStepKey, string> = {
  transcription: "Convertendo o áudio em texto",
  diarization: "Separando médica e paciente",
  jargon: "Ajustando os termos técnicos",
  anamnesis: "Estruturando em Porto e SOAP",
  osce: "Comparando com o checklist OSCE",
};

/** Processando (tela 5 do protótipo web): o avanço vem do status do job, consultado a cada 2 s. */
export default function ProcessandoPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const status = useProcessingStatus(params.id);
  const retry = useRetryProcessing(params.id);
  const progress = status.data;
  const failed = progress?.status === "failed";

  useEffect(() => {
    if (progress?.status !== "ready") return;
    userSummaryKeys.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
    router.replace(`/consultas/${params.id}`);
  }, [params.id, progress?.status, queryClient, router]);

  if (status.error && !progress) {
    return (
      <Centered>
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em]">Não foi possível acompanhar a análise</h1>
        <p className="text-[15px] text-tone-2">{parseApiError(status.error).firstMessage()}</p>
        <div className="flex justify-center gap-2">
          <Button variant="ink" size="app-sm" onClick={() => status.refetch()}>Tentar de novo</Button>
          <Button asChild variant="light" size="app-sm"><Link href="/inicio">Voltar ao início</Link></Button>
        </div>
      </Centered>
    );
  }

  return (
    <div className="flex min-h-[70vh] animate-cw-in items-center justify-center">
      <div className="flex w-full max-w-[520px] flex-col gap-[30px]">
        <div className="flex flex-col items-center gap-5 text-center">
          {failed ? (
            <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-warn-bg text-[28px] font-extrabold text-warn-text">!</span>
          ) : (
            <Spinner />
          )}
          <div className="flex flex-col gap-1.5" aria-live="polite">
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em]">{failed ? "A análise não terminou" : "Analisando a consulta"}</h1>
            <p className="text-[15px] text-tone-2">
              {failed
                ? progress?.failure?.retryable
                  ? "Houve uma falha numa das etapas. Dá para tentar de novo de onde parou."
                  : "Houve uma falha que não dá para repetir. Grave ou envie a consulta de novo."
                : `Leva cerca de ${progress?.etaSec ? Math.max(10, Math.round(progress.etaSec)) : 40} segundos. Pode trocar de aba.`}
            </p>
          </div>
        </div>

        <Card className="px-5 py-1.5">
          <ol>
            {(progress?.steps ?? []).map((step, index, steps) => {
              const current = step.state === "running" || (step.state === "pending" && !failed && steps.slice(0, index).every((s) => s.state === "done"));
              return (
                <li key={step.key} className="flex items-center gap-3.5 border-b border-line-soft py-3.5 last:border-b-0">
                  <StepDot state={step.state} current={current} />
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className={cn("text-[15px] font-bold transition-colors duration-200", step.state === "done" || current || step.state === "failed" ? "text-ink" : "text-tone-4")}>
                      {step.label}
                    </span>
                    <span className="text-[13px] text-tone-4">{step.state === "failed" ? "Falhou nesta etapa" : STEP_HINT[step.key]}</span>
                  </div>
                </li>
              );
            })}
            {!progress && [0, 1, 2, 3, 4].map((i) => <li key={i} className="h-[66px] border-b border-line-soft last:border-b-0" />)}
          </ol>
        </Card>

        {failed && (
          <div className="flex flex-wrap justify-center gap-2">
            {progress?.failure?.retryable && (
              <Button variant="ink" size="app-sm" disabled={retry.isPending} onClick={() => retry.mutateAsync().then(() => status.refetch()).catch(() => undefined)}>
                {retry.isPending ? "Recomeçando…" : "Tentar de novo"}
              </Button>
            )}
            <Button asChild variant="light" size="app-sm"><Link href="/nova">Nova consulta</Link></Button>
          </div>
        )}
        {retry.error && <p role="alert" className="text-center text-sm font-semibold text-danger">{parseApiError(retry.error).firstMessage()}</p>}
      </div>
    </div>
  );
}

function StepDot({ state, current }: { state: StepState; current: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-[22px] flex-none items-center justify-center rounded-full border-2 text-xs font-extrabold text-white transition-colors duration-200",
        state === "done" ? "border-teal bg-teal" : state === "failed" ? "border-warn bg-warn" : current ? "border-ink bg-white" : "border-line-strong bg-white",
      )}
    >
      {state === "done" ? "✓" : state === "failed" ? "!" : ""}
    </span>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div role="alert" className="flex max-w-[520px] flex-col gap-4 text-center">{children}</div>
    </div>
  );
}
