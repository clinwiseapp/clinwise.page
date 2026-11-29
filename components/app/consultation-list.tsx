import Link from "next/link";

import { ConsultationSummary } from "@/lib/api/types";
import { formatRelativeDate } from "@/lib/format";

import { ScoreBadge } from "./ui";

/**
 * Lista "Consultas recentes" da Início. A coluna de duração do protótipo fica de fora:
 * `GET /consultations` ainda não devolve `durationSec` no resumo.
 */
export function ConsultationList({ items }: { items: ConsultationSummary[] }) {
  return (
    <ul className="overflow-hidden rounded-[20px] border border-line bg-white">
      {items.map((item) => (
        <li key={item.id} className="border-b border-line-soft last:border-b-0">
          <Link href={`/consultas/${item.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 px-5 py-4 transition-colors hover:bg-paper">
            <span className="flex min-w-0 flex-col gap-[3px]">
              <span className="truncate text-[15px] font-bold">{item.title ?? "Consulta sem título"}</span>
              <span className="truncate text-[13px] text-tone-4">
                {item.specialty.name} · {formatRelativeDate(item.recordedAt)}
              </span>
            </span>
            <ScoreBadge score={item.medScore} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
