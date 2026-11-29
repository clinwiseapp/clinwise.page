import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/logo";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function EntrarPage() {
  return (
    <main className="container flex min-h-dvh max-w-[440px] flex-col items-center justify-center gap-8 py-12">
      <Link href="/" aria-label="ClinWise — página inicial"><Logo /></Link>
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">Entrar</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
