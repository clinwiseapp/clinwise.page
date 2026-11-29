/**
 * Enums do contrato da API (strings em snake_case, iguais às gravadas no banco).
 * Fonte: ClinWise — contrato de API v0.1 (seção 3) e modelo de dados (seção 3).
 */

export type AnamnesisFormat = 'porto' | 'soap';

export type CoursePhase = 'y1_2' | 'y3_4' | 'y5' | 'y6_internship';

/** `live` fica no contrato para consultas antigas; o app só cria `upload` (sem transcrição em tempo real). */
export type ConsultationSource = 'live' | 'upload';

export type ConsultationStatus =
  | 'draft'
  | 'recording'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'ready'
  | 'failed';

export type ClinicalSetting = 'ambulatory' | 'emergency' | 'ward' | 'other';

export type ProcessingStepKey = 'transcription' | 'diarization' | 'jargon' | 'anamnesis' | 'osce';

export type StepState = 'pending' | 'running' | 'done' | 'failed';

export type Plan = 'free' | 'internship';

/** MP3, WAV e M4A. */
/** WebM e OGG (Opus): gravação no navegador. Sempre sem parâmetros (ver lib/audio/mime.ts). */
export type AudioMime = 'audio/mpeg' | 'audio/wav' | 'audio/mp4' | 'audio/webm' | 'audio/ogg';

export type ConsentType = 'terms' | 'privacy_policy' | 'audio_processing';

export type ScoreComparison = 'above' | 'equal' | 'below';

export type DayPeriod = 'morning' | 'afternoon' | 'evening';

export type DevicePlatform = 'ios' | 'android' | 'web';

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';
