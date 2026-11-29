/**
 * Cookies da sessão web. Usados pelo BFF (route handlers) e pelo middleware.
 *
 * - `REFRESH_COOKIE`: refresh token. HttpOnly, Secure, SameSite=Strict e Path=/api/auth,
 *   então o JavaScript não lê e o navegador só envia para o BFF.
 * - `SIGNED_COOKIE`: só a marca "tem sessão" ("1"), sem nenhum dado. Serve para o middleware
 *   redirecionar antes de renderizar e para o app saber se vale tentar o refresh no carregamento.
 */
export const REFRESH_COOKIE = "cw_rt";
export const SIGNED_COOKIE = "cw_signed";
export const REFRESH_COOKIE_PATH = "/api/auth";
/** Igual à validade do refresh token no backend (30 dias). */
export const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
