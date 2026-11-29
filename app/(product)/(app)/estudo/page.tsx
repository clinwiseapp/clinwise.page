"use client";

import { notFound } from "next/navigation";
import { useState } from "react";

import { Card, Chip, ErrorState, MonoLabel, PageTitle, ProgressBar, Screen, Skeleton } from "@/components/app/ui";
import { parseApiError } from "@/lib/api/parseApiError";
import { features } from "@/lib/config/features";
import { formatShare } from "@/lib/format";
import { useBancas, useMe, useStudyFocus } from "@/lib/hooks/queries";

/**
 * Foco na banca (tela 8 do protótipo web). Trocar o chip só refaz `GET /study/focus`: a banca do
 * perfil não muda (ela é trocada no Perfil).
 */
export default function EstudoPage() {
  const me = useMe();
  const bancas = useBancas();
  const [bancaId, setBancaId] = useState<string | undefined>(undefined);
  const selected = bancaId ?? me.data?.targetBanca?.id;
  const focus = useStudyFocus(selected, !!me.data);
  const data = focus.data;

  // `features` é fixo no build: a ordem dos hooks não muda.
  if (!features.banca) notFound();

  return (
    <Screen label="Foco na banca" className="gap-[22px]">
      <div className="flex flex-col gap-1.5">
        <MonoLabel className="text-[11px] text-teal-text">Foco na banca</MonoLabel>
        <PageTitle>{data?.banca.shortName ?? me.data?.targetBanca?.shortName ?? " "}</PageTitle>
      </div>

      {!!bancas.data?.length && (
        <div role="group" aria-label="Banca" className="flex flex-wrap gap-2">
          {bancas.data.map((banca) => (
            <Chip key={banca.id} mono active={banca.id === (data?.banca.id ?? selected)} onClick={() => setBancaId(banca.id)} title={banca.name}>
              {banca.shortName}
            </Chip>
          ))}
        </div>
      )}

      {focus.error ? (
        <ErrorState message={parseApiError(focus.error).firstMessage()} onRetry={() => focus.refetch()} />
      ) : !data ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
          <Skeleton className="h-[260px]" />
          <Skeleton className="h-[260px]" />
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-start gap-4">
          <Card className="flex flex-col gap-[18px] rounded-[22px] p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-[-0.02em]">{data.topic.name}</h2>
              <MonoLabel className="tracking-[0.1em]">recorrência</MonoLabel>
            </div>
            <ul className="flex flex-col gap-[18px]">
              {data.subtopics.map((sub, i) => (
                <li key={sub.label} className="flex flex-col gap-2">
                  <div className="flex justify-between gap-2.5 text-[15px] font-semibold">
                    <span>{sub.label}</span>
                    <span className="font-mono font-medium">{formatShare(sub.share)}</span>
                  </div>
                  <ProgressBar value={sub.share * 100} className="h-2" barClassName={i === 0 ? "bg-teal" : "bg-ink"} />
                </li>
              ))}
            </ul>
            {data.source.questionsAnalyzed > 0 && (
              <p className="text-[13px] text-tone-4">
                {data.source.questionsAnalyzed} questões analisadas · {data.source.years}
              </p>
            )}
          </Card>

          <div className="flex flex-col gap-4">
            {data.pearl && (
              <div className="flex flex-col gap-2.5 rounded-[22px] bg-ink p-6">
                <MonoLabel className="text-teal-bright">Pérola da banca</MonoLabel>
                <p className="text-lg font-semibold leading-normal text-paper">{data.pearl}</p>
              </div>
            )}
            {data.nextTopics.length > 0 && (
              <Card className="overflow-hidden">
                <h2 className="px-[18px] pb-1.5 pt-4 text-base font-bold">Próximos temas</h2>
                <ol>
                  {data.nextTopics.map((topic) => (
                    <li key={topic.topicId} className="flex items-center gap-3 border-b border-line-soft px-[18px] py-3.5 last:border-b-0">
                      <span className="w-[18px] font-mono text-xs text-tone-4">{String(topic.rank).padStart(2, "0")}</span>
                      <span className="flex-1 text-[15px] font-semibold">{topic.name}</span>
                      <span className="font-mono text-xs text-tone-2">{formatShare(topic.share)}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            )}
          </div>
        </div>
      )}
    </Screen>
  );
}
