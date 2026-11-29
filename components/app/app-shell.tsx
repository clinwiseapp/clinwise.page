"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { LogoMark } from "@/components/logo";
import { features } from "@/lib/config/features";
import { useDashboard, useMe } from "@/lib/hooks/queries";
import { cn } from "@/lib/utils";

import { useAuth } from "./auth-provider";
import { FullScreenLoader } from "./full-screen-loader";

type NavKey = "inicio" | "historico" | "estudo" | "assinatura" | "perfil";

/** Ícones de traço 18px do handoff (viewBox 24). */
const ICONS: Record<NavKey, string> = {
  inicio: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  historico: "M12 7v5l3 2M3.05 11a9 9 0 1 1 .5 4M3 4v7h7",
  estudo: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  assinatura: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h4",
  perfil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};

/** `mobile: false`: fora da navegação inferior (o handoff não muda o layout estreito). */
const NAV: { key: NavKey; href: string; label: string; short: string; mobile: boolean }[] = [
  { key: "inicio", href: "/inicio", label: "Início", short: "Início", mobile: true },
  { key: "historico", href: "/historico", label: "Histórico", short: "Histórico", mobile: true },
  ...(features.banca ? [{ key: "estudo" as const, href: "/estudo", label: "Foco na banca", short: "Banca", mobile: true }] : []),
  { key: "assinatura", href: "/assinatura", label: "Assinatura", short: "Assinatura", mobile: false },
  { key: "perfil", href: "/perfil", label: "Perfil", short: "Perfil", mobile: true },
];

const PLAN_LABEL = { free: "Livre", internship: "Internato" } as const;

/** Preferência do navegador (aberta/recolhida). Sem storage, fica aberta. */
const COLLAPSED_KEY = "cw-sidebar-collapsed";

/** Gravação, processamento e nova consulta não acendem item (o CTA representa); o resultado acende Histórico. */
function activeKey(pathname: string): NavKey | null {
  if (pathname.startsWith("/inicio")) return "inicio";
  if (pathname.startsWith("/historico")) return "historico";
  if (pathname.startsWith("/estudo")) return "estudo";
  if (pathname.startsWith("/assinatura")) return "assinatura";
  if (pathname.startsWith("/perfil")) return "perfil";
  if (/^\/consultas\/[^/]+$/.test(pathname)) return "historico";
  return null;
}

function NavIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cn("flex-none", className)}>
      <path d={path} />
    </svg>
  );
}

/** Ícone de painel lateral com seta (recolher ‹ / expandir ›). */
function PanelIcon({ expand }: { expand: boolean }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
      <path d={expand ? "M13 10l2 2-2 2" : "M15 10l-2 2 2 2"} />
    </svg>
  );
}

