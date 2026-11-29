import { Consent, ConsentType, GrantConsentPayload, ListResponse } from '@/lib/api/types';
import { ApiResult } from '@/lib/api/types/ApiResult';

import { Service } from '@/lib/api/client';

/** Versão vigente dos termos aceitos no app (privacy-service guarda o texto integral por versão). */
export const CURRENT_CONSENT_VERSION = '2026-10';

/** Aceites da LGPD (privacy-service). */
export class ConsentsService extends Service {
  /** POST /me/consents — um aceite por chamada. */
  static grant(payload: GrantConsentPayload): Promise<Consent> {
    return this.request(() => this.client.post<ApiResult<Consent>>('/me/consents', payload));
  }

  /**
   * Atalho para os aceites do cadastro: termos e política (tela 07, "Criar conta")
   * e tratamento de áudio (tela 09, "Permitir microfone").
   */
  static async grantMany(types: ConsentType[], version = CURRENT_CONSENT_VERSION): Promise<Consent[]> {
    const acceptedAt = new Date().toISOString();
    const consents: Consent[] = [];

    // Em sequência, para um erro não deixar aceites pela metade sem sabermos quais entraram.
    for (const type of types) {
      consents.push(await this.grant({ type, version, acceptedAt }));
    }

    return consents;
  }

  /** GET /me/consents — saber se já existe o aceite de áudio antes de gravar. */
  static async list(): Promise<Consent[]> {
    const { items } = await this.request(() => this.client.get<ApiResult<ListResponse<Consent>>>('/me/consents'));
    return items;
  }
}
