import type { Metadata } from "next";

import { AppProviders } from "@/components/app/providers";

/** Login, cadastro e área logada. Fora do índice de busca: só a landing é pública. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * O app segue o handoff de design (docs/design_handoff_clinwise_app): Manrope, fundo paper e
 * só tema claro. As cores são fixas, então o tema escuro da landing não chega aqui.
 */
export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-root min-h-dvh bg-paper font-app text-ink [color-scheme:light]">
      <AppProviders>{children}</AppProviders>
    </div>
  );
}
