/**
 * Funcionalidades das fases 2 e 3, como no app mobile (`EXPO_PUBLIC_FEATURES`).
 * NEXT_PUBLIC_FEATURES é lida no build e é pública; padrão: tudo ligado.
 * - `nota` (fase 2): hipóteses, Med-Score e exame físico.
 * - `banca` (fase 3): aba Estudo e card de foco na Início.
 */
const enabled = new Set(
  (process.env.NEXT_PUBLIC_FEATURES ?? "nota,banca")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean),
);

export const features = {
  nota: enabled.has("nota"),
  banca: enabled.has("banca"),
};
