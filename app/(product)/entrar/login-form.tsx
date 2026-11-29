"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/app/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseApiError } from "@/lib/api/parseApiError";

/** Só caminhos internos: evita redirecionamento aberto via ?next=https://… ou //host. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/inicio";
}

export function LoginForm() {
  const { isReady, signedIn, needsOnboarding, sessionExpired, signIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Já logado (inclusive por outra aba): segue em frente.
  useEffect(() => {
    if (isReady && signedIn) {
      router.replace(needsOnboarding ? "/cadastro?etapa=banca" : next);
    }
  }, [isReady, needsOnboarding, next, router, signedIn]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await signIn({ email: email.trim(), password });
    } catch (err) {
      setError(parseApiError(err).firstMessage());
      setSubmitting(false);
    }
  }

  const inputClass = "h-[52px] rounded-[14px] border-[1.5px] border-line-strong bg-white px-4 text-base text-ink placeholder:text-tone-4 focus-visible:border-teal focus-visible:ring-0 focus-visible:ring-offset-0";

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-7" noValidate>
      {sessionExpired && (
        <p role="status" className="rounded-[14px] bg-line-soft px-4 py-3 text-sm">Sua sessão expirou. Entre novamente.</p>
      )}

      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-bold">
          E-mail
          <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>

        <label className="flex flex-col gap-2 text-sm font-bold">
          Senha
          <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </label>

        {/* Ainda não há fluxo de recuperação de senha na API. */}
        <p className="text-sm font-semibold text-tone-4">Esqueceu a senha? Fale com o suporte.</p>
      </div>

      {error && <p role="alert" className="-mt-3 text-sm font-semibold text-danger">{error}</p>}

      <div className="flex flex-col gap-1.5">
        <Button type="submit" variant="ink" size="app-block" disabled={submitting || !email || !password}>
          {submitting ? "Entrando…" : "Entrar"}
        </Button>
        <Button asChild variant="text" className="h-12 text-[15px]">
          <Link href="/cadastro">Criar conta</Link>
        </Button>
      </div>
    </form>
  );
}
