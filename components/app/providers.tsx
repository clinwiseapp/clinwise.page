"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import { AuthProvider } from "./auth-provider";

/** Providers do produto (login, cadastro e área logada). A landing não carrega nada disso. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // 30 s de staleTime: sem isso, cada troca de tela e cada volta de foco à aba refaz todas as
          // consultas (/me, /dashboard, /stats…). Depois de gravar algo, os hooks invalidam o que mudou.
          queries: { retry: false, staleTime: 30_000 },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
