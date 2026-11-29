import { AxiosResponse } from "axios";

import { authClient } from "@/lib/api/client";
import { parseApiError } from "@/lib/api/parseApiError";
import { unwrap } from "@/lib/api/unwrap";
import { ApiResult } from "@/lib/api/types/ApiResult";

/**
 * Autenticação pelo BFF do Next (`app/api/auth/[action]/route.ts`).
 * O refresh token nunca chega ao JavaScript: fica num cookie HttpOnly que só o BFF lê.
 */
export class AuthService {
  static signUp(payload: AuthService.SignUpPayload): Promise<AuthService.SessionResponse> {
    return call(() => authClient.post<ApiResult<AuthService.SessionResponse>>("/signup", payload));
  }

  static login(payload: AuthService.LoginPayload): Promise<AuthService.SessionResponse> {
    return call(() => authClient.post<ApiResult<AuthService.SessionResponse>>("/login", payload));
  }

  /** Usa o cookie; sem corpo. */
  static refresh(): Promise<AuthService.SessionResponse> {
    return call(() => authClient.post<ApiResult<AuthService.SessionResponse>>("/refresh"));
  }

  static logout(): Promise<boolean> {
    return call(() => authClient.post<ApiResult<boolean>>("/logout"));
  }
}

async function call<T>(fn: () => Promise<AxiosResponse<ApiResult<T>>>): Promise<T> {
  try {
    return unwrap(await fn());
  } catch (error) {
    throw parseApiError(error);
  }
}

export namespace AuthService {
  export type SignUpPayload = {
    name: string;
    email: string;
    /** Mínimo 8 caracteres, com pelo menos uma letra e um número (tela 05). */
    password: string;
    /** Celular em E.164 ("+5511987654321"), tela 07. */
    phone?: string;
  };

  export type LoginPayload = {
    email: string;
    password: string;
  };

  /** O que o BFF devolve ao navegador: o refresh token fica no cookie. */
  export type SessionResponse = {
    accessToken: string;
    /** Validade do access token, em segundos. */
    expiresIn: number;
  };
}
