"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/components/app/auth-provider";
import { FullScreenLoader } from "@/components/app/full-screen-loader";
import { MonoLabel } from "@/components/app/ui";
import { LogoMark } from "@/components/logo";
import { parseApiError } from "@/lib/api/parseApiError";
import { queryKeys } from "@/lib/api/queryKeys";
import { AnamnesisFormat } from "@/lib/api/types";
import { ErrorCode } from "@/lib/api/types/ErrorCode";
import { FORMAT_LABEL } from "@/lib/format";
import { useBancas, useMe } from "@/lib/hooks/queries";
import { ConsentsService } from "@/lib/services/ConsentsService";
import { MeService } from "@/lib/services/MeService";
import {
  AccountField,
  AccountFields,
  normalizeEmail,
  normalizeName,
  toE164,
  validateAccount,
} from "@/lib/signup/validation";
import { cn } from "@/lib/utils";

import { AccountStep, BillingCycle, ChoicesStep, CreatingStep, PlanStep, StageState } from "./signup-steps";

type Step = 1 | 2 | 3;

/** Banca pré-selecionada (especificação, seção 2). */
const DEFAULT_BANCA = "USP-SP";

const STEP_META: Record<Step, { label: string; sub: string; title: string; description: string }> = {
  1: { label: "Sua conta", sub: "Nome, e-mail, senha e celular", title: "Crie sua conta", description: "Você vai usar o e-mail e a senha para entrar no app e na web." },
  2: { label: "Banca e padrão", sub: "O que a sua prova cobra", title: "Sua banca dos sonhos", description: "Cada caso volta com o que essa banca mais cobra sobre o tema." },
  3: { label: "Plano", sub: "Livre ou Internato", title: "Escolha o seu plano", description: "Comece no Livre e assine quando quiser. Sem fidelidade." },
};

const STEPS: Step[] = [1, 2, 3];

/** O e-mail digitado na landing chega no fragmento (`#email=`), que não vai para o servidor nem para os logs. */
function readEmailFromHash() {
  return new URLSearchParams(window.location.hash.slice(1)).get("email") ?? "";
}

/**
 * Fluxo web de abertura de conta: 1 Sua conta → 2 Banca e padrão → 3 Plano → Criando a conta → Início.
 * - A conta é criada no fim do passo 1 (POST /auth/signup). Quem sai depois disso volta no passo 2:
 *   o login e o AppShell mandam para `/cadastro?etapa=banca` enquanto `onboardingCompleted` for falso.
 * - Banca, padrão, aceites e preferências só são gravados em "Criando a conta", junto com o fim do onboarding.
 * - O passo 4 (Pagamento) fica de fora até existir gateway; a conta nasce no Livre.
 */
