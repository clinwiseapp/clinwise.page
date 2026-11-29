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

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4" noValidate>
      {sessionExpired && (
        <p role="status" className="rounded-2xl bg-muted px-4 py-3 text-sm">Sua sessão expirou. Entre novamente.</p>
      )}

      <label className="flex flex-col gap-2 text-sm font-medium">
        E-mail
        <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium">
        Senha
        <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}

      <Button type="submit" size="block" disabled={submitting || !email || !password}>
        {submitting ? "Entrando…" : "Entrar"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Ainda não tem conta? <Link href="/cadastro" className="font-semibold text-signal underline underline-offset-2">Criar conta grátis</Link>
      </p>
    </form>
  );
}
