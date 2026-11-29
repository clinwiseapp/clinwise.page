import { NextRequest, NextResponse } from "next/server";

import { postToBackend } from "@/lib/server/backend";
import {
  REFRESH_COOKIE,
  REFRESH_COOKIE_PATH,
  REFRESH_MAX_AGE_SECONDS,
  SIGNED_COOKIE,
} from "@/lib/session/cookies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * BFF de autenticação: POST /api/auth/{login|signup|refresh|logout}.
 *
 * O backend devolve `{ accessToken, refreshToken, expiresIn }`. Aqui o refresh token vai para
 * um cookie HttpOnly e o navegador recebe só `{ accessToken, expiresIn }`.
 * Assim, um XSS não consegue roubar a sessão de 30 dias.
 */

type Tokens = { accessToken: string; refreshToken: string; expiresIn: number };
type Envelope<T> = { value: T; isSuccess: boolean };

const ACTIONS = new Set(["login", "signup", "refresh", "logout"]);
const secure = process.env.NODE_ENV === "production";

function problem(status: number, title: string) {
  return NextResponse.json({ title, status }, { status });
}

/**
 * Defesa extra contra CSRF, além do SameSite=Strict: o POST precisa vir do próprio site.
 * Navegadores modernos sempre mandam Origin em POST.
 */
function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  return origin === request.nextUrl.origin;
}

function setSessionCookies(response: NextResponse, refreshToken: string) {
  response.cookies.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: REFRESH_COOKIE_PATH,
    maxAge: REFRESH_MAX_AGE_SECONDS,
  });
  response.cookies.set(SIGNED_COOKIE, "1", {
    httpOnly: false,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: REFRESH_MAX_AGE_SECONDS,
  });
}

function clearSessionCookies(response: NextResponse) {
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, secure, sameSite: "strict", path: REFRESH_COOKIE_PATH, maxAge: 0 });
  response.cookies.set(SIGNED_COOKIE, "", { secure, sameSite: "strict", path: "/", maxAge: 0 });
}

function isTokens(body: unknown): body is Envelope<Tokens> {
  const value = (body as Envelope<Tokens> | null)?.value;
  return !!value && typeof value.accessToken === "string" && typeof value.refreshToken === "string";
}

/** Sucesso: troca o corpo pelo access token e grava o cookie. Erro: repassa o ProblemDetails. */
function sessionResponse(status: number, body: unknown, clearOnFailure: boolean) {
  if (status >= 200 && status < 300 && isTokens(body)) {
    const { accessToken, refreshToken, expiresIn } = body.value;
    const response = NextResponse.json(
      { value: { accessToken, expiresIn }, isSuccess: true },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
    setSessionCookies(response, refreshToken);
    return response;
  }

  const response = NextResponse.json(body ?? { title: "Unexpected", status }, { status: status >= 400 ? status : 502 });

  // Refresh recusado (expirado, revogado, reusado): a sessão local acabou.
  if (clearOnFailure && (status === 400 || status === 401)) {
    clearSessionCookies(response);
  }

  return response;
}

export async function POST(request: NextRequest, { params }: { params: { action: string } }) {
  const { action } = params;

  if (!ACTIONS.has(action)) {
    return problem(404, "NotFound");
  }

  if (!isSameOrigin(request)) {
    return problem(403, "Forbidden");
  }

  if (action === "login" || action === "signup") {
    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      return problem(400, "InvalidBody");
    }

    const { status, body } = await postToBackend(`/auth/${action}`, payload, request);
    return sessionResponse(status, body, false);
  }

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (action === "refresh") {
    if (!refreshToken) {
      const response = problem(401, "Unauthorized");
      clearSessionCookies(response);
      return response;
    }

    const { status, body } = await postToBackend("/auth/refresh", { refreshToken }, request);
    return sessionResponse(status, body, true);
  }

  // logout: revoga no backend quando houver cookie e limpa tudo de qualquer jeito.
  if (refreshToken) {
    await postToBackend("/auth/logout", { refreshToken }, request);
  }

  const response = NextResponse.json({ value: true, isSuccess: true });
  clearSessionCookies(response);
  return response;
}
