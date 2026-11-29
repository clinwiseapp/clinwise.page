"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Card, CheckBox, ErrorState, MonoLabel, ProgressBar, ScoreRing, Screen, Segmented, Skeleton } from "@/components/app/ui";
import { parseApiError } from "@/lib/api/parseApiError";
import { AnamnesisFormat, Consultation, Hypotheses, MedScore, PhysicalExamPlan } from "@/lib/api/types";
import { features } from "@/lib/config/features";
import { FORMAT_LABEL, formatDateTime, formatDuration, formatShare, SETTING_LABEL } from "@/lib/format";
import { useTogglePhysicalExamItem } from "@/lib/hooks/mutations";
import { useAnamnesis, useConsultation, useHypotheses, useMe, useMedScore, usePhysicalExam } from "@/lib/hooks/queries";
import { cn } from "@/lib/utils";

type Tab = "ana" | "hip" | "exam";

const TABS: { key: Tab; label: string }[] = [
  { key: "ana", label: "Anamnese" },
  ...(features.nota ? [{ key: "hip" as const, label: "Hipóteses" }, { key: "exam" as const, label: "Exame físico" }] : []),
];

/** Resultado (tela 6 do protótipo web): anamnese, hipóteses e exame físico, com o Med-Score ao lado. */
export default function ResultadoPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();
  const consultation = useConsultation(id);
  const me = useMe();
  const ready = consultation.data?.status === "ready";

  // Ainda em análise: volta para o progresso.
  useEffect(() => {
    const status = consultation.data?.status;
    if (status === "queued" || status === "processing") router.replace(`/consultas/${id}/processando`);
  }, [consultation.data?.status, id, router]);

  if (consultation.error) {
    return <ErrorState message={parseApiError(consultation.error).firstMessage()} onRetry={() => consultation.refetch()} />;
  }

  if (!consultation.data || !me.data) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-[120px]" />
        <Skeleton className="h-[420px]" />
      </div>
    );
  }

  if (!ready) {
    return (
      <Screen label="Resultado">
        <BackToHistory />
        <ErrorState message={consultation.data.status === "failed" ? "A análise desta consulta falhou. Grave ou envie de novo." : "Esta consulta ainda não foi analisada."} />
      </Screen>
    );
  }

  const preferred = me.data.anamnesisFormat;
  const formats = consultation.data.availableFormats.length ? consultation.data.availableFormats : [preferred];
  return <Result consultation={consultation.data} initialFormat={formats.includes(preferred) ? preferred : formats[0]} formats={formats} />;
}

function BackToHistory() {
  return (
    <Link href="/historico" className="self-start py-1 text-[15px] font-semibold text-tone-2 hover:text-ink">
      ‹ Histórico
    </Link>
  );
}

