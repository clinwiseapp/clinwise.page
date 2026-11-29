"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

import { Service } from "@/lib/api/client";
import { decodeAccessToken } from "@/lib/api/decodeAccessToken";
import { parseApiError } from "@/lib/api/parseApiError";
import { queryKeys } from "@/lib/api/queryKeys";
import { AuthUser } from "@/lib/api/types/AuthUser";
import { AuthService } from "@/lib/services/AuthService";
import { MeService } from "@/lib/services/MeService";
import { SIGNED_COOKIE } from "@/lib/session/cookies";
import { broadcastSignedOut, broadcastToken, subscribeSession, withRefreshLock } from "@/lib/session/refreshLock";

type AuthContextValue = {
  /** Sessão restaurada (ou não há sessão). Antes disso, não decidir rota. */
  isReady: boolean;
  signedIn: boolean;
  user: AuthUser | null;
  /** Sessão aberta, mas banca e microfone ainda não foram escolhidos (retomada do onboarding). */
  needsOnboarding: boolean;
  /** true quando a sessão foi encerrada porque o refresh token deixou de valer. */
  sessionExpired: boolean;
  signIn: (payload: AuthService.LoginPayload) => Promise<AuthUser>;
  /** Cria a conta; o usuário só é publicado em `finishOnboarding`. */
  signUp: (payload: AuthService.SignUpPayload) => Promise<void>;
  finishOnboarding: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function hasSignedCookie() {
  return typeof document !== "undefined" && document.cookie.split("; ").some((c) => c === `${SIGNED_COOKIE}=1`);
}

/**
 * Sessão web. Mesmo contrato do AuthProvider do app mobile, com duas diferenças:
 * - o access token fica só em memória, e o refresh token num cookie HttpOnly (BFF `/api/auth/*`);
 * - o refresh é serializado entre abas (`withRefreshLock`), e login/logout se propagam entre elas.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const accessTokenRef = useRef<string | null>(null);
  /** Cadastro em andamento: a sessão existe, mas o usuário só é publicado no fim. */
  const pendingSignUpRef = useRef(false);
  /** O claim `onboarding_completed` só muda no próximo refresh; aqui fica o que o app já sabe. */
  const onboardingCompletedRef = useRef(false);

  const toUser = useCallback((accessToken: string): AuthUser => {
    const decoded = decodeAccessToken(accessToken);
    return { ...decoded, onboardingCompleted: decoded.onboardingCompleted || onboardingCompletedRef.current };
  }, []);

  const applyToken = useCallback((accessToken: string) => {
    Service.setAccessToken(accessToken);
    accessTokenRef.current = accessToken;

    if (!pendingSignUpRef.current) {
      setUser(toUser(accessToken));
    }
  }, [toUser]);

  const clearLocalSession = useCallback(() => {
    Service.removeAccessToken();
    Service.removeRefreshTokenHandler();
    queryClient.clear();
    accessTokenRef.current = null;
    pendingSignUpRef.current = false;
    onboardingCompletedRef.current = false;
    setUser(null);
  }, [queryClient]);

  /**
   * Chamado pelo Service (refresh único da aba) e serializado entre abas.
   * Refresh recusado → encerra a sessão. Falha de rede → mantém e deixa a requisição falhar.
   */
  const refreshSession = useCallback(async (): Promise<string> => {
    try {
      const token = await withRefreshLock(async () => (await AuthService.refresh()).accessToken);
      applyToken(token);
      return token;
    } catch (error) {
      const apiError = parseApiError(error);

      if (!apiError.isNetworkError && (apiError.status === 400 || apiError.status === 401)) {
        clearLocalSession();
        broadcastSignedOut();
        setSessionExpired(true);
      }

      throw apiError;
    }
  }, [applyToken, clearLocalSession]);

  /** Confirma no GET /me quando o JWT diz que o onboarding não terminou (claim defasado). */
  const syncOnboardingStatus = useCallback(async (accessToken: string) => {
    if (decodeAccessToken(accessToken).onboardingCompleted) {
      onboardingCompletedRef.current = true;
      return;
    }

    try {
      const me = await MeService.getMe();
      onboardingCompletedRef.current = me.onboardingCompleted;
      queryClient.setQueryData(queryKeys.me, me);
    } catch {
      // Sem rede ou erro: segue com o claim do token.
    }
  }, [queryClient]);

  // Restaura a sessão a partir do cookie.
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      if (!hasSignedCookie()) {
        setIsReady(true);
        return;
      }

      Service.setRefreshTokenHandler(refreshSession);

      try {
        const token = await Service.refreshSession();
        await syncOnboardingStatus(token);

        if (!cancelled) {
          setUser(toUser(token));
        }
      } catch {
        // Refresh recusado: sessão já limpa. Sem rede: fica deslogado nesta aba.
      } finally {
        if (!cancelled) {
          setIsReady(true);
        }
      }
    }

    boot();

    return () => {
      cancelled = true;
    };
  }, [refreshSession, syncOnboardingStatus, toUser]);

  // Outras abas: token novo e logout.
  useEffect(() => subscribeSession({
    onToken: (token) => {
      Service.setRefreshTokenHandler(refreshSession);
      applyToken(token);
    },
    onSignedOut: () => clearLocalSession(),
  }), [applyToken, clearLocalSession, refreshSession]);

  const signIn = useCallback(async (payload: AuthService.LoginPayload) => {
    const { accessToken } = await AuthService.login(payload);

    pendingSignUpRef.current = false;
    onboardingCompletedRef.current = false;
    Service.setRefreshTokenHandler(refreshSession);
    Service.setAccessToken(accessToken);
    await syncOnboardingStatus(accessToken);
    applyToken(accessToken);
    broadcastToken(accessToken);
    setSessionExpired(false);

    return toUser(accessToken);
  }, [applyToken, refreshSession, syncOnboardingStatus, toUser]);

  const signUp = useCallback(async (payload: AuthService.SignUpPayload) => {
    const { accessToken } = await AuthService.signUp(payload);

    pendingSignUpRef.current = true;
    onboardingCompletedRef.current = false;
    Service.setRefreshTokenHandler(refreshSession);
    applyToken(accessToken);
    setSessionExpired(false);
  }, [applyToken, refreshSession]);

  const finishOnboarding = useCallback(() => {
    pendingSignUpRef.current = false;
    onboardingCompletedRef.current = true;

    if (accessTokenRef.current) {
      setUser(toUser(accessTokenRef.current));
      broadcastToken(accessTokenRef.current);
    }
  }, [toUser]);

  /** Revoga no backend (via BFF) e limpa tudo, mesmo se a chamada falhar. */
  const signOut = useCallback(async () => {
    try {
      await AuthService.logout();
    } catch {
      // A saída local acontece do mesmo jeito.
    } finally {
      clearLocalSession();
      broadcastSignedOut();
    }
  }, [clearLocalSession]);

  return (
    <AuthContext.Provider
      value={{
        isReady,
        signedIn: !!user,
        user,
        needsOnboarding: !!user && !user.onboardingCompleted,
        sessionExpired,
        signIn,
        signUp,
        finishOnboarding,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  }

  return context;
}
