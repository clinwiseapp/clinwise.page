"use client";

import Link from "next/link";
import { useId } from "react";

import { Chip, Segmented, Skeleton, Spinner, Toggle, ErrorState } from "@/components/app/ui";
import { AnamnesisFormat, Banca } from "@/lib/api/types";
import {
  ACCOUNT_ERRORS,
  AccountField,
  AccountFields,
  PASSWORD_RULES,
  formatPhone,
  phoneDigits,
} from "@/lib/signup/validation";
import { FREE_PLAN_ITEMS, INTERNSHIP_PLAN_ITEMS } from "@/lib/plans";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------------------------------
 * Passo 1 · Sua conta
 * ---------------------------------------------------------------------------------------------- */

type FieldDef = {
  key: AccountField;
  label: string;
  placeholder: string;
  autoComplete: string;
  type: "text" | "email" | "password" | "tel";
  inputMode?: "text" | "email" | "numeric";
};

const FIELDS: FieldDef[] = [
  { key: "name", label: "Nome completo", placeholder: "Nome e sobrenome", autoComplete: "name", type: "text" },
  { key: "email", label: "E-mail", placeholder: "voce@faculdade.br", autoComplete: "email", type: "email", inputMode: "email" },
  { key: "password", label: "Senha", placeholder: "Mínimo de 8 caracteres", autoComplete: "new-password", type: "password" },
  { key: "confirmPassword", label: "Confirmar senha", placeholder: "Repita a senha", autoComplete: "new-password", type: "password" },
  { key: "phone", label: "Celular com DDD", placeholder: "(11) 91234-5678", autoComplete: "tel-national", type: "tel", inputMode: "numeric" },
];

