"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { useAuth } from "@/components/app/auth-provider";
import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api/parseApiError";
import { queryKeys } from "@/lib/api/queryKeys";
import { MeService } from "@/lib/services/MeService";

const GREETING = { morning: "Bom dia", afternoon: "Boa tarde", evening: "Boa noite" } as const;

/** Início (telas 11 e 12). Por enquanto só o topo, para validar sessão e proxy da API. */
export default function InicioPage() {
  const { user } = useAuth();
  const { data, error, isLoading, refetch } = useQuery({ queryKey: queryKeys.dashboard, queryFn: () => MeService.getDashboard() });

  if (isLoading) {
    return <p className="py-10 text-muted-foreground">Carregando…</p>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-4 py-10">
        <p role="alert">{parseApiError(error).firstMessage()}</p>
        <Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>
      </div>
    );
  }

  const greeting = data ? GREETING[data.greeting.period] : "Olá";
  const quota = data?.quota;

  return (
    <section className="flex flex-col gap-8 py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">
        {greeting}, {data?.greeting.firstName ?? user?.firstName}
      </h1>

      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border bg-card p-5">
          <dt className="text-sm text-muted-foreground">Med-Score médio</dt>
          <dd className="font-display text-3xl font-extrabold">{data?.medScore.average ?? "—"}</dd>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <dt className="text-sm text-muted-foreground">Consultas</dt>
          <dd className="font-display text-3xl font-extrabold">{data?.consultationCount ?? 0}</dd>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <dt className="text-sm text-muted-foreground">Cota do mês</dt>
          <dd className="font-display text-3xl font-extrabold">{quota ? `${quota.used}/${quota.limit ?? "∞"}` : "—"}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Button asChild><Link href="/gravar">Gravar consulta</Link></Button>
        <Button asChild variant="outline"><Link href="/enviar">Enviar áudio</Link></Button>
      </div>
    </section>
  );
}
