import { SpecialtyRef } from './catalog';
import { IsoDateTime, PageParams } from './common';
import {
  AnamnesisFormat,
  AudioMime,
  ClinicalSetting,
  ConsultationSource,
  ConsultationStatus,
  ProcessingStepKey,
  ScoreComparison,
  StepState,
} from './enums';

/** Item da lista "Consultas recentes" (tela 12) e da aba "Último". */
export type ConsultationSummary = {
  id: string;
  /** Gerado pela IA a partir da queixa principal; nulo até a análise terminar. */
  title: string | null;
  specialty: SpecialtyRef;
  recordedAt: IsoDateTime;
  status: ConsultationStatus;
  /** Nulo até o Med-Score ser calculado. */
  medScore: number | null;
};

export type ListConsultationsParams = PageParams & {
  status?: ConsultationStatus;
};

/** GET /consultations/{id} — cabeçalho das telas 17 a 20. */
export type Consultation = ConsultationSummary & {
  setting: ClinicalSetting;
  source: ConsultationSource;
  durationSec: number | null;
  /** "2 vozes". */
  speakerCount: number | null;
  availableFormats: AnamnesisFormat[];
  audioRetained: boolean;
};

/** POST /consultations — entrada. Sem transcrição em tempo real: o app sempre envia `source = "upload"`. */
export type CreateConsultationPayload = {
  source: Extract<ConsultationSource, 'upload'>;
  specialtyId: string;
  setting: ClinicalSetting;
  /** Default: preferência do usuário. */
  anamnesisFormat?: AnamnesisFormat;
  /** Obrigatório quando `source = "upload"`. A gravação feita no app também é enviada como upload. */
  file?: {
    name: string;
    mimeType: AudioMime;
    sizeBytes: number;
    durationSec: number;
  };
};

/** Destino do PUT direto no storage (URL pré-assinada). */
export type UploadTarget = {
  url: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresAt: IsoDateTime;
};

/** POST /consultations — saída. */
export type CreatedConsultation = {
  consultation: { id: string; status: ConsultationStatus };
  upload: UploadTarget | null;
};

/** POST /consultations/{id}/finalize — saída (202 no contrato; 200 com Result aqui). */
export type ProcessingJob = {
  consultationId: string;
  status: ConsultationStatus;
  /** "Leva cerca de 40 segundos". */
  etaSec: number;
  eventsUrl: string;
};

export type ProcessingStep = {
  key: ProcessingStepKey;
  label: string;
  state: StepState;
};

/** GET /consultations/{id}/status (e evento `progress` do SSE) — tela 16. */
export type ProcessingProgress = {
  consultationId: string;
  status: ConsultationStatus;
  etaSec: number | null;
  steps: ProcessingStep[];
  /** Preenchido quando `status = "failed"`. */
  failure: {
    code: string;
    step: ProcessingStepKey;
    retryable: boolean;
  } | null;
};

/* ---------- Resultado da consulta ---------- */

export type AnamnesisSection = {
  /** porto: identification | chief_complaint | hpi | ros | past_history | lifestyle | …; soap: subjective | objective | assessment | plan. */
  key: string;
  label: string;
  text: string;
};

/** GET /consultations/{id}/anamnesis?format= — tela 17. */
export type Anamnesis = {
  format: AnamnesisFormat;
  sections: AnamnesisSection[];
  /** Usado pelo botão "Copiar". */
  plainText: string;
  generatedAt: IsoDateTime;
};

/** GET /consultations/{id}/hypotheses — tela 18. */
export type Hypotheses = {
  primary: {
    shortName: string;
    name: string;
    icd10: string;
    /** 0 a 1. */
    probability: number;
    evidence: string[];
  };
  differentials: {
    name: string;
    probability: number;
    /** Selo "Excluir". */
    mustExclude: boolean;
    /** Texto do "+" expandido. */
    rationale: string;
  }[];
  disclaimer: string;
};

export type MedScoreItem = {
  id: string;
  label: string;
  points: number;
  maxPoints: number;
  met: boolean;
  /** Balão do item omitido. */
  suggestedQuestion: string | null;
  /** Segmento da transcrição que comprova o item, quando `met = true`. */
  transcriptRef: string | null;
};

/** GET /consultations/{id}/medscore — tela 19. */
export type MedScore = {
  score: number;
  max: number;
  checklist: { id: string; name: string };
  userAverage: number | null;
  comparison: ScoreComparison | null;
  omittedCount: number;
  items: MedScoreItem[];
};

export type PhysicalExamItem = {
  id: string;
  label: string;
  detail: string;
  checked: boolean;
};

/** GET /consultations/{id}/physical-exam — tela 20. */
export type PhysicalExamPlan = {
  checkedCount: number;
  totalCount: number;
  groups: {
    title: string;
    items: PhysicalExamItem[];
  }[];
};

/** PATCH /consultations/{id}/physical-exam/items/{itemId} — saída. */
export type PhysicalExamItemUpdate = {
  id: string;
  checked: boolean;
  checkedCount: number;
  totalCount: number;
};