/**
 * Área logada. No desktop, sidebar flutuante e recolhível (212px ↔ 76px, handoff de design).
 * Abaixo de 768px vira barra no topo e navegação inferior. O middleware já redireciona quem não tem
 * a marca de sessão; aqui o app confere a sessão de verdade (refresh) e manda para o onboarding quem
 * ainda não terminou.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { isReady, signedIn, needsOnboarding, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const ready = isReady && signedIn && !needsOnboarding;
  const me = useMe(ready);
  const dashboard = useDashboard(ready);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      // Sem storage: fica aberta.
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((current) => {
      try {
        localStorage.setItem(COLLAPSED_KEY, current ? "0" : "1");
      } catch {
        // Só não lembra a escolha.
      }
      return !current;
    });
  }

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
  const plan = me.data ? PLAN_LABEL[me.data.plan] : null;
  const quota = me.data?.quota;
  const showFreeCard = !collapsed && me.data?.plan === "free" && quota?.limit != null;
  const name = me.data?.name ?? user?.name;
  const full = !collapsed;

  return (
    <div
      className="min-h-dvh transition-[grid-template-columns] duration-[220ms] ease-[cubic-bezier(.2,.7,.2,1)] md:grid"
      style={{ gridTemplateColumns: `${collapsed ? 76 : 212}px minmax(0, 1fr)` }}
    >
      <div className="sticky top-0 hidden h-dvh min-w-0 py-3 pl-3 md:block">
        <aside
          aria-label="Menu lateral"
          className="flex h-full flex-col gap-[18px] overflow-y-auto overflow-x-hidden rounded-[22px] border border-ink bg-ink px-2.5 py-3.5 text-paper"
        >
          <div className="flex h-9 flex-none items-center justify-between gap-2 pl-2 pr-1">
            <Link href="/inicio" aria-label="ClinWise, início" className="flex min-w-0 items-center gap-2">
              <LogoMark tone="dark" className="size-[22px] flex-none text-paper" />
              {full && <span className="whitespace-nowrap text-base font-extrabold tracking-[-0.03em]">ClinWise</span>}
            </Link>
            {full && (
              <button
                type="button"
                onClick={toggleCollapsed}
                title="Recolher menu"
                aria-label="Recolher menu"
                aria-expanded="true"
                className="flex size-7 flex-none items-center justify-center rounded-lg text-tone-4 hover:bg-night-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright"
              >
                <PanelIcon expand={false} />
              </button>
            )}
          </div>

          <Link
            href="/nova"
            title="Nova consulta"
            aria-label={collapsed ? "Nova consulta" : undefined}
            className="flex h-10 flex-none items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-bright text-[13px] font-bold text-ink transition-[background-color,transform] duration-150 hover:bg-[#3CCACB] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {full && <span>Nova consulta</span>}
          </Link>

          <nav aria-label="Principal" className="flex flex-none flex-col gap-1">
            {full && <p className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-tone-4">Menu</p>}
            {NAV.map((item) => {
              const isActive = active === item.key;
              const meta = item.key === "historico" && count !== undefined && count > 0 ? String(count) : null;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  title={item.label}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2.5 whitespace-nowrap rounded-xl px-2.5 text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright",
                    collapsed && "justify-center",
                    isActive ? "bg-night-3 text-paper" : "text-tone-5 hover:bg-night-2 hover:text-paper",
                  )}
                >
                  <NavIcon path={ICONS[item.key]} className={isActive ? "text-teal-bright" : undefined} />
                  {full && (
                    <>
                      <span className="min-w-0 flex-1">{item.label}</span>
                      {meta && <span className="rounded-full bg-tone-1 px-[7px] py-px font-mono text-[10px]">{meta}</span>}
                    </>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex-1" />

          {showFreeCard && quota && (
            <Link href="/assinatura" className="flex flex-none flex-col gap-2 rounded-2xl bg-night-2 p-3 hover:bg-night-3">
              <span className="flex items-baseline justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-tone-4">Plano Livre</span>
                <span className="font-mono text-[11px]">{quota.used}/{quota.limit}</span>
              </span>
              <span className="h-1 overflow-hidden rounded-sm bg-tone-1">
                <span
                  className="block h-full rounded-sm bg-teal-bright"
                  style={{ width: `${Math.min(100, (quota.used / (quota.limit || 1)) * 100)}%` }}
                />
              </span>
              <span className="text-xs font-bold text-teal-bright">Assinar o Internato ›</span>
            </Link>
          )}

          {collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expandir menu"
              aria-label="Expandir menu"
              aria-expanded="false"
              className="flex h-10 flex-none items-center justify-center rounded-xl text-tone-4 hover:bg-night-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright"
            >
              <PanelIcon expand />
            </button>
          )}

          <div className="h-px flex-none bg-night-3" />

          <Link
            href="/perfil"
            title={name}
            aria-label={collapsed ? `Perfil de ${name ?? "usuário"}` : undefined}
            className={cn("flex flex-none items-center gap-2.5 rounded-xl p-1 hover:bg-night-2", collapsed && "justify-center")}
          >
            <span aria-hidden="true" className="flex size-8 flex-none items-center justify-center rounded-[10px] bg-teal-bright text-[11px] font-extrabold text-ink">
              {me.data?.initials ?? user?.initials}
            </span>
            {full && (
              <>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-[13px] font-bold">{name}</span>
                  {(banca || plan) && (
                    <span className="truncate font-mono text-[10px] text-tone-4">{[banca, plan].filter(Boolean).join(" · ")}</span>
                  )}
                </span>
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flex-none text-tone-4">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </>
            )}
          </Link>
        </aside>
      </div>

      {/* Telas estreitas: barra no topo. */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-ink px-4 py-3 text-paper md:hidden">
        <Link href="/inicio" aria-label="ClinWise, início" className="flex items-center gap-2">
          <LogoMark tone="dark" className="size-6" />
          <span className="text-[17px] font-extrabold tracking-[-0.03em]">ClinWise</span>
        </Link>
        <Link
          href="/nova"
          className="flex h-10 items-center justify-center gap-2 rounded-full bg-teal-bright px-4 text-sm font-bold text-ink transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        >
          <span aria-hidden="true" className="size-[9px] rounded-full bg-ink" />
          Nova consulta
        </Link>
      </header>

      <main className="min-w-0 px-4 pb-28 pt-6 sm:px-8 md:px-12 md:pb-16 md:pt-9">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-7">{children}</div>
      </main>

      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-line bg-white md:hidden">
        {NAV.filter((item) => item.mobile).map((item) => (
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
