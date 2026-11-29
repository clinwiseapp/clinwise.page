"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/app/auth-provider";
import { Dialog } from "@/components/app/dialog";
import { Card, Chip, ErrorState, Screen, Segmented, Skeleton, Toggle } from "@/components/app/ui";
import { parseApiError } from "@/lib/api/parseApiError";
import { AnamnesisFormat } from "@/lib/api/types";
import { features } from "@/lib/config/features";
import { useUpdateMe, useUpdatePreferences } from "@/lib/hooks/mutations";
import { useBancas, useMe, useStats } from "@/lib/hooks/queries";

/** Perfil (tela 9 do protótipo web). */
export default function PerfilPage() {
  const router = useRouter();
  const { signOut } = useAuth();
  const me = useMe();
  const stats = useStats();
  const bancas = useBancas();
  const updateMe = useUpdateMe();
  const updatePreferences = useUpdatePreferences();
  const [pickingBanca, setPickingBanca] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (me.error) {
    return <ErrorState message={parseApiError(me.error).firstMessage()} onRetry={() => me.refetch()} />;
  }

  if (!me.data) {
    return (
      <div className="flex max-w-[760px] flex-col gap-6">
        <Skeleton className="h-[72px]" />
        <Skeleton className="h-[96px]" />
        <Skeleton className="h-[300px]" />
      </div>
    );
  }

  const user = me.data;
  const best = stats.data?.bestSpecialty;
  const subtitle = [user.school?.name, user.coursePhaseLabel].filter(Boolean).join(" · ");
  const saveError = updateMe.error ?? updatePreferences.error;

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    router.replace("/entrar");
  }

  return (
    <Screen label="Perfil" className="max-w-[760px] gap-6">
      <div className="flex items-center gap-[18px]">
        <span aria-hidden="true" className="flex size-[72px] flex-none items-center justify-center rounded-full bg-ink text-[22px] font-extrabold text-paper">
          {user.initials}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="truncate text-[28px] font-extrabold tracking-[-0.025em]">{user.name}</h1>
          {subtitle && <p className="text-[15px] text-tone-2">{subtitle}</p>}
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2.5">
        <Stat value={stats.data?.consultationCount ?? "—"} label={stats.data?.consultationCount === 1 ? "consulta" : "consultas"} />
        <Stat value={stats.data?.medScoreAverage ?? "—"} label="Med-Score médio" />
        <Stat value={best?.average ?? "—"} label={best ? `melhor: ${best.name.toLowerCase()}` : "melhor especialidade"} />
      </dl>

      <Card className="overflow-hidden">
        <Row title="Padrão de anamnese" hint="Os dois são gerados; este abre primeiro." wrap>
          <Segmented<AnamnesisFormat>
            label="Padrão de anamnese"
            value={user.anamnesisFormat}
            disabled={updateMe.isPending}
            onChange={(anamnesisFormat) => updateMe.mutate({ anamnesisFormat })}
            options={[{ value: "porto", label: "Porto" }, { value: "soap", label: "SOAP" }]}
          />
        </Row>

        {features.banca && (
          <Row title="Banca dos sonhos" hint="Define o Foco na banca e o card da Início.">
            <button
              type="button"
              onClick={() => setPickingBanca(true)}
              className="h-9 rounded-full border border-ink bg-ink px-3.5 font-mono text-[13px] text-paper hover:bg-tone-1"
            >
              {user.targetBanca?.shortName ?? "Escolher"}
            </button>
          </Row>
        )}

        <Row title="Apagar áudio após análise" hint="Fica só a anamnese anonimizada.">
          <Toggle
            label="Apagar áudio após análise"
            checked={user.preferences.deleteAudioAfterAnalysis}
            onChange={(deleteAudioAfterAnalysis) => updatePreferences.mutate({ deleteAudioAfterAnalysis })}
          />
        </Row>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full px-5 py-[18px] text-left text-[15px] font-bold text-danger transition-colors hover:bg-paper disabled:opacity-60"
        >
          {signingOut ? "Saindo…" : "Sair da conta"}
        </button>
      </Card>

      {saveError && <p role="alert" className="text-sm font-semibold text-danger">{parseApiError(saveError).firstMessage("Não foi possível salvar. Tente novamente.")}</p>}

      <Dialog
        open={pickingBanca}
        title="Banca dos sonhos"
        onClose={() => setPickingBanca(false)}
        actions={[{ label: "Fechar", variant: "secondary", onClick: () => setPickingBanca(false) }]}
      >
        <div role="group" aria-label="Banca" className="mt-2 flex flex-wrap gap-2">
          {(bancas.data ?? []).map((banca) => (
            <Chip
              key={banca.id}
              mono
              title={banca.name}
              active={banca.id === user.targetBanca?.id}
              disabled={updateMe.isPending}
              onClick={() => updateMe.mutate({ targetBancaId: banca.id }, { onSuccess: () => setPickingBanca(false) })}
            >
              {banca.shortName}
            </Chip>
          ))}
        </div>
      </Dialog>
    </Screen>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    // dt antes do dd no HTML; o flex-col-reverse põe o número em cima.
    <div className="flex flex-col-reverse justify-end gap-1 rounded-[18px] border border-line bg-white p-[18px]">
      <dt className="text-[13px] text-tone-2">{label}</dt>
      <dd className="text-[28px] font-extrabold tracking-[-0.03em]">{value}</dd>
    </div>
  );
}

function Row({ title, hint, children, wrap }: { title: string; hint: string; children: React.ReactNode; wrap?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 border-b border-line-soft px-5 py-[18px] ${wrap ? "flex-wrap" : ""}`}>
      <div className="flex flex-col gap-0.5">
        <span className="text-[15px] font-bold">{title}</span>
        <span className="text-[13px] text-tone-4">{hint}</span>
      </div>
      {children}
    </div>
  );
}
