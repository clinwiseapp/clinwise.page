/** Lista simples (listas de referência: faculdades, bancas, especialidades). */
export type ListResponse<T> = {
  items: T[];
};

/** Lista paginada por cursor: `?limit=20&cursor=…`. */
export type Page<T> = {
  items: T[];
  /** Nulo quando não há próxima página. */
  nextCursor: string | null;
  total: number;
};

export type PageParams = {
  limit?: number;
  cursor?: string;
};

/** Datas trafegam como texto ISO 8601 em UTC; o app formata no fuso do aparelho. */
export type IsoDateTime = string;
