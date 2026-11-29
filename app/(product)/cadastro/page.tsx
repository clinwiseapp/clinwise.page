"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ScreenPlaceholder } from "@/components/app/screen-placeholder";
import { Logo } from "@/components/logo";

/**
 * Cadastro (telas 03–10). A landing chega aqui com `/cadastro#email=…`. O e-mail vai no
 * fragmento, que o navegador não envia ao servidor (não aparece nos logs da Vercel).
 * `?etapa=banca` é a retomada (conta criada, banca e microfone pendentes).
 */
function readEmailFromHash() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return params.get("email") ?? "";
}

export default function CadastroPage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    setEmail(readEmailFromHash());

    // Tira o e-mail da barra de endereço e do histórico depois de ler.
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <main className="container flex min-h-dvh max-w-[560px] flex-col gap-6 py-12">
      <Link href="/" aria-label="ClinWise — página inicial"><Logo className="justify-start" /></Link>
      <ScreenPlaceholder
        screen="03–10"
        title="Criar conta"
        description={`Fluxo em etapas do app: nome, e-mail, senha, confirmação, celular e aceites, banca, microfone e "Criando sua conta".${email ? ` E-mail recebido da landing: ${email}.` : ""}`}
      />
      <Link href="/entrar" className="text-sm font-semibold text-signal underline underline-offset-2">Já tenho conta</Link>
    </main>
  );
}