export function SignupFlow() {
  const { isReady, signedIn, needsOnboarding, signUp, finishOnboarding, signOut } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<"form" | "creating">("form");
  const [step, setStep] = useState<Step>(1);
  /** Conta já existe (criada aqui ou retomada): o passo 1 não volta mais. */
  const [accountCreated, setAccountCreated] = useState(false);
  const [resumed, setResumed] = useState(false);
  const bootedRef = useRef(false);

  // Passo 1
  const [account, setAccount] = useState<AccountFields>({ name: "", email: "", password: "", confirmPassword: "", phone: "" });
  const [showErrors, setShowErrors] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<AccountField, string>>>({});
  const [emailTaken, setEmailTaken] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Passo 2
  const [bancaId, setBancaId] = useState<string | null>(null);
  const [format, setFormat] = useState<AnamnesisFormat>("porto");
  const [deleteAudio, setDeleteAudio] = useState(true);
  const [bancaError, setBancaError] = useState<string | null>(null);
  const prefilledRef = useRef(false);

  // Passo 3
  const [cycle, setCycle] = useState<BillingCycle>("annual");

  const valid = useMemo(() => validateAccount(account), [account]);
  const allValid = Object.values(valid).every(Boolean);

  const bancas = useBancas();
  const me = useMe(resumed);

  // E-mail vindo da landing; some da barra de endereço depois de lido.
  useEffect(() => {
    const email = readEmailFromHash();
    if (email) setAccount((current) => ({ ...current, email: normalizeEmail(email) }));
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  // Já tem conta e terminou o onboarding: não há o que fazer aqui.
  useEffect(() => {
    if (isReady && signedIn && !needsOnboarding) router.replace("/inicio");
  }, [isReady, needsOnboarding, router, signedIn]);

  // Retomada: sessão aberta, mas onboarding pendente → passo 2.
  useEffect(() => {
    if (!isReady || bootedRef.current) return;
    bootedRef.current = true;

    if (signedIn && needsOnboarding) {
      setAccountCreated(true);
      setResumed(true);
      setStep(2);
    }
  }, [isReady, needsOnboarding, signedIn]);

  // Na retomada, mantém o que já estava salvo no perfil.
  useEffect(() => {
    if (!me.data || prefilledRef.current) return;
    prefilledRef.current = true;
    if (me.data.targetBanca) setBancaId(me.data.targetBanca.id);
    setFormat(me.data.anamnesisFormat);
    setDeleteAudio(me.data.preferences.deleteAudioAfterAnalysis);
  }, [me.data]);

  // Banca padrão quando a lista chega.
  useEffect(() => {
    if (bancaId || !bancas.data?.length || (resumed && !me.isFetched)) return;
    setBancaId((bancas.data.find((banca) => banca.shortName === DEFAULT_BANCA) ?? bancas.data[0]).id);
  }, [bancaId, bancas.data, me.isFetched, resumed]);

  // Quem chega com ?etapa=banca sem sessão (expirou) começa do zero, mas o endereço não deve enganar.
  useEffect(() => {
    if (isReady && !signedIn && !accountCreated && searchParams.get("etapa")) router.replace("/cadastro");
  }, [accountCreated, isReady, router, searchParams, signedIn]);

  const selectedBanca = bancas.data?.find((banca) => banca.id === bancaId) ?? null;

  function changeAccount(field: AccountField, value: string) {
    setAccount((current) => ({ ...current, [field]: value }));
    setFormError(null);

    if (serverErrors[field]) {
      setServerErrors((current) => {
        const rest = { ...current };
        delete rest[field];
        return rest;
      });
      if (field === "email") setEmailTaken(false);
    }
  }

  async function submitAccount() {
    if (!allValid) {
      setShowErrors(true);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setServerErrors({});
    setEmailTaken(false);

    try {
      await signUp({
        name: normalizeName(account.name),
        email: normalizeEmail(account.email),
        password: account.password,
        phone: toE164(account.phone),
      });
      setAccountCreated(true);
      setStep(2);
      window.scrollTo(0, 0);
    } catch (error) {
      const apiError = parseApiError(error);

      if (apiError.hasCode(ErrorCode.EMAIL_ALREADY_IN_USE)) {
        setServerErrors({ email: "Este e-mail já tem conta." });
        setEmailTaken(true);
      } else if (apiError.hasCode(ErrorCode.PHONE_ALREADY_IN_USE)) {
        setServerErrors({ phone: apiError.firstMessage("Este celular já está em uso.") });
      } else {
        const fields = apiError.fieldErrors();
        const known = (["name", "email", "password", "phone"] as const).filter((field) => fields[field]);

        if (known.length > 0) {
          setServerErrors(Object.fromEntries(known.map((field) => [field, fields[field]])));
        } else {
          setFormError(apiError.isNetworkError
            ? "Sem conexão. Confira a internet e tente de novo."
            : apiError.firstMessage("Não foi possível criar a conta. Tente novamente."));
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Criando a conta -------------------------------------------------------------------------

  type Stage = "choices" | "dashboard";
  const [stageStates, setStageStates] = useState<Record<Stage, StageState>>({ choices: "pending", dashboard: "pending" });
  const [creatingError, setCreatingError] = useState<string | null>(null);
  const [creatingRunning, setCreatingRunning] = useState(false);
  const doneStagesRef = useRef(new Set<Stage>());
  const runningRef = useRef(false);

  const runStage = useCallback(async (stage: Stage) => {
    if (stage === "choices") {
      if (!bancaId) throw new Error("banca");
      await MeService.updateMe({ targetBancaId: bancaId, anamnesisFormat: format });
      // Continuar no passo 1 implica o aceite. O backend ignora aceite repetido (retomada).
      await ConsentsService.grantMany(["terms", "privacy_policy"]);
      await MeService.updatePreferences({ deleteAudioAfterAnalysis: deleteAudio });
      const user = await MeService.completeOnboarding();
      queryClient.setQueryData(queryKeys.me, user);
      return;
    }

    // Pré-carrega a Início; se falhar, a própria Início tenta de novo.
    try {
      await queryClient.fetchQuery({ queryKey: queryKeys.dashboard, queryFn: () => MeService.getDashboard() });
    } catch {
      // Não bloqueia a entrada.
    }
  }, [bancaId, deleteAudio, format, queryClient]);

  const runCreating = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    setCreatingRunning(true);
    setCreatingError(null);

    for (const stage of ["choices", "dashboard"] as Stage[]) {
      if (doneStagesRef.current.has(stage)) continue;
      setStageStates((current) => ({ ...current, [stage]: "running" }));

      try {
        await runStage(stage);
        doneStagesRef.current.add(stage);
        setStageStates((current) => ({ ...current, [stage]: "done" }));
      } catch (error) {
        const apiError = parseApiError(error);
        setStageStates((current) => ({ ...current, [stage]: "pending" }));
        runningRef.current = false;
        setCreatingRunning(false);

        if (apiError.hasCode(ErrorCode.BANCA_NOT_FOUND) || apiError.hasCode(ErrorCode.ONBOARDING_INCOMPLETE)) {
          setBancaError(apiError.firstMessage("Escolha a sua banca de novo."));
          setPhase("form");
          setStep(2);
          return;
        }

        setStageStates((current) => ({ ...current, [stage]: "failed" }));
        setCreatingError(apiError.isNetworkError
          ? "Sem conexão. Suas escolhas continuam aqui; tente de novo."
          : apiError.firstMessage("Não foi possível salvar as suas escolhas. Tente novamente."));
        return;
      }
    }

    runningRef.current = false;
    setCreatingRunning(false);
    // Publica o usuário; o efeito acima leva para a Início.
    finishOnboarding();
    router.replace("/inicio");
  }, [finishOnboarding, router, runStage]);

  function startCreating() {
    setBancaError(null);
    setPhase("creating");
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (phase === "creating") runCreating();
  }, [phase, runCreating]);

  // ---- Navegação --------------------------------------------------------------------------------

  function next() {
    if (step === 1) return submitAccount();
    if (step === 2) {
      if (!bancaId) {
        setBancaError("Escolha a sua banca dos sonhos.");
        return;
      }
      setStep(3);
      window.scrollTo(0, 0);
      return;
    }
    startCreating();
  }

  function back() {
    if (step === 3) setStep(2);
    else if (step === 1) router.push("/entrar");
  }

  async function leave() {
    await signOut();
    router.replace("/entrar");
  }

  if (!isReady || (signedIn && !needsOnboarding && phase !== "creating")) {
    return <FullScreenLoader />;
  }

  if (phase === "creating") {
    const formatLabel = FORMAT_LABEL[format];
    return (
      <CreatingStep
        running={creatingRunning}
        errorMessage={creatingError}
        onRetry={runCreating}
        stages={[
          { label: "Criando a conta", sub: "Validando e-mail e senha", state: "done" },
          { label: "Salvando suas escolhas", sub: `${selectedBanca?.shortName ?? "Banca"} · ${formatLabel}`, state: stageStates.choices },
          { label: "Preparando o painel", sub: "Carregando o Início", state: stageStates.dashboard },
        ]}
      />
    );
  }

  const meta = STEP_META[step];
  const canGoBack = step === 1 || step === 3;
  const ctaLabel = step === 1
    ? (submitting ? "Criando a conta…" : "Continuar")
    : step === 2
      ? (selectedBanca ? `Continuar com ${selectedBanca.shortName}` : "Continuar")
      : "Criar conta no Livre";
  const ctaMuted = (step === 1 && !allValid) || (step === 2 && !bancaId);

  return (
    <main className="flex min-h-dvh animate-cw-in flex-wrap">
      <aside className="flex flex-[1_1_320px] flex-col gap-10 bg-ink p-6 text-paper sm:p-10">
        <Link href="/" aria-label="ClinWise, página inicial" className="flex items-center gap-2.5 self-start">
          <LogoMark tone="dark" className="text-paper" />
          <span className="text-xl font-extrabold tracking-[-0.03em]">ClinWise</span>
        </Link>

        <div className="flex flex-col gap-2.5">
          <MonoLabel className="text-[11px] tracking-[0.16em] text-teal-bright">Criar conta</MonoLabel>
          <p className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em]">Leva dois minutos.</p>
          <p className="text-[15px] leading-normal text-tone-5">Você sai daqui com a banca configurada para a primeira consulta.</p>
        </div>

        <ol className="flex flex-col gap-1">
          {STEPS.map((n) => {
            const done = n < step || (n === 1 && accountCreated);
            const current = n === step;
            return (
              <li key={n} aria-current={current ? "step" : undefined} className="flex items-center gap-3.5 py-2.5">
                <span
                  className={cn(
                    "flex size-7 flex-none items-center justify-center rounded-full border-[1.5px] font-mono text-xs font-medium transition-colors duration-200",
                    done ? "border-teal-bright bg-teal-bright text-ink" : current ? "border-paper text-paper" : "border-night-4 text-tone-4",
                  )}
                >
                  {done ? "✓" : n}
                </span>
                <div className="flex flex-col gap-px">
                  <p className={cn("text-[15px] font-bold", done || current ? "text-paper" : "text-tone-4")}>{STEP_META[n].label}</p>
                  <p className="text-[13px] text-tone-4">{STEP_META[n].sub}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="hidden flex-1 sm:block" />
        <p className="text-[13px] leading-normal text-tone-4">Ferramenta de estudo. Peça o consentimento do paciente antes de gravar.</p>
      </aside>

      <div className="flex flex-[3_1_520px] justify-center px-4 pb-14 pt-8 sm:px-12">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            next();
          }}
          className="flex w-full max-w-[600px] flex-col gap-[26px]"
        >
          <div className="flex items-center justify-between gap-4">
            {canGoBack ? (
              <button type="button" onClick={back} className="py-2 text-[15px] font-semibold text-tone-2 hover:text-ink">‹ Voltar</button>
            ) : <span />}
            {accountCreated ? (
              <button type="button" onClick={leave} className="text-sm font-bold text-teal-text hover:underline">Sair</button>
            ) : (
              <p className="text-sm text-tone-2">
                Já tem conta? <Link href="/entrar" className="font-bold text-teal-text hover:underline">Entrar</Link>
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <MonoLabel as="p" className="text-[11px] text-teal-text">Passo {step} de {STEPS.length}</MonoLabel>
            <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em]">{meta.title}</h1>
            <p className="text-[15px] leading-normal text-tone-2">{meta.description}</p>
          </div>

          {step === 1 && (
            <AccountStep
              values={account}
              valid={valid}
              showErrors={showErrors}
              serverErrors={serverErrors}
              emailTaken={emailTaken}
              showPassword={showPassword}
              disabled={submitting}
              onChange={changeAccount}
              onToggleShowPassword={() => setShowPassword((value) => !value)}
            />
          )}

          {step === 2 && (
            <ChoicesStep
              bancas={bancas.data}
              loading={bancas.isPending}
              loadError={bancas.isError}
              onRetryBancas={() => bancas.refetch()}
              bancaId={bancaId}
              format={format}
              deleteAudio={deleteAudio}
              bancaError={bancaError}
              disabled={false}
              onBanca={(id) => {
                setBancaId(id);
                setBancaError(null);
              }}
              onFormat={setFormat}
              onDeleteAudio={setDeleteAudio}
            />
          )}

          {step === 3 && <PlanStep cycle={cycle} onCycle={setCycle} />}

          {formError && <p role="alert" className="-mt-2 text-sm font-semibold text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className={cn(
              "h-14 rounded-full text-base font-bold text-paper transition-[background-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2",
              ctaMuted || submitting ? "bg-tone-4" : "bg-ink hover:bg-tone-1",
            )}
          >
            {ctaLabel}
          </button>
        </form>
      </div>
    </main>
  );
}
