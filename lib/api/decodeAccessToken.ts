import { AuthUser } from './types/AuthUser';

type AccessTokenClaims = {
  sub: string;
  email: string;
  name?: string;
  given_name?: string;
  initials?: string;
  onboarding_completed?: boolean;
  exp: number;
};

/** Decodifica um segmento base64url como texto UTF-8 (nomes com acento). */
function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);

  const percentEncoded = Array.from(binary, char => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`).join('');

  return decodeURIComponent(percentEncoded);
}

function readClaims(token: string): AccessTokenClaims {
  const [, payload] = token.split('.');

  if (!payload) {
    throw new Error('Access token inválido.');
  }

  return JSON.parse(decodeBase64Url(payload)) as AccessTokenClaims;
}

/**
 * Lê os dados do usuário do access token. A assinatura NÃO é validada aqui:
 * isso é papel do backend. O app só lê os dados e a validade.
 */
export function decodeAccessToken(token: string): AuthUser {
  const claims = readClaims(token);
  const name = claims.name ?? claims.email;

  return {
    id: claims.sub,
    email: claims.email,
    name,
    firstName: claims.given_name ?? name.split(' ')[0],
    initials: claims.initials ?? name.charAt(0).toUpperCase(),
    onboardingCompleted: claims.onboarding_completed === true,
    expiresAt: claims.exp * 1000,
  };
}

/** true se o token já expirou ou expira nos próximos `marginSeconds` segundos. */
export function isAccessTokenExpiring(token: string, marginSeconds = 0): boolean {
  try {
    const { exp } = readClaims(token);
    return exp * 1000 - marginSeconds * 1000 <= Date.now();
  } catch {
    return true;
  }
}
