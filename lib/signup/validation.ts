/**
 * Regras do passo "Sua conta" do cadastro. Fonte: docs/design_handoff_clinwise_app/reference/
 * "ClinWise Fluxo de Abertura de Conta.dc.html", seção 2. São as mesmas do app mobile e devem ser
 * repetidas no backend (hoje ele confere tamanho, formato do e-mail e do celular, mas não as regras da senha).
 */

export type AccountFields = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  /** Só os dígitos do celular nacional (DDD + número). */
  phone: string;
};

export type AccountField = keyof AccountFields;

export const ACCOUNT_ERRORS: Record<AccountField, string> = {
  name: "Digite nome e sobrenome.",
  email: "E-mail inválido.",
  password: "A senha não cumpre as regras.",
  confirmPassword: "As senhas não são iguais.",
  phone: "Digite DDD e número.",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** DDD sem zero + 9 + oito dígitos (mesma regra do mobile; o backend aceita qualquer E.164). */
const PHONE_PATTERN = /^[1-9]{2}9\d{8}$/;

/** Checklist ao vivo do campo Senha. */
export const PASSWORD_RULES = [
  { label: "8 caracteres ou mais", test: (value: string) => value.length >= 8 },
  { label: "Uma letra", test: (value: string) => /[A-Za-z]/.test(value) },
  { label: "Um número", test: (value: string) => /\d/.test(value) },
];

/** "  maria   silva " → "maria silva". */
export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** Minúsculas e sem espaços. */
export function normalizeEmail(value: string): string {
  return value.replace(/\s/g, "").toLowerCase();
}

export function validateAccount(fields: AccountFields): Record<AccountField, boolean> {
  const name = normalizeName(fields.name);
  const words = name.split(" ").filter(Boolean);
  const email = normalizeEmail(fields.email);

  return {
    name: name.length <= 120 && words.length >= 2 && words.every((word) => word.replace(/[^\p{L}]/gu, "").length >= 2),
    email: email.length <= 254 && EMAIL_PATTERN.test(email),
    password: fields.password.length <= 128 && PASSWORD_RULES.every((rule) => rule.test(fields.password)),
    confirmPassword: fields.confirmPassword.length > 0 && fields.confirmPassword === fields.password,
    phone: PHONE_PATTERN.test(fields.phone),
  };
}

/** Só os dígitos, no máximo 11. */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 11);
}

/** Máscara "(11) 91234-5678" enquanto digita. */
export function formatPhone(digits: string): string {
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** "11912345678" → "+5511912345678" (E.164, como a API espera). */
export function toE164(digits: string): string {
  return `+55${digits}`;
}
