/** Listas de referência do catalog-service (cacheáveis por 24 h). */

export type School = {
  id: string;
  name: string;
  city: string;
  state: string;
};

export type Banca = {
  id: string;
  /** Rótulo do chip: "USP-SP". */
  shortName: string;
  name: string;
  /** UF; nulo nas bancas nacionais (ENARE). */
  state: string | null;
};

export type Specialty = {
  id: string;
  /** "Clínica médica", "Pediatria", "Cirurgia", "GO", "Preventiva". */
  name: string;
};

/** Referência curta usada dentro de outros objetos. */
export type SpecialtyRef = Specialty;

export type BancaRef = Pick<Banca, 'id' | 'shortName'>;

export type SchoolRef = Pick<School, 'id' | 'name'>;
