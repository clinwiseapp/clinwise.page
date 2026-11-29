"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Card, Chip, ErrorState, MonoLabel, PageTitle, ScoreBadge, Screen, Skeleton } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api/parseApiError";
import { formatShortDate } from "@/lib/format";
import { useConsultationHistory } from "@/lib/hooks/queries";

const ALL = "Todas";
const COLUMNS = "grid grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_90px_64px] gap-4";

/**
 * Histórico (tela 7 do protótipo web): busca por queixa e filtro por especialidade, feitos no
 * navegador sobre as páginas já carregadas. Sem coluna de duração: o resumo da API não traz `durationSec`.
 */
export default function HistoricoPage() {
  const history = useConsultationHistory();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(ALL);

  const items = useMemo(() => history.data?.pages.flatMap((page) => page.items) ?? [], [history.data]);
  const total = history.data?.pages[0]?.total ?? items.length;
  const specialties = useMemo(() => [ALL, ...Array.from(new Set(items.map((item) => item.specialty.name)))], [items]);

  const q = query.trim().toLowerCase();
  const rows = items.filter(
    (item) => (filter === ALL || item.specialty.name === filter) && (!q || (item.title ?? "").toLowerCase().includes(q)),
  );

  return (
    <Screen label="Histórico" className="gap-[22px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <PageTitle>Histórico</PageTitle>
          <p className="text-[15px] text-tone-2" aria-live="polite">
            {history.data ? `${rows.length} de ${total} ${total === 1 ? "consulta" : "consultas"}` : " "}
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por queixa"
          aria-label="Buscar por queixa"
          className="h-11 w-[260px] max-w-full rounded-xl border-[1.5px] border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-tone-4 focus:border-teal"
        />
      </div>

      {specialties.length > 2 && (
        <div role="group" aria-label="Filtrar por especialidade" className="flex flex-wrap gap-2">
          {specialties.map((name) => (
            <Chip key={name} active={filter === name} onClick={() => setFilter(name)} className="h-9 px-3.5 text-[13px]">
              {name}
            </Chip>
          ))}
        </div>
      )}

      {history.error ? (
        <ErrorState message={parseApiError(history.error).firstMessage()} onRetry={() => history.refetch()} />
      ) : history.isLoading ? (
        <Skeleton className="h-[420px]" />
      ) : (
        <Card className="overflow-hidden">
          <div className={`${COLUMNS} hidden border-b border-line px-5 py-3 sm:grid`} aria-hidden="true">
            <MonoLabel className="tracking-[0.12em]">Queixa</MonoLabel>
            <MonoLabel className="tracking-[0.12em]">Especialidade</MonoLabel>
            <MonoLabel className="tracking-[0.12em]">Data</MonoLabel>
            <MonoLabel className="text-right tracking-[0.12em]">Nota</MonoLabel>
          </div>
          <ul>
            {rows.map((item) => (
              <li key={item.id} className="border-b border-line-soft last:border-b-0">
                <Link
                  href={`/consultas/${item.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 text-[15px] transition-colors hover:bg-paper sm:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_90px_64px]"
                >
                  <span className="truncate font-bold">{item.title ?? "Consulta sem título"}</span>
                  <span className="order-3 col-span-1 truncate text-sm text-tone-2 sm:order-none">{item.specialty.name}</span>
                  <span className="order-4 font-mono text-[13px] text-tone-2 sm:order-none">{formatShortDate(item.recordedAt)}</span>
                  <span className="order-2 flex justify-end sm:order-none">
                    <ScoreBadge score={item.medScore} className="py-[5px]" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {rows.length === 0 && (
            <p className="px-5 py-10 text-center text-[15px] text-tone-3">
              {items.length === 0 ? "Nenhuma consulta analisada ainda." : "Nenhuma consulta encontrada."}
            </p>
          )}
        </Card>
      )}

      {history.hasNextPage && (
        <Button variant="light" size="app-sm" className="self-center" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>
          {history.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
        </Button>
      )}
    </Screen>
  );
}
