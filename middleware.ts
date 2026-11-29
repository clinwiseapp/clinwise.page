import { NextRequest, NextResponse } from "next/server";

import { SIGNED_COOKIE } from "@/lib/session/cookies";

/** Rotas da área logada (route group `app/(app)`). */
const PROTECTED_PREFIXES = ["/inicio", "/nova", "/historico", "/estudo", "/perfil", "/assinatura", "/gravar", "/enviar", "/consultas"];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * - Bloqueia `/api/v1/auth/*` no proxy: login e refresh só pelo BFF (`/api/auth/*`), para o
 *   refresh token nunca voltar no corpo de uma resposta lida pelo JavaScript.
 * - Redireciona para /entrar quem abre a área logada sem a marca de sessão. É só conforto:
 *   quem protege os dados é o backend, que exige o access token em toda chamada.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/api/v1/auth")) {
    return NextResponse.json({ title: "NotFound", status: 404 }, { status: 404 });
  }

  const signed = request.cookies.get(SIGNED_COOKIE)?.value === "1";

  if (!signed && startsWithAny(pathname, PROTECTED_PREFIXES)) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`;
    return NextResponse.redirect(url);
  }

  if (signed && pathname === "/entrar") {
    const url = request.nextUrl.clone();
    url.pathname = "/inicio";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/v1/auth/:path*",
    "/entrar",
    "/inicio/:path*",
    "/estudo/:path*",
    "/perfil/:path*",
    "/assinatura/:path*",
    "/nova/:path*",
    "/historico/:path*",
    "/gravar/:path*",
    "/enviar/:path*",
    "/consultas/:path*",
  ],
};
