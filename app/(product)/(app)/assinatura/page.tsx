"use client";

import { Card, ErrorState, MonoLabel, PageTitle, ProgressBar, Screen, Skeleton } from "@/components/app/ui";
import { parseApiError } from "@/lib/api/parseApiError";
import { Subscription } from "@/lib/api/types";
import { useSubscription } from "@/lib/hooks/queries";
import { INTERNSHIP_PLAN_ITEMS, INTERNSHIP_PRICE_NOTE } from "@/lib/plans";
import { cn } from "@/lib/utils";

/** "1º de dezembro" (dia 1 com ordinal, como no handoff). */
function formatDayMonth(iso: string) {
  const date = new Date(iso);
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date);
  const day = date.getDate();
  return `${day === 1 ? "1º" : day} de ${month}`;
}

/** "29 de novembro de 2036". */
function formatLongDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

function currentMonthName() {
  return new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(new Date());
}

const STATUS_BADGE: Record<Subscription["status"], { label: string; className: string }> = {
  active: { label: "Ativa", className: "bg-teal text-white" },
  trialing: { label: "Teste", className: "bg-teal text-white" },
  past_due: { label: "Pagamento pendente", className: "bg-warn-bg text-warn-text" },
  canceled: { label: "Cancelada", className: "bg-warn-bg text-warn-text" },
  expired: { label: "Expirada", className: "bg-warn-bg text-warn-text" },
};

/**
 * Assinatura (tela `billing` do protótipo web), só leitura por enquanto: plano, uso do mês e renovação
 * vêm do GET /me/subscription. Assinar, trocar de ciclo, cancelar, forma de pagamento e recibos dependem
 * do gateway (pendência da especificação de abertura de conta).
 */
export default function AssinaturaPage() {
  const subscription = useSubscription();

  if (subscription.error) {
    return <ErrorState message={parseApiError(subscription.error).firstMessage()} onRetry={() => subscription.refetch()} />;
  }

  if (!subscription.data) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
          <Skeleton className="h-[300px] rounded-3xl" />
          <Skeleton className="h-[300px] rounded-3xl" />
        </div>
      </div>
    );
  }

  const { plan, status, quota, currentPeriodEnd } = subscription.data;
  const isFree = plan === "free";
  const month = currentMonthName();
  const badge = isFree ? { label: "Grátis", className: "bg-night-3 text-line-strong" } : STATUS_BADGE[status];
  const limit = quota.limit;

  return (
    <Screen label="Assinatura" className="gap-6">
      <PageTitle>Assinatura</PageTitle>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-stretch gap-4">
        <section aria-label="Seu plano" className="flex flex-col gap-5 rounded-3xl bg-ink p-7 text-paper">
          <div className="flex items-center justify-between gap-3">
            <MonoLabel as="h2" className="text-[11px] text-teal-bright">Seu plano</MonoLabel>
            <span className={cn("rounded-full px-[9px] py-[5px] font-mono text-[10px] uppercase tracking-[0.1em]", badge.className)}>{badge.label}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-[30px] font-extrabold tracking-[-0.03em]">{isFree ? "Livre" : "Internato"}</p>
            {isFree && <p className="text-[15px] text-line-strong">R$ 0 · para sempre</p>}
            <p className="text-sm text-tone-4">
              {isFree
                ? `As consultas renovam em ${formatDayMonth(quota.resetsAt)}.`
                : status === "canceled"
                  ? `Acesso até ${formatLongDate(currentPeriodEnd)}. Depois disso, você volta para o Livre.`
                  : `Válida até ${formatLongDate(currentPeriodEnd)}.`}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold">
              {limit === null
                ? `Consultas ilimitadas · ${quota.used} em ${month}`
                : `${quota.used} de ${limit} consultas usadas em ${month}`}
            </p>
            {limit !== null && <ProgressBar tone="dark" value={(quota.used / limit) * 100} />}
          </div>

          <div className="flex-1" />

          {isFree && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled
                className="h-[50px] self-start rounded-full bg-teal-bright px-6 text-[15px] font-bold text-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                Assinar o Internato
              </button>
              <p className="text-[13px] text-tone-4">Em breve: o pagamento ainda não está disponível.</p>
            </div>
          )}
        </section>

        <Card className="flex flex-col gap-3 rounded-3xl p-6">
          <MonoLabel as="h2">{isFree ? "O Internato libera" : "Incluído no Internato"}</MonoLabel>
          <ul className="flex flex-col gap-3">
            {INTERNSHIP_PLAN_ITEMS.map((item) => (
              <li key={item} className="flex gap-2.5 text-[15px]">
                <span aria-hidden="true" className="font-extrabold text-teal-text">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {isFree && <p className="pt-1.5 text-sm text-tone-2">{INTERNSHIP_PRICE_NOTE}</p>}
        </Card>
      </div>
    </Screen>
  );
}
