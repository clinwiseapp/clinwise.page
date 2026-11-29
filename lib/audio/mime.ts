import { AudioMime } from "@/lib/api/types";

/**
 * Formatos que o backend aceita (AudioMimeTypes no clinwise.core). O backend compara o texto
 * exato, então parâmetros como ";codecs=opus" precisam sair antes do POST /consultations, e o
 * Content-Type do PUT no storage é o que o backend devolver nos headers do upload.
 */
const SUPPORTED: readonly AudioMime[] = ["audio/mpeg", "audio/wav", "audio/mp4", "audio/webm", "audio/ogg"];

/** Variações que navegadores e sistemas usam para os mesmos formatos. */
const ALIASES: Record<string, AudioMime> = {
  "audio/mp3": "audio/mpeg",
  "audio/x-wav": "audio/wav",
  "audio/wave": "audio/wav",
  "audio/x-m4a": "audio/mp4",
  "audio/m4a": "audio/mp4",
  "video/webm": "audio/webm",
  "video/mp4": "audio/mp4",
};

const BY_EXTENSION: Record<string, AudioMime> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  webm: "audio/webm",
  ogg: "audio/ogg",
  opus: "audio/ogg",
};

/** "audio/webm;codecs=opus" → "audio/webm". Nulo para formato não aceito. */
export function normalizeAudioMime(mimeType: string | null | undefined): AudioMime | null {
  const base = (mimeType ?? "").split(";")[0].trim().toLowerCase();

  if ((SUPPORTED as readonly string[]).includes(base)) {
    return base as AudioMime;
  }

  return ALIASES[base] ?? null;
}

/** Pelo tipo do arquivo e, se ele vier vazio (comum no Windows), pela extensão do nome. */
export function audioMimeFromFile(file: { type: string; name: string }): AudioMime | null {
  return normalizeAudioMime(file.type) ?? BY_EXTENSION[file.name.split(".").pop()?.toLowerCase() ?? ""] ?? null;
}

/**
 * Formato para o MediaRecorder, em ordem de preferência. Opus em WebM é o padrão do Chrome,
 * do Edge e do Firefox; o Safari só grava MP4/AAC.
 */
export function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") {
    return undefined;
  }

  return ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
}

/** Extensão do nome do arquivo enviado (só informativo; o backend dá o nome do blob). */
export function extensionForMime(mime: AudioMime): string {
  return { "audio/mpeg": "mp3", "audio/wav": "wav", "audio/mp4": "m4a", "audio/webm": "webm", "audio/ogg": "ogg" }[mime];
}