export function AccountStep({ values, valid, showErrors, serverErrors, emailTaken, showPassword, disabled, onChange, onToggleShowPassword }: {
  values: AccountFields;
  valid: Record<AccountField, boolean>;
  /** Os erros só aparecem depois do primeiro "Continuar" com campo inválido. */
  showErrors: boolean;
  serverErrors: Partial<Record<AccountField, string>>;
  emailTaken: boolean;
  showPassword: boolean;
  disabled: boolean;
  onChange: (field: AccountField, value: string) => void;
  onToggleShowPassword: () => void;
}) {
  const baseId = useId();

  return (
    <div className="flex flex-col gap-[18px]">
      {FIELDS.map((field) => {
        const id = `${baseId}-${field.key}`;
        const hintId = `${id}-hint`;
        const isSecret = field.key === "password" || field.key === "confirmPassword";
        const error = serverErrors[field.key] ?? (showErrors && !valid[field.key] ? ACCOUNT_ERRORS[field.key] : null);
        const confirmOk = field.key === "confirmPassword" && valid.confirmPassword;
        const value = field.key === "phone" ? formatPhone(values.phone) : values[field.key];

        return (
          <div key={field.key} className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-bold">{field.label}</label>
            <div
              className={cn(
                "flex h-[52px] items-center gap-2.5 rounded-[14px] border-[1.5px] bg-white pl-4 pr-1.5 transition-colors duration-150 focus-within:border-teal",
                error ? "border-danger focus-within:border-danger" : "border-line-strong",
              )}
            >
              {field.key === "phone" && (
                <span className="border-r border-line-strong pr-2.5 font-mono text-[15px] text-tone-2">+55</span>
              )}
              <input
                id={id}
                name={field.key}
                type={isSecret ? (showPassword ? "text" : "password") : field.type}
                inputMode={field.inputMode}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={value}
                disabled={disabled}
                maxLength={field.key === "name" ? 120 : field.key === "email" ? 254 : field.key === "phone" ? 15 : 128}
                aria-invalid={!!error}
                aria-describedby={error || confirmOk ? hintId : undefined}
                onChange={(event) => onChange(field.key, field.key === "phone" ? phoneDigits(event.target.value) : event.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-tone-4 disabled:opacity-60"
              />
              {isSecret && (
                <button
                  type="button"
                  onClick={onToggleShowPassword}
                  className="h-10 rounded-lg px-3 text-sm font-bold text-teal-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              )}
            </div>

            {field.key === "password" && (
              <ul aria-label="Regras da senha" className="flex flex-wrap gap-x-[18px] gap-y-2">
                {PASSWORD_RULES.map((rule) => {
                  const ok = rule.test(values.password);
                  return (
                    <li key={rule.label} className={cn("flex items-center gap-2 text-[13px] font-semibold", ok ? "text-ink" : "text-tone-4")}>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-4 items-center justify-center rounded-full border-[1.5px] text-[9px] font-extrabold text-white",
                          ok ? "border-teal bg-teal" : "border-line-dashed bg-white",
                        )}
                      >
                        {ok && "✓"}
                      </span>
                      {rule.label}
                      <span className="sr-only">{ok ? " (ok)" : " (pendente)"}</span>
                    </li>
                  );
                })}
              </ul>
            )}

            {error && (
              <p id={hintId} role="alert" className="text-[13px] font-semibold text-danger">
                {error}
                {field.key === "email" && emailTaken && (
                  <> <Link href="/entrar" className="font-bold text-teal-text underline underline-offset-2">Entrar?</Link></>
                )}
              </p>
            )}
            {!error && confirmOk && (
              <p id={hintId} className="text-[13px] font-semibold text-teal-text">As senhas coincidem.</p>
            )}
          </div>
        );
      })}

      <p className="text-[13px] leading-normal text-tone-3">
        Ao criar a conta, você aceita os{" "}
        <a href="/termos" target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-2">Termos de uso</a>{" "}e a{" "}
        <a href="/privacidade" target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-2">Política de privacidade</a>.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Passo 2 · Banca e padrão
 * ---------------------------------------------------------------------------------------------- */

export function ChoicesStep({ bancas, loading, loadError, onRetryBancas, bancaId, format, deleteAudio, bancaError, disabled, onBanca, onFormat, onDeleteAudio }: {
  bancas: Banca[] | undefined;
  loading: boolean;
  loadError: boolean;
  onRetryBancas: () => void;
  bancaId: string | null;
  format: AnamnesisFormat;
  deleteAudio: boolean;
  bancaError: string | null;
  disabled: boolean;
  onBanca: (id: string) => void;
  onFormat: (format: AnamnesisFormat) => void;
  onDeleteAudio: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h2 className="text-[15px] font-bold">Banca dos sonhos</h2>
        {loading && (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-[42px] w-[88px] rounded-full" />)}
          </div>
        )}
        {loadError && <ErrorState message="Não foi possível carregar as bancas." onRetry={onRetryBancas} />}
        {bancas && (
          <div role="radiogroup" aria-label="Banca dos sonhos" className="flex flex-wrap gap-2">
            {bancas.map((banca) => (
              <Chip
                key={banca.id}
                mono
                role="radio"
                aria-checked={banca.id === bancaId}
                aria-pressed={undefined}
                title={banca.name}
                active={banca.id === bancaId}
                disabled={disabled}
                onClick={() => onBanca(banca.id)}
                className="h-[42px]"
              >
                {banca.shortName}
              </Chip>
            ))}
          </div>
        )}
        {bancaError && <p role="alert" className="text-[13px] font-semibold text-danger">{bancaError}</p>}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-[15px] font-bold">Padrão de anamnese</h2>
        <div className="max-w-[320px] [&>div>button]:flex-1">
          <Segmented
            label="Padrão de anamnese"
            value={format}
            disabled={disabled}
            onChange={onFormat}
            options={[{ value: "porto", label: "Porto" }, { value: "soap", label: "SOAP" }]}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-[18px] border border-line bg-white px-[18px] py-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-[15px] font-bold">Apagar áudio após análise</p>
          <p className="text-[13px] text-tone-4">Fica só a anamnese anonimizada. O navegador pede o microfone na primeira gravação.</p>
        </div>
        <Toggle label="Apagar áudio após análise" checked={deleteAudio} disabled={disabled} onChange={onDeleteAudio} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Passo 3 · Plano
 * ---------------------------------------------------------------------------------------------- */

export type BillingCycle = "monthly" | "annual";


/**
 * O Internato aparece, mas ainda não pode ser escolhido: não há gateway nem endpoints de assinatura
 * (pendência da especificação). Quando houver, ele volta a vir pré-selecionado e o passo 4 (Pagamento) entra.
 */
export function PlanStep({ cycle, onCycle }: { cycle: BillingCycle; onCycle: (cycle: BillingCycle) => void }) {
  const annual = cycle === "annual";

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="[&>div>button]:flex-1">
        <Segmented
          label="Ciclo de cobrança"
          value={cycle}
          onChange={onCycle}
          options={[{ value: "monthly", label: "Mensal" }, { value: "annual", label: "Anual · −25%" }]}
        />
      </div>

      <div role="radiogroup" aria-label="Plano" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3.5">
        <div
          role="radio"
          aria-checked="true"
          tabIndex={0}
          className="flex flex-col gap-4 rounded-[22px] border border-ink bg-white p-[22px] text-ink shadow-[0_0_0_2px_#10171C]"
        >
          <PlanHeader name="Livre" desc="Para conhecer a ClinWise." />
          <PlanPrice price="R$ 0" per="para sempre" note="Sem cartão" />
          <PlanItems items={FREE_PLAN_ITEMS} dark={false} />
        </div>

        <div
          role="radio"
          aria-checked="false"
          aria-disabled="true"
          className="flex flex-col gap-4 rounded-[22px] border border-ink bg-ink p-[22px] text-paper"
        >
          <PlanHeader name="Internato" desc="Para quem vai prestar residência." badge="Em breve" dark />
          <PlanPrice
            price={annual ? "R$ 29" : "R$ 39"}
            per="/mês"
            note={annual ? "R$ 348 cobrados uma vez por ano" : "Cobrança mensal, sem fidelidade"}
            dark
          />
          <PlanItems items={INTERNSHIP_PLAN_ITEMS} dark />
        </div>
      </div>

      <p className="text-[13px] leading-normal text-tone-3">
        A assinatura do Internato ainda não está disponível. Comece no Livre: você poderá assinar quando o pagamento for liberado, sem perder o histórico.
      </p>
    </div>
  );
}

function PlanHeader({ name, desc, badge, dark }: { name: string; desc: string; badge?: string; dark?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-2.5">
      <div className="flex flex-col gap-1">
        <p className="text-[17px] font-extrabold">{name}</p>
        <p className={cn("text-[13px]", dark ? "text-tone-5" : "text-tone-2")}>{desc}</p>
      </div>
      {badge && (
        <span className="whitespace-nowrap rounded-full bg-night-3 px-[9px] py-[5px] font-mono text-[10px] uppercase tracking-[0.12em] text-line-strong">{badge}</span>
      )}
    </div>
  );
}

function PlanPrice({ price, per, note, dark }: { price: string; per: string; note: string; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-baseline gap-1.5">
        <span className="text-[38px] font-extrabold leading-none tracking-[-0.04em]">{price}</span>
        <span className={cn("text-sm", dark ? "text-tone-5" : "text-tone-2")}>{per}</span>
      </p>
      <p className={cn("font-mono text-[11px]", dark ? "text-tone-5" : "text-tone-2")}>{note}</p>
    </div>
  );
}

function PlanItems({ items, dark }: { items: string[]; dark: boolean }) {
  return (
    <ul className={cn("flex flex-col gap-[9px] border-t pt-4", dark ? "border-[#26323A]" : "border-line")}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-sm leading-[1.4]">
          <span aria-hidden="true" className={cn("font-extrabold", dark ? "text-teal-bright" : "text-teal-text")}>✓</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Criando a conta
 * ---------------------------------------------------------------------------------------------- */

export type StageState = "pending" | "running" | "done" | "failed";

export function CreatingStep({ stages, errorMessage, running, onRetry }: {
  stages: { label: string; sub: string; state: StageState }[];
  errorMessage: string | null;
  running: boolean;
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-dvh animate-cw-in items-center justify-center px-4 py-8 sm:p-8">
      <div className="flex w-full max-w-[460px] flex-col gap-7">
        <div className="flex flex-col items-center gap-5 text-center">
          {errorMessage ? null : <Spinner />}
          <div className="flex flex-col gap-1.5" aria-live="polite">
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em]">{errorMessage ? "Não deu para concluir" : "Criando a sua conta"}</h1>
            <p className="text-[15px] text-tone-2">{errorMessage ?? "Só um instante."}</p>
          </div>
        </div>

        <ol className="rounded-[20px] border border-line bg-white px-5 py-1.5">
          {stages.map((stage, index) => (
            <li key={stage.label} className={cn("flex items-center gap-3.5 py-3.5", index < stages.length - 1 && "border-b border-line-soft")}>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-[22px] flex-none items-center justify-center rounded-full border-2 text-xs font-extrabold text-white transition-colors duration-200",
                  stage.state === "done" && "border-teal bg-teal",
                  stage.state === "running" && "border-ink bg-white",
                  stage.state === "pending" && "border-line-strong bg-white",
                  stage.state === "failed" && "border-danger bg-danger",
                )}
              >
                {stage.state === "done" ? "✓" : stage.state === "failed" ? "!" : ""}
              </span>
              <div className="flex flex-1 flex-col gap-0.5">
                <p className={cn("text-[15px] font-bold", stage.state === "pending" ? "text-tone-4" : "text-ink")}>{stage.label}</p>
                <p className="text-[13px] text-tone-4">{stage.sub}</p>
              </div>
            </li>
          ))}
        </ol>

        {errorMessage && (
          <button
            type="button"
            onClick={onRetry}
            disabled={running}
            className="h-14 rounded-full bg-ink text-base font-bold text-paper transition-transform active:scale-[0.98] disabled:bg-tone-4"
          >
            {running ? "Tentando…" : "Tentar de novo"}
          </button>
        )}
      </div>
    </main>
  );
}
