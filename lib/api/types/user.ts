import { Banca, SchoolRef, SpecialtyRef } from './catalog';
import { IsoDateTime } from './common';
import { AnamnesisFormat, ConsentType, CoursePhase, Plan, SubscriptionStatus } from './enums';

export type Quota = {
  used: number;
  /** Nulo = ilimitado (plano Internato). */
  limit: number | null;
  resetsAt: IsoDateTime;
};

export type Preferences = {
  /** Toggle "Apagar áudio após análise" (telas 09 e 22). */
  deleteAudioAfterAnalysis: boolean;
  studyNotifications: {
    enabled: boolean;
    /** "HH:mm", no fuso do usuário. */
    time: string;
  };
};

/** GET /me — telas 11, 12 e 22. */
export type User = {
  id: string;
  name: string;
  /** "Boa tarde, Marina". */
  firstName: string;
  /** Avatar: "MS". */
  initials: string;
  email: string;
  /** E.164: "+5511987654321" (tela 07). Novo em relação ao contrato v0.1. */
  phone: string | null;
  school: SchoolRef | null;
  coursePhase: CoursePhase | null;
  /** "6º ano · internato". */
  coursePhaseLabel: string | null;
  targetBanca: Banca | null;
  anamnesisFormat: AnamnesisFormat;
  plan: Plan;
  quota: Quota;
  preferences: Preferences;
  onboardingCompleted: boolean;
};

/** PATCH /me — atualização parcial; cada passo envia só o que coletou. */
export type UpdateMePayload = Partial<{
  name: string;
  phone: string;
  schoolId: string | null;
  coursePhase: CoursePhase | null;
  targetBancaId: string;
  anamnesisFormat: AnamnesisFormat;
}>;

/** PATCH /me/preferences — parcial; devolve as preferências completas. */
export type UpdatePreferencesPayload = Partial<{
  deleteAudioAfterAnalysis: boolean;
  studyNotifications: Partial<Preferences['studyNotifications']>;
}>;

/** GET /me/dashboard — topo da Início (telas 11 e 12). */
export type Dashboard = {
  greeting: {
    period: 'morning' | 'afternoon' | 'evening';
    firstName: string;
  };
  medScore: {
    /** Nulo enquanto não houver consulta analisada ("—" na tela 11). */
    average: number | null;
    /** "+6"; nulo com menos de duas consultas. */
    deltaVsPrevious: number | null;
    /** Mini-gráfico: notas das últimas 6 consultas, da mais antiga para a mais recente. */
    trend: number[];
  };
  focus: {
    bancaId: string;
    bancaShortName: string;
    topicId: string;
    /** "Pneumonia e CURB-65". */
    title: string;
    /**
     * `banca_top`: tema mais cobrado pela banca (usuário sem histórico, rótulo "Mais cobrado").
     * `history`: tema prioritário calculado pelas consultas (rótulo "Foco").
     */
    basis: 'banca_top' | 'history';
  } | null;
  quota: Pick<Quota, 'used' | 'limit'>;
  /** Total de consultas prontas; alimenta "Primeiros passos" e "N no total". */
  consultationCount: number;
};

/** GET /me/stats — tela 22. */
export type UserStats = {
  consultationCount: number;
  medScoreAverage: number | null;
  bestSpecialty: (SpecialtyRef & { average: number }) | null;
  bySpecialty: (SpecialtyRef & { average: number; count: number })[];
};

/** POST /me/consents — entrada. */
export type GrantConsentPayload = {
  type: ConsentType;
  /** Versão do texto aceito: "2026-10". */
  version: string;
  acceptedAt: IsoDateTime;
};

export type Consent = {
  id: string;
  type: ConsentType;
  version: string;
  acceptedAt: IsoDateTime;
};

/** GET /me/subscription (fase 3). */
export type Subscription = {
  plan: Plan;
  status: SubscriptionStatus;
  quota: Quota;
  currentPeriodEnd: IsoDateTime;
};
