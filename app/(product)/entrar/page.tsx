import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LogoMark } from "@/components/logo";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

/**
 * Entrar (tela 1 do protótipo web): foto com gradiente à esquerda e formulário à direita.
 * As colunas empilham em telas estreitas.
 */
export default function EntrarPage() {
  return (
    <main className="grid min-h-dvh animate-cw-in grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))]">
      <div className="relative min-h-[420px] overflow-hidden bg-ink text-paper md:min-h-[560px]">
        {/*
          Foto: estudante de medicina de jaleco em rodízio hospitalar, luz natural.
          Pendente (o protótipo usa placeholder): salvar em public/login.jpg e trocar este bloco por
          <Image src="/login.jpg" alt="" fill priority className="object-cover" />.
        */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_20%,#1E3A3F_0%,#10171C_60%)]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,23,28,0.6)_0%,rgba(16,23,28,0.1)_30%,rgba(16,23,28,0.75)_65%,#10171C_92%)]" />
        <div className="relative flex h-full flex-col justify-between gap-10 px-6 py-8 sm:px-12 sm:py-10">
          <Link href="/" aria-label="ClinWise, página inicial" className="flex items-center gap-2.5 self-start">
            <LogoMark tone="dark" className="text-paper" />
            <span className="text-xl font-extrabold tracking-[-0.03em]">ClinWise</span>
          </Link>
          <div className="flex max-w-[520px] flex-col gap-3.5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-teal-bright">Para estudantes de medicina</p>
            <p className="text-[34px] font-extrabold leading-[1.03] tracking-[-0.035em] sm:text-[46px]">Grave a consulta. Receba a anamnese e a sua nota.</p>
            <p className="text-[17px] leading-normal text-line-strong">Feito para quem treina anamnese para a prova prática.</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-8">
        <div className="flex w-full max-w-[400px] flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-extrabold tracking-[-0.03em]">Entrar</h1>
            <p className="text-[15px] text-tone-2">Continue de onde parou no celular.</p>
          </div>
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="text-[13px] leading-normal text-tone-4">Ferramenta de estudo. Peça o consentimento do paciente antes de gravar.</p>
        </div>
      </div>
    </main>
  );
}
