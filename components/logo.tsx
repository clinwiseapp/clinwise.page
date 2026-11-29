import { cn } from "@/lib/utils";

/**
 * Glifo do ClinWise: o "W" de traço contínuo do handoff de design (assets/logo-svg).
 * `tone="dark"` é para fundo escuro (traço claro + ciano brilhante).
 */
export function LogoMark({ className, framed = false, tone = "light" }: { className?: string; framed?: boolean; tone?: "light" | "dark" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={cn("size-[30px]", className)}>
      {framed && <rect x="4" y="4" width="92" height="92" rx="24" stroke="currentColor" strokeWidth="8" />}
      <g strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22,28 38,74 50,48" stroke="currentColor" />
        <polyline points="50,48 62,74 78,28" stroke={tone === "dark" ? "#16BBBC" : "#009B9E"} />
      </g>
    </svg>
  );
}

export function Logo({ className, tone = "light", markClassName, textClassName }: { className?: string; tone?: "light" | "dark"; markClassName?: string; textClassName?: string }) {
  return (
    <span className={cn("flex items-center justify-center gap-2.5", className)}>
      <LogoMark tone={tone} className={markClassName} />
      <span className={cn("font-display text-[21px] font-extrabold tracking-[-0.03em]", textClassName)}>ClinWise</span>
    </span>
  );
}
