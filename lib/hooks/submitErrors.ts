import { parseApiError } from "@/lib/api/parseApiError";
import { ErrorCode } from "@/lib/api/types/ErrorCode";

export type SubmitErrorView = { title: string; message: string; retryable: boolean };

/** Mensagens de erro do envio (mesmas regras de useConsultationSubmission do app mobile). */
export function describeSubmitError(error: unknown): SubmitErrorView {
  const apiError = parseApiError(error);

  if (apiError.hasCode(ErrorCode.PLAN_LIMIT_REACHED)) {
    return { title: "Limite do plano Livre", message: apiError.firstMessage(), retryable: false };
  }

  if (apiError.hasCode(ErrorCode.CONSENT_REQUIRED)) {
    return { title: "Autorização necessária", message: apiError.firstMessage(), retryable: false };
  }

  if (apiError.hasCode(ErrorCode.AUDIO_TOO_LONG) || apiError.hasCode(ErrorCode.UNSUPPORTED_FORMAT)) {
    return { title: "Áudio não aceito", message: apiError.firstMessage(), retryable: false };
  }

  return {
    title: "Não foi possível enviar",
    message: apiError.firstMessage("Verifique a sua conexão e tente novamente."),
    retryable: true,
  };
}
