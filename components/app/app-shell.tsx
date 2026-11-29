"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { LogoMark } from "@/components/logo";
import { features } from "@/lib/config/features";
import { FORMAT_LABEL } from "@/lib/format";
import { useDashboard, useMe } from "@/lib/hooks/queries";
import { cn } from "@/lib/utils";

import { useAuth } from "./auth-provider";
import { FullScreenLoader } from "./full-screen-loader";

type NavKey = "inicio" | "historico" | "estudo" | "perfil";

const NAV: { key: NavKey; href: string; label: string; short: string }[] = [
  { key: "inicio", href: "/inicio", label: "Início", short: "Início" },
  { key: "historico", href: "/historico", label: "Histórico", short: "Histórico" },
  ...(features.banca ? [{ key: "estudo" as const, href: "/estudo", label: "Foco na banca", short: "Banca" }] : []),
  { key: "perfil", href: "/perfil", label: "Perfil", short: "Perfil" },
];

/** Gravação, processamento e nova consulta não acendem item (o CTA representa); o resultado acende Histórico. */
function activeKey(pathname: string): NavKey | null {
  if (pathname.startsWith("/inicio")) return "inicio";
  if (pathname.startsWith("/historico")) return "historico";
  if (pathname.startsWith("/estudo")) return "estudo";
  if (pathname.startsWith("/perfil")) return "perfil";
  if (/^\/consultas\/[^/]+$/.test(pathname)) return "historico";
  return null;
}

/**
 * Área logada: sidebar escura de 232px (handoff de design). Abaixo de 768px vira barra no topo
 * e navegação inferior. O middleware já redireciona quem não tem a marca de sessão; aqui o app
 * confere a sessão de verdade (refresh) e manda para o onboarding quem ainda não terminou.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { isReady, signedIn, needsOnboarding, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const ready = isReady && signedIn && !needsOnboarding;
  const me = useMe(ready);
  const dashboard = useDashboard(ready);

  useEffect(() => {
    if (!isReady) return;

    if (!signedIn) {
      router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    } else if (needsOnboarding) {
      router.replace("/cadastro?etapa=banca");
    }
  }, [isReady, needsOnboarding, pathname, router, signedIn]);

  if (!ready) {
    return <FullScreenLoader />;
  }

  const active = activeKey(pathname);
  const count = dashboard.data?.consultationCount;
  const banca = me.data?.targetBanca?.shortName;
  const format = me.data ? FORMAT_LABEL[me.data.anamnesisFormat] : null;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-7 bg-ink px-4 pb-5 pt-7 text-paper md:flex">
        <Link href="/inicio" aria-label="ClinWise, início" className="flex items-center gap-2.5 px-2.5">
          <LogoMark tone="dark" className="size-7" />
          <span className="text-[19px] font-extrabold tracking-[-0.03em]">ClinWise</span>
        </Link>

        <NewConsultationLink className="h-[46px]" />

        <nav aria-label="Principal" className="flex flex-col gap-0.5">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              className={cn(
                "flex h-[42px] items-center justify-between rounded-[10px] px-3 text-[15px] font-semibold transition-colors duration-150",
                active === item.key ? "bg-night-3 text-paper" : "text-tone-5 hover:bg-night-2 hover:text-paper",
              )}
            >
              <span>{item.label}</span>
              {item.key === "historico" && count !== undefined && count > 0 && <span className="font-mono text-xs opacity-60">{count}</span>}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        <Link href="/perfil" className="flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-night-2">
          <span aria-hidden="true" className="flex size-[38px] flex-none items-center justify-center rounded-full bg-teal-bright text-[13px] font-extrabold text-ink">
            {me.data?.initials ?? user?.initials}
          </span>
          <span className="flex min-w-0 flex-col gap-px">
            <span className="truncate text-sm font-bold">{me.data?.name ?? user?.name}</span>
            {(banca || format) && (
              <span className="truncate font-mono text-[11px] opacity-60">{[banca, format].filter(Boolean).join(" · ")}</span>
            )}
          </span>
        </Link>
      </aside>

      {/* Telas estreitas: barra no topo. */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-ink px-4 py-3 text-paper md:hidden">
        <Link href="/inicio" aria-label="ClinWise, início" className="flex items-center gap-2">
          <LogoMark tone="dark" className="size-6" />
          <span className="text-[17px] font-extrabold tracking-[-0.03em]">ClinWise</span>
        </Link>
        <NewConsultationLink className="h-10 px-4 text-sm" />
      </header>

      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-8 md:px-12 md:pb-16 md:pt-9">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-7">{children}</div>
      </main>

      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-line bg-white md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active === item.key ? "page" : undefined}
            className={cn("py-3.5 text-center text-[13px] font-semibold", active === item.key ? "text-ink" : "text-tone-4")}
          >
            {item.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function NewConsultationLink({ className }: { className?: string }) {
  return (
    <Link
      href="/nova"
      className={cn(
        "flex items-center justify-center gap-2 rounded-full bg-teal-bright text-[15px] font-bold text-ink transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
        className,
      )}
    >
      <span aria-hidden="true" className="size-[9px] rounded-full bg-ink" />
      Nova consulta
    </Link>
  );
}
