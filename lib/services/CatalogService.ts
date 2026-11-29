import { Banca, ListResponse, School, Specialty } from '@/lib/api/types';
import { ApiResult } from '@/lib/api/types/ApiResult';

import { Service } from '@/lib/api/client';

/** Listas de referência (catalog-service). Estáveis: use `staleTime` longo nos hooks. */
export class CatalogService extends Service {
  /** GET /bancas — chips das telas 08 e 21, na ordem de exibição. */
  static async getBancas(): Promise<Banca[]> {
    const { items } = await this.request(() => this.client.get<ApiResult<ListResponse<Banca>>>('/bancas'));
    return items;
  }

  /** GET /specialties — chips da tela 15 (Clínica médica, Pediatria, Cirurgia, GO, Preventiva…). */
  static async getSpecialties(): Promise<Specialty[]> {
    const { items } = await this.request(() => this.client.get<ApiResult<ListResponse<Specialty>>>('/specialties'));
    return items;
  }

  /** GET /schools?q= — autocomplete de faculdade (Perfil; não há passo no onboarding do protótipo). */
  static async searchSchools(query: string): Promise<School[]> {
    const { items } = await this.request(() => this.client.get<ApiResult<ListResponse<School>>>('/schools', {
      params: { q: query },
    }));
    return items;
  }
}
