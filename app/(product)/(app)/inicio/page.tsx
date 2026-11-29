"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ConsultationList } from "@/components/app/consultation-list";
import { Card, EmptyState, ErrorState, MonoLabel, Screen, Skeleton } from "@/components/app/ui";
import { useCaptureGuard } from "@/components/app/use-capture-guard";
import { useAuth } from "@/components/app/auth-provider";
import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api/parseApiError";
import { features } from "@/lib/config/features";
import { useDashboard, useRecentConsultations, useStats } from "@/lib/hooks/queries";
import { cn } from "@/lib/utils";

const GREETING = { morning: "Bom dia", afternoon: "Boa tarde", evening: "Boa noite" } as const;

/** Início (tela 2 do protótipo web). */
export default function InicioPage() {
  const router = useRouter();
  const { user } = useAuth();
  const dashboard = useDashboard();
  const stats = useStats();
  const recent = useRecentConsultations();
  const guard = useCaptureGuard();

  async function record() {
    if (await guard.ensure()) router.push("/gravar");
  }

  if (dashboard.error) {
    return <ErrorState message={parseApiError(dashboard.error).firstMessage()} onRetry={() => dashboard.refetch()} />;
  }

  const data = dashboard.data;
  const medScore = data?.medScore;
  const trend = medScore?.trend ?? [];
  const best = stats.data?.bestSpecialty;
  const focus = features.banca ? data?.focus : null;

  return (
    <Screen label="Início">
      {guard.dialog}

      <div className="flex flex-col gap-1">
        <p className="text-[15px] text-tone-2">{data ? `${GREETING[data.greeting.period]},` : " "}</p>
        <h1 className="text-[34px] font-extrabold tracking-[-0.03em]">{data?.greeting.firstName ?? user?.firstName}</h1>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6 rounded-[28px] bg-ink p-6 text-paper sm:p-8">
        <div className="flex max-w-[520px] flex-col gap-2">
          <MonoLabel className="text-[11px] text-teal-bright">Nova consulta</MonoLabel>
          <h2 className="text-[28px] font-extrabold leading-[1.15] tracking-[-0.025em]">Pronta para o próximo paciente?</h2>
          <p className="text-[15px] leading-normal text-tone-5">Grave pelo navegador ou envie o áudio gravado no celular.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="accent" size="app" className="rounded-2xl" onClick={record} disabled={guard.checking}>
            <span aria-hidden="true" className="size-2.5 rounded-full bg-ink" />
            Gravar
          </Button>
          <Button asChild variant="outline-dark" size="app" className="rounded-2xl">
            <Link href="/nova">Enviar áudio</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3.5">
        {!data ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-[138px]" />)
        ) : (
          <>
            <Card className="flex flex-col gap-2.5 p-5">
              <MonoLabel className="tracking-[0.12em]">Med-Score médio</MonoLabel>
              <div className="flex items-baseline gap-2">
                <span className="text-[38px] font-extrabold tracking-[-0.04em]">{medScore?.average ?? "—"}</span>
                {medScore?.deltaVsPrevious != null && medScore.deltaVsPrevious !== 0 && (
                  <span className={cn("text-sm font-bold", medScore.deltaVsPrevious > 0 ? "text-positive" : "text-warn-text")}>
                    {medScore.deltaVsPrevious > 0 ? "+" : "−"}
                    {Math.abs(medScore.deltaVsPrevious)} no mês
                  </span>
                )}
              </div>
              {trend.length > 0 ? (
                <div aria-hidden="true" className="flex h-7 items-end gap-1">
                  {trend.map((value, i) => (
                    <span key={i} className={cn("flex-1 rounded-sm", i === trend.length - 1 ? "bg-teal" : "bg-line")} style={{ height: `${Math.max(8, value)}%` }} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-tone-2">Aparece depois da primeira análise.</p>
              )}
            </Card>

            <Card className="flex flex-col gap-2.5 p-5">
              <MonoLabel className="tracking-[0.12em]">Consultas</MonoLabel>
              <span className="text-[38px] font-extrabold tracking-[-0.04em]">{data.consultationCount}</span>
              <p className="text-sm text-tone-2">
                {best ? `Melhor nota: ${best.name.toLowerCase()}, ${best.average}` : quotaLabel(data.quota)}
              </p>
            </Card>

            {focus ? (
              <Link href="/estudo" className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-5 transition-colors hover:border-tone-5">
                <MonoLabel className="tracking-[0.12em]">
                  {focus.basis === "history" ? "Foco" : "Mais cobrado"} {focus.bancaShortName}
                </MonoLabel>
                <span className="text-[19px] font-bold leading-tight">{focus.title}</span>
                <span className="text-sm font-bold text-teal-text">Ver plano ›</span>
              </Link>
            ) : (
              <Card className="flex flex-col gap-2.5 p-5">
                <MonoLabel className="tracking-[0.12em]">Cota do mês</MonoLabel>
                <span className="text-[38px] font-extrabold tracking-[-0.04em]">{data.quota.used}</span>
                <p className="text-sm text-tone-2">{quotaLabel(data.quota)}</p>
              </Card>
            )}
          </>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[19px] font-bold">Consultas recentes</h2>
          {!!recent.data?.items.length && (
            <Link href="/historico" className="text-sm font-bold text-teal-text hover:text-[#005E60]">Ver todas ›</Link>
          )}
        </div>
        {recent.isLoading ? (
          <Skeleton className="h-[280px]" />
        ) : recent.error ? (
          <ErrorState message={parseApiError(recent.error).firstMessage()} onRetry={() => recent.refetch()} />
        ) : recent.data?.items.length ? (
          <ConsultationList items={recent.data.items} />
        ) : (
          <EmptyState action={<Button variant="ink" size="app-sm" onClick={record}>Gravar a primeira consulta</Button>}>
            Você ainda não tem consultas analisadas.
          </EmptyState>
        )}
      </div>
    </Screen>
  );
}

function quotaLabel(quota: { used: number; limit: number | null }) {
  return quota.limit === null ? `${quota.used} neste mês` : `${quota.used} de ${quota.limit} neste mês`;
}
