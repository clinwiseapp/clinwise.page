import { LogoMark } from "@/components/logo";

export function FullScreenLoader({ label = "Carregando" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-dvh flex-col items-center justify-center gap-4 text-ink">
      <LogoMark className="size-10 animate-pulse" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
