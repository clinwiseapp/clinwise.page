/** Dados do usuário lidos dos claims do access token. */
export type AuthUser = {
  id: string;
  email: string;
  name: string;
  firstName: string;
  initials: string;
  onboardingCompleted: boolean;
  /** Expiração do access token, em milissegundos (epoch). */
  expiresAt: number;
};
