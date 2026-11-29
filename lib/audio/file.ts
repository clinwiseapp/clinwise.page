/** Limite do contrato: 60 minutos por consulta. */
export const MAX_AUDIO_SECONDS = 60 * 60;

/**
 * Duração de um arquivo de áudio local, lida pelo próprio navegador.
 * Nulo se não der para ler (formato que o navegador não toca); o servidor confere de novo.
 */
export function readAudioDuration(file: Blob, timeoutMs = 8000): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    let settled = false;

    const finish = (value: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.removeAttribute("src");
      URL.revokeObjectURL(url);
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}
