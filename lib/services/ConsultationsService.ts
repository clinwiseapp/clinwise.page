import { uuid } from '@/lib/api/uuid';
import {
  AnamnesisFormat,
  Anamnesis,
  Consultation,
  ConsultationSummary,
  CreateConsultationPayload,
  CreatedConsultation,
  Hypotheses,
  ListConsultationsParams,
  MedScore,
  Page,
  PhysicalExamItemUpdate,
  PhysicalExamPlan,
  ProcessingJob,
  ProcessingProgress,
  UploadTarget,
} from '@/lib/api/types';
import { ApiResult } from '@/lib/api/types/ApiResult';

import { Service } from '@/lib/api/client';

/**
 * Ciclo de vida da consulta (consultation-service) e resultado da análise
 * (documentation, reasoning e assessment).
 */
export class ConsultationsService extends Service {
  /* ---------- Lista e leitura ---------- */

  /** GET /consultations — "Consultas recentes" (tela 12: `{ limit: 4, status: 'ready' }`) e histórico. */
  static list(params: ListConsultationsParams = {}): Promise<Page<ConsultationSummary>> {
    return this.request(() => this.client.get<ApiResult<Page<ConsultationSummary>>>('/consultations', { params }));
  }

  /** GET /consultations/latest — aba "Último". Sem consulta pronta → ApiException `ConsultationNotFound` (404). */
  static getLatest(): Promise<ConsultationSummary> {
    return this.request(() => this.client.get<ApiResult<ConsultationSummary>>('/consultations/latest'));
  }

  /** GET /consultations/{id} — cabeçalho das telas 17 a 20. */
  static getById(id: string): Promise<Consultation> {
    return this.request(() => this.client.get<ApiResult<Consultation>>(`/consultations/${id}`));
  }

  /* ---------- Captura ---------- */

  /**
   * POST /consultations — cria o rascunho antes de qualquer áudio.
   * Sempre `source: 'upload'`: tanto o arquivo escolhido (tela 15) quanto a gravação feita no navegador (tela 14).
   * Devolve a URL pré-assinada em `upload`.
   * Erros tratados: `PlanLimitReached`, `ConsentRequired`, `AudioTooLong`, `UnsupportedFormat`.
   *
   * @param idempotencyKey reaproveite a mesma chave ao repetir após falha de rede, para não duplicar a consulta.
   */
  static create(payload: CreateConsultationPayload, idempotencyKey: string = uuid()): Promise<CreatedConsultation> {
    return this.request(() => this.client.post<ApiResult<CreatedConsultation>>('/consultations', payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    }));
  }

  /** PUT direto no storage. A barra de progresso da tela 15 vem de `onProgress` (0 a 1). */
  static uploadAudio(
    target: UploadTarget,
    file: Blob,
    onProgress?: (progress: number) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    return this.uploadToStorage(target, file, onProgress, signal);
  }

  /** POST /consultations/{id}/finalize — "Finalizar e analisar" / "Processar consulta". Idempotente. */
  static finalize(id: string, payload: ConsultationsService.FinalizePayload = {}): Promise<ProcessingJob> {
    return this.request(() => this.client.post<ApiResult<ProcessingJob>>(`/consultations/${id}/finalize`, payload));
  }

  /**
   * GET /consultations/{id}/status — progresso da tela 16, consultado a cada 2 s.
   * É o fallback do SSE `/events` previsto no contrato; no MVP o app usa só o polling.
   */
  static getStatus(id: string): Promise<ProcessingProgress> {
    return this.request(() => this.client.get<ApiResult<ProcessingProgress>>(`/consultations/${id}/status`));
  }

  /** DELETE /consultations/{id} — "Cancelar"/"Apagar" (telas 13 e 14) e histórico. Devolve a cota se não foi processada. */
  static delete(id: string): Promise<boolean> {
    return this.request(() => this.client.delete<ApiResult<boolean>>(`/consultations/${id}`));
  }

  /* ---------- Resultado ---------- */

  /** GET /consultations/{id}/anamnesis?format= — tela 17. Alternar Porto/SOAP só troca o parâmetro. */
  static getAnamnesis(id: string, format: AnamnesisFormat): Promise<Anamnesis> {
    return this.request(() => this.client.get<ApiResult<Anamnesis>>(`/consultations/${id}/anamnesis`, {
      params: { format },
    }));
  }

  /** GET /consultations/{id}/hypotheses — tela 18. */
  static getHypotheses(id: string): Promise<Hypotheses> {
    return this.request(() => this.client.get<ApiResult<Hypotheses>>(`/consultations/${id}/hypotheses`));
  }

  /** GET /consultations/{id}/medscore — tela 19. */
  static getMedScore(id: string): Promise<MedScore> {
    return this.request(() => this.client.get<ApiResult<MedScore>>(`/consultations/${id}/medscore`));
  }

  /** GET /consultations/{id}/physical-exam — tela 20. */
  static getPhysicalExam(id: string): Promise<PhysicalExamPlan> {
    return this.request(() => this.client.get<ApiResult<PhysicalExamPlan>>(`/consultations/${id}/physical-exam`));
  }

  /** PATCH /consultations/{id}/physical-exam/items/{itemId} — o app marca antes (otimista) e desfaz se falhar. */
  static updatePhysicalExamItem(id: string, itemId: string, checked: boolean): Promise<PhysicalExamItemUpdate> {
    return this.request(() => this.client.patch<ApiResult<PhysicalExamItemUpdate>>(
      `/consultations/${id}/physical-exam/items/${itemId}`,
      { checked },
    ));
  }
}

export namespace ConsultationsService {
  export type FinalizePayload = {
    /** Permite trocar a especialidade no último instante. */
    specialtyId?: string;
  };
}
