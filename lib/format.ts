/** Formatação de datas, durações e tamanhos (portado de clinwise.client.mobile/src/ui/utils). */

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** "hoje", "ontem" ou "11 out" (no fuso do navegador). A API manda UTC. */
export function formatRelativeDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);

  if (days === 0) return "hoje";
  if (days === 1) return "ontem";

  return formatShortDate(iso, now);
}

/** "14 out" (com o ano quando não é o ano corrente). */
export function formatShortDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const label = `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === now.getFullYear() ? label : `${label} ${date.getFullYear()}`;
}

/** "14 out · 14:05" (meta do cabeçalho do resultado; o CSS põe em maiúsculas). */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${formatShortDate(iso)} · ${time}`;
}

/** "18:32" ou "1:02:05". */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, "0");

  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${String(minutes).padStart(2, "0")}:${rest}`;
}

/** "21 MB", "850 KB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** 0,78 → "78%". */
export function formatShare(share: number): string {
  return `${Math.round(share * 100)}%`;
}

export const FORMAT_LABEL = { porto: "Porto", soap: "SOAP" } as const;

export const SETTING_LABEL = { ambulatory: "ambulatório", emergency: "pronto-socorro", ward: "enfermaria", other: "outro cenário" } as const;
