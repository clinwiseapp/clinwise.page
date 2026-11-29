"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Chip, ErrorState, MonoLabel, PageTitle, ProgressBar, Screen, Skeleton } from "@/components/app/ui";
import { useCaptureGuard } from "@/components/app/use-capture-guard";
import { Button } from "@/components/ui/button";
import { parseApiError } from "@/lib/api/parseApiError";
import { AudioMime } from "@/lib/api/types";
import { MAX_AUDIO_SECONDS, readAudioDuration } from "@/lib/audio/file";
import { audioMimeFromFile } from "@/lib/audio/mime";
import { FORMAT_LABEL, formatBytes, formatDuration } from "@/lib/format";
import { describeSubmitError, SubmitErrorView } from "@/lib/hooks/submitErrors";
import { useMe, useSpecialties } from "@/lib/hooks/queries";
import { useSubmitConsultation } from "@/lib/hooks/useSubmitConsultation";
import { cn } from "@/lib/utils";

type Picked = { file: File; mimeType: AudioMime; durationSec: number };

const ACCEPT = ".mp3,.wav,.m4a,.mp4,.webm,.ogg,audio/*";

export default function Page() {
  return (
    <Suspense>
      <NovaConsulta />
    </Suspense>
  );
}

/** Nova consulta (tela 3 do protótipo web): especialidade, gravar no navegador ou enviar um arquivo. */
function NovaConsulta() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const me = useMe();
  const specialties = useSpecialties();
  const guard = useCaptureGuard();
  const submission = useSubmitConsultation();

  const [specialtyId, setSpecialtyId] = useState<string | null>(searchParams.get("especialidade"));
  const [picked, setPicked] = useState<Picked | null>(null);
  const [consultationId, setConsultationId] = useState<string | null>(null);
  const [error, setError] = useState<SubmitErrorView | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const finalizedRef = useRef(false);

  const list = specialties.data ?? [];
  const specialty = list.find((item) => item.id === specialtyId) ?? list[0];
  const format = me.data ? FORMAT_LABEL[me.data.anamnesisFormat] : "Porto";

  // Sair da tela com o áudio enviado e sem processar: apaga o rascunho, que devolve a cota.
  const discardRef = useRef(submission.discard);
  discardRef.current = submission.discard;
  useEffect(() => () => {
    if (!finalizedRef.current) discardRef.current();
  }, []);

  async function startRecording() {
    if (!specialty) return;
    if (await guard.ensure()) router.push(`/gravar?especialidade=${specialty.id}`);
  }

  async function upload(next: Picked) {
    if (!specialty) return;
    setError(null);

    try {
      const id = await submission.upload({ file: next.file, fileName: next.file.name, mimeType: next.mimeType, durationSec: next.durationSec, specialtyId: specialty.id });
      setConsultationId(id);
    } catch (err) {
      setError(describeSubmitError(err));
    }
  }

  async function choose(file: File | undefined) {
    if (!file || submission.busy) return;
    setError(null);

    const mimeType = audioMimeFromFile(file);
    if (!mimeType) {
      setError({ title: "Formato não aceito", message: "Envie um arquivo MP3, WAV, M4A, WebM ou OGG.", retryable: false });
      return;
    }

    const durationSec = await readAudioDuration(file);
    if (durationSec !== null && durationSec > MAX_AUDIO_SECONDS) {
      setError({ title: "Áudio longo demais", message: "O limite é de 60 minutos por consulta.", retryable: false });
      return;
    }

    if (!(await guard.ensure())) return;

    await submission.discard();
    setConsultationId(null);
    // Sem duração legível, o servidor confere ao processar.
    const next = { file, mimeType, durationSec: durationSec ?? 1 };
    setPicked(next);
    await upload(next);
  }

  async function process() {
    if (!consultationId || !specialty) return;
    setError(null);

    try {
      await submission.finalize(consultationId, specialty.id);
      finalizedRef.current = true;
      router.push(`/consultas/${consultationId}/processando`);
    } catch (err) {
      setError(describeSubmitError(err));
    }
  }

  async function reset() {
    await submission.discard();
    setPicked(null);
    setConsultationId(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const uploaded = submission.stage === "uploaded" && !!consultationId;
  const percent = Math.round(submission.progress * 100);
  const progressLabel = uploaded ? "Pronto" : submission.stage === "creating" ? "Preparando" : `${percent}%`;

  return (
    <Screen label="Nova consulta">
      {guard.dialog}

      <div className="flex flex-col gap-1.5">
        <PageTitle>Nova consulta</PageTitle>
        <p className="text-[15px] text-tone-2">Peça o consentimento do paciente antes de gravar.</p>
      </div>

      <div className="flex flex-col gap-3">
        <h2 id="especialidade" className="text-[15px] font-bold">Especialidade</h2>
        {specialties.error ? (
          <ErrorState message={parseApiError(specialties.error).firstMessage()} onRetry={() => specialties.refetch()} />
        ) : (
          <div role="group" aria-labelledby="especialidade" className="flex flex-wrap gap-2">
            {specialties.isLoading
              ? [0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-32 rounded-full" />)
              : list.map((item) => (
                  <Chip key={item.id} active={item.id === specialty?.id} onClick={() => setSpecialtyId(item.id)}>
                    {item.name}
                  </Chip>
                ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
        <div className="flex min-h-[300px] flex-col gap-[22px] rounded-3xl bg-ink p-7 text-paper">
          <div className="flex flex-col gap-2">
            <MonoLabel className="text-[11px] text-teal-bright">Gravar agora</MonoLabel>
            <h2 className="text-2xl font-extrabold tracking-[-0.025em]">Use o microfone do computador</h2>
            <p className="text-sm leading-normal text-tone-5">Deixe o notebook entre você e o paciente. Separamos as duas vozes.</p>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={startRecording}
              disabled={!specialty || guard.checking}
              aria-label="Iniciar gravação"
              className="flex size-[72px] flex-none items-center justify-center rounded-full bg-paper shadow-[0_0_0_6px_#222E34] transition-transform active:scale-[0.94] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-bright focus-visible:ring-offset-[8px] focus-visible:ring-offset-ink"
            >
              <span className="size-6 rounded-full bg-record" />
            </button>
            <div className="flex flex-col gap-0.5">
              <span className="text-base font-bold">Iniciar gravação</span>
              <span className="font-mono text-xs text-tone-4">{format} · {specialty?.name ?? "…"}</span>
            </div>
          </div>
        </div>

        <div className="flex min-h-[300px] flex-col gap-[18px] rounded-3xl border border-line bg-white p-7">
          <div className="flex flex-col gap-2">
            <MonoLabel className="text-[11px] text-teal-text">Enviar áudio</MonoLabel>
            <h2 className="text-2xl font-extrabold tracking-[-0.025em]">Gravou no celular?</h2>
            <p className="text-sm text-tone-2">MP3, WAV ou M4A, até 60 minutos.</p>
          </div>

          <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => choose(e.target.files?.[0])} />

          {!picked ? (
            <button
              type="button"
              disabled={!specialty || guard.checking}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files?.[0]); }}
              className={cn(
                "flex min-h-[120px] flex-1 flex-col items-center justify-center gap-2.5 rounded-[18px] border-[1.5px] border-dashed text-ink transition-colors duration-150 hover:border-teal hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal",
                dragging ? "border-teal bg-teal-hover" : "border-line-dashed bg-paper",
              )}
            >
              <span aria-hidden="true" className="flex h-5 items-end gap-[3px]">
                <span className="h-2 w-1 rounded-sm bg-teal" />
                <span className="h-5 w-1 rounded-sm bg-teal" />
                <span className="h-[13px] w-1 rounded-sm bg-teal" />
              </span>
              <span className="text-[15px] font-bold">Arraste o arquivo ou clique para escolher</span>
            </button>
          ) : (
            <div className="flex flex-1 flex-col justify-end gap-3.5">
              <div className="flex flex-col gap-3 rounded-2xl border border-line p-4">
                <div className="flex items-baseline justify-between gap-2.5">
                  <span className="min-w-0 truncate text-[15px] font-bold">{picked.file.name}</span>
                  <span className="flex-none font-mono text-xs text-tone-2" aria-live="polite">{error ? "Falhou" : progressLabel}</span>
                </div>
                <ProgressBar value={uploaded ? 100 : percent} barClassName="duration-75 ease-linear" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-tone-4">
                    {picked.durationSec > 1 ? `${formatDuration(picked.durationSec)} de áudio · ` : ""}
                    {formatBytes(picked.file.size)}
                  </span>
                  <button type="button" onClick={reset} className="text-[13px] font-bold text-tone-2 hover:text-ink">Trocar arquivo</button>
                </div>
              </div>
              <Button variant="ink" className="h-[52px] text-[15px]" disabled={!uploaded || submission.stage === "finalizing"} onClick={process}>
                {submission.stage === "finalizing" ? "Enviando…" : "Processar consulta"}
              </Button>
            </div>
          )}

          {error && (
            <div role="alert" className="flex flex-col gap-1 rounded-[14px] bg-warn-bg px-4 py-3 text-sm text-warn-text">
              <strong>{error.title}</strong>
              <span>{error.message}</span>
              {error.retryable && picked && (
                <button type="button" onClick={() => (consultationId && uploaded ? process() : upload(picked))} className="self-start font-bold underline underline-offset-2">
                  Tentar de novo
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}
