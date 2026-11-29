import { StudyFocus, StudyFocusParams } from '@/lib/api/types';
import { ApiResult } from '@/lib/api/types/ApiResult';

import { Service } from '@/lib/api/client';

/** Inteligência de banca (study-service) — aba "Estudo", tela 21. */
export class StudyService extends Service {
  /** GET /study/focus — trocar o chip de banca só refaz esta chamada; a banca do perfil não muda. */
  static getFocus(params: StudyFocusParams = {}): Promise<StudyFocus> {
    return this.request(() => this.client.get<ApiResult<StudyFocus>>('/study/focus', { params }));
  }
}
