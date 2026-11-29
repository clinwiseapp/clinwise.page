"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

import { queryKeys } from "@/lib/api/queryKeys";
import { Dashboard } from "@/lib/api/types";
import { useGrantAudioConsent } from "@/lib/hooks/mutations";
import { ConsentsService } from "@/lib/services/ConsentsService";

import { Dialog } from "./dialog";

type Pending = { kind: "quota"; limit: number } | { kind: "consent" } | { kind: "consent-error" };

/**
 * Antes de gravar ou enviar áudio: confere a cota do plano e o aceite de tratamento de áudio
 * (useCaptureGuard do app mobile). O servidor confere de novo; aqui só antecipa a mensagem.
 * Devolve `ensure()` (true = pode seguir) e o diálogo, que a tela precisa renderizar.
 */
export function useCaptureGuard() {
  const queryClient = useQueryClient();
  const grant = useGrantAudioConsent();
  const [pending, setPending] = useState<Pending | null>(null);
  const [checking, setChecking] = useState(false);
  const resolveRef = useRef<((ok: boolean) => void) | null>(null);

  const settle = useCallback((ok: boolean) => {
    resolveRef.current?.(ok);
    resolveRef.current = null;
    setPending(null);
  }, []);

  const ensure = useCallback(async (): Promise<boolean> => {
    const quota = queryClient.getQueryData<Dashboard>(queryKeys.dashboard)?.quota;

    if (quota && quota.limit !== null && quota.used >= quota.limit) {
      setPending({ kind: "quota", limit: quota.limit });
      return new Promise((resolve) => { resolveRef.current = () => resolve(false); });
    }

    setChecking(true);
    let hasConsent = true;

    try {
      const consents = await queryClient.fetchQuery({ queryKey: queryKeys.consents, queryFn: () => ConsentsService.list(), staleTime: 60_000 });
      hasConsent = consents.some((consent) => consent.type === "audio_processing");
    } catch {
      // Sem rede: segue; o servidor recusa com ConsentRequired se faltar o aceite.
    } finally {
      setChecking(false);
    }

    if (hasConsent) return true;

    setPending({ kind: "consent" });
    return new Promise((resolve) => { resolveRef.current = resolve; });
  }, [queryClient]);

  async function authorize() {
    try {
      await grant.mutateAsync();
      settle(true);
    } catch {
      setPending({ kind: "consent-error" });
    }
  }

  const dialog = (
    <>
      <Dialog
        open={pending?.kind === "quota"}
        title="Limite do plano Livre"
        onClose={() => settle(false)}
        actions={[{ label: "Entendi", onClick: () => settle(false) }]}
      >
        {pending?.kind === "quota" && `Você já usou as ${pending.limit} consultas deste mês. A cota renova no início do próximo mês.`}
      </Dialog>
      <Dialog
        open={pending?.kind === "consent" || pending?.kind === "consent-error"}
        title="O microfone e os seus dados"
        onClose={() => settle(false)}
        actions={[
          { label: "Agora não", variant: "secondary", onClick: () => settle(false) },
          { label: grant.isPending ? "Salvando…" : "Autorizar", onClick: authorize, disabled: grant.isPending },
        ]}
      >
        <p>O áudio é processado com criptografia, sem identificação do paciente, e usado só para gerar a sua análise. Você pode apagar as consultas quando quiser.</p>
        {pending?.kind === "consent-error" && <p role="alert" className="mt-3 font-semibold text-danger">Não foi possível salvar a autorização. Tente novamente.</p>}
      </Dialog>
    </>
  );

  return { ensure, checking, dialog };
}
