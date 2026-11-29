"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Peças visuais do app web, recriadas do handoff de design (docs/design_handoff_clinwise_app,
 * `design/ClinWise Web.dc.html`). Cores fixas dos tokens: o app não tem tema escuro.
 */

/** Rótulo mono em caixa alta (eyebrow, cabeçalho de tabela, metadados). */
export function MonoLabel({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "span" | "dt" | "h2" | "h3" | "p" }) {
  return <Tag className={cn("font-mono text-[10px] uppercase tracking-[0.14em] text-tone-4", className)}>{children}</Tag>;
}

/** Título de página: 34px/800. */
export function PageTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h1 className={cn("text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em]", className)}>{children}</h1>;
}

/** Cartão branco com borda de 1px (o app é plano: sem sombra). */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[20px] border border-line bg-white", className)} {...props} />;
}

/** Chip de seleção única. `mono` para os códigos de banca. */
export function Chip({ active, mono, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean; mono?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "h-10 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2",
        mono && "font-mono text-[13px] font-normal",
        active ? "border-ink bg-ink text-paper" : "border-line-strong bg-white text-tone-1 hover:border-tone-5",
        className,
      )}
      {...props}
    />
  );
}

/** Controle segmentado (Porto/SOAP): trilho cinza e item ativo branco com sombra. */
export function Segmented<T extends string>({ value, options, onChange, label, disabled }: {
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-xl bg-line p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled || option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-9 rounded-[9px] px-[18px] text-sm font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal",
              active ? "bg-white text-ink shadow-[0_1px_3px_rgba(16,23,28,0.12)]" : "text-tone-2",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Badge de nota: ≥ 70 em ciano claro; abaixo, cinza. */
export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  const good = score !== null && score >= 70;
  return (
    <span
      className={cn(
        "inline-block min-w-[28px] rounded-[10px] px-2.5 py-1.5 text-center font-mono text-sm font-medium",
        good ? "bg-teal-tint text-teal-tint-text" : "bg-line-soft text-tone-2",
        className,
      )}
    >
      {score ?? "—"}
    </span>
  );
}

/** Interruptor 48×28 (ligado = ciano). */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex h-7 w-12 flex-none rounded-[14px] p-[3px] transition-colors duration-200 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2",
        checked ? "justify-end bg-teal" : "justify-start bg-line-dashed",
      )}
    >
      <span className="size-[22px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)]" />
    </button>
  );
}

/** Caixa de seleção 22px, raio 7 (exame físico). Só visual: o botão em volta é o controle. */
export function CheckBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-[22px] flex-none items-center justify-center rounded-[7px] border-[1.5px] text-xs font-extrabold text-white",
        checked ? "border-teal bg-teal" : "border-line-dashed bg-white",
      )}
    >
      {checked && "✓"}
    </span>
  );
}

/** Barra de progresso. `tone="dark"` para cartões escuros. */
export function ProgressBar({ value, className, barClassName, tone = "light" }: { value: number; className?: string; barClassName?: string; tone?: "light" | "dark" }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full", tone === "dark" ? "bg-night-3" : "bg-line-soft", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-[400ms] ease-[cubic-bezier(.2,.7,.2,1)]", tone === "dark" ? "bg-teal-bright" : "bg-teal", barClassName)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("size-16 animate-cw-spin rounded-full border-[5px] border-line border-t-teal", className)} />;
}

/** Anel do Med-Score (SVG r=15.5, traço 3, `pathLength=100`). */
export function ScoreRing({ score, max = 100, size = 112 }: { score: number; max?: number; size?: number }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EDF0EE" strokeWidth="3" />
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#009B9E" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray={`${pct} 100`} transform="rotate(-90 18 18)" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[38px] font-extrabold leading-none tracking-[-0.05em]">{score}</span>
        <span className="font-mono text-[11px] text-tone-4">/{max}</span>
      </div>
    </div>
  );
}

/** "‹ Voltar", "‹ Cancelar". */
export function BackButton({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cn("self-start py-1 text-[15px] font-semibold text-tone-2 hover:text-ink", className)} {...props}>
      ‹ {children}
    </button>
  );
}

/** Estado vazio com borda tracejada. */
export function EmptyState({ children, action, className }: { children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-line-dashed px-5 py-10 text-center text-[15px] text-tone-3", className)}>
      {children}
      {action}
    </div>
  );
}

/** Falha ao carregar, com "Tentar de novo". */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-[20px] border border-line bg-white p-5">
      <p className="text-[15px] text-tone-2">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-sm font-bold text-teal-text hover:underline">
          Tentar de novo
        </button>
      )}
    </div>
  );
}

/** Bloco cinza animado enquanto carrega. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-[20px] bg-line-soft", className)} />;
}

/** Conteúdo de página com a entrada `fadeUp`. */
export function Screen({ children, className, label }: { children: React.ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn("flex animate-cw-in flex-col gap-7", className)}>
      {children}
    </section>
  );
}
