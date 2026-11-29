"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useAuth } from "./auth-provider";
import { FullScreenLoader } from "./full-screen-loader";

const NAV = [
  { href: "/inicio", label: "Início" },
  { href: "/estudo", label: "Estudo" },
  { href: "/gravar", label: "Gravar" },
  { href: "/perfil", label: "Perfil" },
];

/**
 * Área logada. O middleware já redireciona quem não tem a marca de sessão; aqui o app confere
 * a sessão de verdade (refresh) e manda para o onboarding quem ainda não terminou.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { isReady, signedIn, needsOnboarding, user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!signedIn) {
      router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    } else if (needsOnboarding) {
      router.replace("/cadastro?etapa=banca");
    }
  }, [isReady, needsOnboarding, pathname, router, signedIn]);

  if (!isReady || !signedIn || needsOnboarding) {
    return <FullScreenLoader />;
  }

  async function handleSignOut() {
    await signOut();
    router.replace("/entrar");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="container flex items-center justify-between gap-4 py-3">
          <Link href="/inicio" aria-label="ClinWise — início" className="shrink-0"><Logo /></Link>
          <nav aria-label="Principal" className="hidden items-center gap-6 text-[15px] font-medium md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                className={cn("transition-colors hover:text-foreground", pathname.startsWith(item.href) ? "text-foreground" : "text-muted-foreground")}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span aria-hidden className="hidden size-9 items-center justify-center rounded-full bg-muted text-sm font-semibold sm:flex">{user?.initials}</span>
            <Button size="sm" variant="ghost" onClick={handleSignOut}>Sair</Button>
          </div>
        </div>
      </header>

      <main className="container flex-1 pb-24 md:pb-10">{children}</main>

      {/* Navegação inferior no celular, como a tab bar do app. */}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-background/95 backdrop-blur md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname.startsWith(item.href) ? "page" : undefined}
            className={cn("py-3 text-center text-sm font-medium", pathname.startsWith(item.href) ? "text-foreground" : "text-muted-foreground")}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
