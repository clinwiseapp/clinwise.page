import type { Metadata } from "next";
import { Suspense } from "react";

import { FullScreenLoader } from "@/components/app/full-screen-loader";

import { SignupFlow } from "./signup-flow";

export const metadata: Metadata = { title: "Criar conta" };

/**
 * Criar conta (telas `signup` e `creating` do protótipo web; especificação em
 * docs/design_handoff_clinwise_app/reference/ClinWise Fluxo de Abertura de Conta.dc.html).
 */
export default function CadastroPage() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <SignupFlow />
    </Suspense>
  );
}