function Result({ consultation, initialFormat, formats }: { consultation: Consultation; initialFormat: AnamnesisFormat; formats: AnamnesisFormat[] }) {
  const { id } = consultation;
  const [format, setFormat] = useState<AnamnesisFormat>(initialFormat);
  const [tab, setTab] = useState<Tab>("ana");
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();

  const anamnesis = useAnamnesis(id, format);
  // Os dois padrões vêm prontos da API: buscar o outro de antemão deixa a troca instantânea.
  useAnamnesis(id, format === "porto" ? "soap" : "porto", formats.length > 1);
  const hypotheses = useHypotheses(id, features.nota);
  const medScore = useMedScore(id, features.nota);
  const exam = usePhysicalExam(id, features.nota);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  async function copy() {
    if (!anamnesis.data) return;
    try {
      await navigator.clipboard.writeText(anamnesis.data.plainText);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Sem permissão de área de transferência: o texto continua selecionável na tela.
    }
  }

  const meta = [
    consultation.specialty.name,
    SETTING_LABEL[consultation.setting],
    consultation.speakerCount ? `${consultation.speakerCount} ${consultation.speakerCount === 1 ? "voz" : "vozes"}` : null,
    consultation.durationSec ? `${formatDuration(consultation.durationSec)} de áudio` : null,
  ].filter(Boolean);

  return (
    <Screen label="Resultado" className="gap-6">
      <div className="flex flex-col gap-3.5">
        <BackToHistory />
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <MonoLabel className="text-[11px] tracking-[0.1em]">{formatDateTime(consultation.recordedAt)}</MonoLabel>
            <h1 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em]">{consultation.title ?? "Consulta"}</h1>
            <p className="text-[15px] text-tone-2">{meta.join(" · ")}</p>
          </div>
          <div className="flex items-center gap-2">
            {formats.length > 1 && (
              <Segmented label="Padrão da anamnese" value={format} onChange={setFormat} options={formats.map((value) => ({ value, label: FORMAT_LABEL[value] }))} />
            )}
            <button
              type="button"
              onClick={copy}
              disabled={!anamnesis.data}
              className="h-11 min-w-[104px] rounded-xl border border-line-strong bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-50"
            >
              <span aria-live="polite">{copied ? "Copiado ✓" : "Copiar"}</span>
            </button>
          </div>
        </div>

        {TABS.length > 1 && (
          <div role="tablist" aria-label="Seções do resultado" className="flex gap-6 overflow-x-auto border-b border-line">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                id={`tab-${item.key}`}
                aria-selected={tab === item.key}
                aria-controls="painel-resultado"
                onClick={() => setTab(item.key)}
                className={cn(
                  "-mb-px whitespace-nowrap border-b-2 pb-3 pt-2.5 text-[15px] font-bold transition-colors",
                  tab === item.key ? "border-ink text-ink" : "border-transparent text-tone-4 hover:text-tone-2",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div id="painel-resultado" role="tabpanel" aria-labelledby={`tab-${tab}`} className="flex min-w-0 flex-[999_1_480px] flex-col gap-3">
          {tab === "ana" &&
            (anamnesis.error ? (
              <ErrorState message={parseApiError(anamnesis.error).firstMessage()} onRetry={() => anamnesis.refetch()} />
            ) : !anamnesis.data ? (
              <Skeleton className="h-[420px]" />
            ) : (
              <Card className="overflow-hidden">
                {anamnesis.data.sections.map((section) => (
                  <div key={section.key} className="flex flex-wrap gap-x-5 gap-y-1.5 border-b border-line-soft px-[22px] py-[18px] last:border-b-0">
                    <MonoLabel as="h3" className="flex-[0_0_160px] pt-1 text-teal-text">{section.label}</MonoLabel>
                    <p className="min-w-0 flex-[1_1_280px] whitespace-pre-line text-[15px] leading-[1.6]">{section.text}</p>
                  </div>
                ))}
              </Card>
            ))}

          {tab === "hip" &&
            (hypotheses.error ? (
              <ErrorState message={parseApiError(hypotheses.error).firstMessage()} onRetry={() => hypotheses.refetch()} />
            ) : !hypotheses.data ? (
              <Skeleton className="h-[420px]" />
            ) : (
              <HypothesesPanel data={hypotheses.data} />
            ))}

          {tab === "exam" &&
            (exam.error ? (
              <ErrorState message={parseApiError(exam.error).firstMessage()} onRetry={() => exam.refetch()} />
            ) : !exam.data ? (
              <Skeleton className="h-[420px]" />
            ) : (
              <ExamPanel consultationId={id} plan={exam.data} />
            ))}
        </div>

        {features.nota && (
          <aside aria-label="Med-Score" className="sticky top-6 flex min-w-0 max-w-[400px] flex-[1_1_320px] flex-col gap-3">
            {medScore.error ? (
              <ErrorState message={parseApiError(medScore.error).firstMessage()} onRetry={() => medScore.refetch()} />
            ) : !medScore.data ? (
              <Skeleton className="h-[460px]" />
            ) : (
              <ScoreRail data={medScore.data} />
            )}
          </aside>
        )}
      </div>
    </Screen>
  );
}

function HypothesesPanel({ data }: { data: Hypotheses }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const { primary } = data;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-4 rounded-[22px] bg-ink p-6 text-paper">
        <div className="flex items-center justify-between">
          <MonoLabel className="text-teal-bright">Hipótese principal</MonoLabel>
          <span className="font-mono text-sm">{formatShare(primary.probability)}</span>
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-[30px] font-extrabold tracking-[-0.03em]">{primary.shortName}</h2>
          <p className="text-[15px] text-tone-5">
            {primary.name}
            {primary.icd10 && <span className="ml-2 font-mono text-xs text-tone-4">CID {primary.icd10}</span>}
          </p>
        </div>
        <ProgressBar tone="dark" value={primary.probability * 100} />
        {primary.evidence.length > 0 && (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-2 text-sm leading-[1.45] text-line-strong">
            {primary.evidence.map((item) => (
              <li key={item} className="rounded-xl border border-tone-1 px-3 py-2.5">{item}</li>
            ))}
          </ul>
        )}
      </div>

      {data.differentials.length > 0 && <h2 className="pt-1.5 text-base font-bold">Diagnósticos diferenciais</h2>}
      {data.differentials.map((item, i) => (
        <div key={item.name} className="overflow-hidden rounded-2xl border border-line bg-white">
          <button
            type="button"
            aria-expanded={!!open[i]}
            onClick={() => setOpen((current) => ({ ...current, [i]: !current[i] }))}
            className="flex w-full flex-col gap-2.5 px-5 py-4 text-left"
          >
            <span className="flex w-full items-center gap-2.5">
              <span className="flex-1 text-base font-bold">{item.name}</span>
              {item.mustExclude && (
                <span className="rounded-md bg-warn-bg px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-warn-text">excluir</span>
              )}
              <span className="font-mono text-[13px] text-tone-2">{formatShare(item.probability)}</span>
              <span aria-hidden="true" className="w-3.5 text-center text-lg text-tone-4">{open[i] ? "−" : "+"}</span>
            </span>
            <span className="h-1 w-full rounded-sm bg-line-soft">
              <span className="block h-full rounded-sm bg-ink" style={{ width: formatShare(item.probability) }} />
            </span>
          </button>
          {open[i] && <p className="animate-cw-in px-5 pb-4 text-sm leading-normal text-tone-2">{item.rationale}</p>}
        </div>
      ))}

      {data.disclaimer && <p className="pt-1 text-[13px] leading-normal text-tone-4">{data.disclaimer}</p>}
    </div>
  );
}

function ExamPanel({ consultationId, plan }: { consultationId: string; plan: PhysicalExamPlan }) {
  const toggle = useTogglePhysicalExamItem(consultationId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[15px] text-tone-2">Exame físico focado na queixa</p>
        <span className="font-mono text-[13px] font-medium" aria-live="polite">{plan.checkedCount}/{plan.totalCount}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] items-start gap-3.5">
        {plan.groups.map((group) => (
          <div key={group.title} className="flex flex-col gap-2">
            <MonoLabel as="h3" className="pl-1">{group.title}</MonoLabel>
            <ul className="overflow-hidden rounded-2xl border border-line bg-white">
              {group.items.map((item) => (
                <li key={item.id} className="border-b border-line-soft last:border-b-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.checked}
                    onClick={() => toggle.mutate({ itemId: item.id, checked: !item.checked })}
                    className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-paper"
                  >
                    <CheckBox checked={item.checked} />
                    <span className="flex flex-1 flex-col gap-[3px]">
                      <span className="text-[15px] font-bold">{item.label}</span>
                      {item.detail && <span className="text-[13px] leading-[1.45] text-tone-2">{item.detail}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const COMPARISON = { above: "Acima da sua média", equal: "Na sua média", below: "Abaixo da sua média" } as const;

function ScoreRail({ data }: { data: MedScore }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const headline = data.comparison && data.userAverage !== null ? `${COMPARISON[data.comparison]} de ${data.userAverage}` : "Sua primeira nota neste checklist";
  const omitted = data.omittedCount === 0 ? "Nenhum item omitido" : `${data.omittedCount} ${data.omittedCount === 1 ? "item omitido" : "itens omitidos"}`;

  return (
    <>
      <div className="flex items-center gap-[18px] rounded-[22px] border border-line bg-white p-[22px]">
        <ScoreRing score={data.score} max={data.max} />
        <div className="flex flex-col gap-1.5">
          <MonoLabel>Med-Score · OSCE</MonoLabel>
          <p className="text-base font-bold leading-[1.3]">{headline}</p>
          <p className="text-sm text-tone-2">{omitted}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[18px] border border-line bg-white">
        <MonoLabel as="h2" className="px-4 pb-1.5 pt-3.5">{data.checklist.name || "Checklist"}</MonoLabel>
        <ul>
          {data.items.map((item) => {
            const expandable = !item.met && !!item.suggestedQuestion;
            const content = (
              <>
                <span aria-hidden="true" className={cn("size-2.5 flex-none rounded-full", item.met ? "bg-teal" : "bg-warn")} />
                <span className={cn("flex-1 text-sm font-semibold leading-[1.35]", item.met ? "text-ink" : "text-warn-text")}>
                  {item.label}
                  <span className="sr-only">{item.met ? " (feito)" : " (omitido)"}</span>
                </span>
                <span className="font-mono text-xs text-tone-2">{item.met ? `+${item.points}` : "0"}</span>
              </>
            );

            return (
              <li key={item.id} className="border-b border-line-soft last:border-b-0">
                {expandable ? (
                  <button
                    type="button"
                    aria-expanded={!!open[item.id]}
                    onClick={() => setOpen((current) => ({ ...current, [item.id]: !current[item.id] }))}
                    className="flex w-full items-center gap-3 px-4 py-[13px] text-left"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-[13px]">{content}</div>
                )}
                {expandable && open[item.id] && (
                  <p className="mb-3.5 ml-[38px] mr-4 animate-cw-in rounded-xl bg-teal-tip px-3.5 py-3 text-sm leading-normal text-ink">{item.suggestedQuestion}</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
