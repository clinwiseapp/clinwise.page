import {
  Dashboard,
  Preferences,
  Subscription,
  UpdateMePayload,
  UpdatePreferencesPayload,
  User,
  UserStats,
} from '@/lib/api/types';
import { ApiResult } from '@/lib/api/types/ApiResult';

import { Service } from '@/lib/api/client';

/**
 * Dados do estudante: perfil (profile-service) e telas compostas pelo BFF (/me, /me/dashboard).
 */
export class MeService extends Service {
  /** GET /me — telas 11, 12 e 22. Fonte da verdade para `onboardingCompleted` (o claim do JWT pode estar defasado). */
  static getMe(): Promise<User> {
    return this.request(() => this.client.get<ApiResult<User>>('/me'));
  }

  /** PATCH /me — atualização parcial (banca e padrão na tela 08; Perfil na tela 22). Devolve o User completo. */
  static updateMe(payload: UpdateMePayload): Promise<User> {
    return this.request(() => this.client.patch<ApiResult<User>>('/me', payload));
  }

  /**
   * POST /me/onboarding/complete — fecha o onboarding (tela 10, "Salvando suas escolhas").
   * Rota nova: o contrato v0.1 não dizia quem marca `onboardingCompleted`.
   */
  static completeOnboarding(): Promise<User> {
    return this.request(() => this.client.post<ApiResult<User>>('/me/onboarding/complete'));
  }

  /** PATCH /me/preferences — "Apagar áudio após análise" (telas 09 e 22) e lembretes de estudo. */
  static updatePreferences(payload: UpdatePreferencesPayload): Promise<Preferences> {
    return this.request(() => this.client.patch<ApiResult<Preferences>>('/me/preferences', payload));
  }

  /** GET /me/dashboard — topo da Início em uma chamada (telas 11 e 12). */
  static getDashboard(): Promise<Dashboard> {
    return this.request(() => this.client.get<ApiResult<Dashboard>>('/me/dashboard'));
  }

  /** GET /me/subscription — tela Assinatura: plano, status, uso do mês e fim do período. */
  static getSubscription(): Promise<Subscription> {
    return this.request(() => this.client.get<ApiResult<Subscription>>('/me/subscription'));
  }

  /** GET /me/stats — números do Perfil (tela 22). */
  static getStats(): Promise<UserStats> {
    return this.request(() => this.client.get<ApiResult<UserStats>>('/me/stats'));
  }
}
