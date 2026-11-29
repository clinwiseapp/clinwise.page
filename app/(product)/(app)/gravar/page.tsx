"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { Dialog } from "@/components/app/dialog";
import { BackButton, Card, MonoLabel, Screen } from "@/components/app/ui";
import { Waveform } from "@/components/app/waveform";
import { Button } from "@/components/ui/button";
import { MAX_AUDIO_SECONDS } from "@/lib/audio/file";
import { extensionForMime, normalizeAudioMime, pickRecorderMime } from "@/lib/audio/mime";
import { FORMAT_LABEL, formatDuration } from "@/lib/format";
import { describeSubmitError, SubmitErrorView } from "@/lib/hooks/submitErrors";
import { useMe, useSpecialties } from "@/lib/hooks/queries";
import { useSubmitConsultation } from "@/lib/hooks/useSubmitConsultation";
import { cn } from "@/lib/utils";

type Status = "starting" | "recording" | "paused" | "stopped" | "blocked" | "unsupported";

export default function Page() {
  return (
    <Suspense>
      <Gravacao />
    </Suspense>
  );
}

/**
 * Gravação (tela 4 do protótipo web). Grava no navegador com o MediaRecorder e envia como upload.
 * Sem transcrição em tempo real: a API transcreve depois de finalizar.
 */
function Gravacao() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const me = useMe();
  const specialties = useSpecialties();
  const submission = useSubmitConsultation();

  const [status, setStatus] = useState<Status>("starting");
  const [elapsed, setElapsed] = useState(0);
  const [micLabel, setMicLabel] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<SubmitErrorView | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  /** Tempo gravado antes do trecho atual e início do trecho (o webm do MediaRecorder costuma informar duração Infinity). */
  const accumulatedRef = useRef(0);
  const segmentStartRef = useRef<number | null>(null);
  const finishedRef = useRef<{ blob: Blob; mime: string; durationSec: number } | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const specialtyId = searchParams.get("especialidade");
  const specialty = specialties.data?.find((item) => item.id === specialtyId) ?? specialties.data?.[0];
  const format = me.data ? FORMAT_LABEL[me.data.anamnesisFormat] : "Porto";

  const currentSeconds = useCallback(
    () => accumulatedRef.current + (segmentStartRef.current ? (performance.now() - segmentStartRef.current) / 1000 : 0),
    [],
  );

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    wakeLockRef.current?.release().catch(() => undefined);
    wakeLockRef.current = null;
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> } };
      wakeLockRef.current = (await nav.wakeLock?.request("screen")) ?? null;
    } catch {
      // Sem Wake Lock (ou negado): a gravação segue; só a tela pode apagar.
    }
  }, []);

  const start = useCallback(async (isCancelled: () => boolean = () => false) => {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }

    setStatus("starting");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      if (!isCancelled()) setStatus("blocked");
      return;
    }

    if (isCancelled()) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    const mimeType = pickRecorderMime();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    chunksRef.current = [];
    accumulatedRef.current = 0;
    finishedRef.current = null;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };

    streamRef.current = stream;
    recorderRef.current = recorder;
    setMicLabel(stream.getAudioTracks()[0]?.label || null);
    recorder.start(1000);
    segmentStartRef.current = performance.now();
    setElapsed(0);
    setStatus("recording");
    requestWakeLock();
  }, [requestWakeLock]);

  // Entrar na tela já começa a gravar (o botão "Iniciar gravação" fica na Nova consulta).
  useEffect(() => {
    let cancelled = false;
    start(() => cancelled);

    return () => {
      cancelled = true;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
      recorderRef.current = null;
      releaseMic();
    };
  }, [releaseMic, start]);

  const pause = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    recorder.pause();
    accumulatedRef.current = currentSeconds();
    segmentStartRef.current = null;
    setElapsed(accumulatedRef.current);
    setStatus("paused");
  }, [currentSeconds]);

  function resume() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "paused") return;
    recorder.resume();
    segmentStartRef.current = performance.now();
    setNotice(null);
    setStatus("recording");
  }

  // Relógio e limite de 60 minutos.
  useEffect(() => {
    if (status !== "recording") return;

    const id = setInterval(() => {
      const seconds = currentSeconds();
      setElapsed(seconds);

      if (seconds >= MAX_AUDIO_SECONDS) {
        pause();
        setNotice("Limite de 60 minutos: a gravação foi pausada. Finalize para enviar a consulta.");
      }
    }, 250);

    return () => clearInterval(id);
  }, [currentSeconds, pause, status]);

  // Aviso ao fechar a aba com áudio não enviado.
  useEffect(() => {
    const pending = status === "recording" || status === "paused" || (status === "stopped" && !!finishedRef.current);
    if (!pending) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [status]);

  function stopRecorder(): Promise<{ blob: Blob; mime: string; durationSec: number }> {
    if (finishedRef.current) return Promise.resolve(finishedRef.current);

    const recorder = recorderRef.current;
    const durationSec = currentSeconds();
    segmentStartRef.current = null;
    accumulatedRef.current = durationSec;

    return new Promise((resolve) => {
      const done = () => {
        const mime = recorder?.mimeType || "audio/webm";
        finishedRef.current = { blob: new Blob(chunksRef.current, { type: mime }), mime, durationSec };
        releaseMic();
        resolve(finishedRef.current);
      };

      if (!recorder || recorder.state === "inactive") {
        done();
        return;
      }

      recorder.onstop = done;
      recorder.stop();
    });
  }

  async function finish() {
    if (!specialty) return;
    setError(null);

    const recording = await stopRecorder();
    setStatus("stopped");

    // O backend recusa parâmetros como ";codecs=opus" (lib/audio/mime.ts).
    const mimeType = normalizeAudioMime(recording.mime);
    if (!mimeType) {
      setError({ title: "Formato não aceito", message: "Este navegador gravou num formato que a análise não aceita. Tente no Chrome, Edge ou Firefox.", retryable: false });
      return;
    }

    try {
      const id = await submission.submit({
        file: recording.blob,
        fileName: `gravacao.${extensionForMime(mimeType)}`,
        mimeType,
        durationSec: recording.durationSec,
        specialtyId: specialty.id,
      });
      finishedRef.current = null;
      router.replace(`/consultas/${id}/processando`);
    } catch (err) {
      setError(describeSubmitError(err));
    }
  }

  async function exit() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    recorderRef.current = null;
    finishedRef.current = null;
    releaseMic();
    await submission.discard();
    router.push(specialty ? `/nova?especialidade=${specialty.id}` : "/nova");
  }

  function requestExit() {
    if (status === "recording" || status === "paused" || status === "stopped") {
      setConfirmExit(true);
      return;
    }
    exit();
  }

  const paused = status !== "recording";
  const timerLabel = formatDuration(elapsed);
  const sending = submission.busy;
  const sendLabel =
    submission.stage === "uploading" ? `Enviando ${Math.round(submission.progress * 100)}%` : sending ? "Enviando…" : status === "stopped" ? "Enviar de novo" : "Finalizar e analisar";

  if (status === "blocked" || status === "unsupported") {
    return (
      <Screen label="Gravação">
        <BackButton onClick={() => router.push("/nova")}>Voltar</BackButton>
        <Card className="flex max-w-[560px] flex-col gap-4 p-7">
          <h1 className="text-2xl font-extrabold tracking-[-0.025em]">{status === "blocked" ? "Microfone bloqueado" : "Gravação indisponível"}</h1>
          <p className="text-[15px] leading-relaxed text-tone-2">
            {status === "blocked"
              ? "Permita o acesso ao microfone no cadeado da barra de endereço e tente de novo."
              : "Este navegador não grava áudio. Use o Chrome, o Edge, o Firefox ou o Safari atualizados, ou envie o arquivo gravado no celular."}
          </p>
          <div className="flex flex-wrap gap-2">
            {status === "blocked" && <Button variant="ink" size="app-sm" onClick={() => start()}>Tentar de novo</Button>}
            <Button variant="light" size="app-sm" onClick={() => router.push("/nova")}>Enviar arquivo</Button>
          </div>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen label="Gravação" className="gap-6">
      <Dialog
        open={confirmExit}
        title="Sair sem enviar?"
        onClose={() => setConfirmExit(false)}
        actions={[
          { label: "Continuar gravando", variant: "secondary", onClick: () => setConfirmExit(false) },
          { label: "Descartar e sair", variant: "danger", onClick: () => { setConfirmExit(false); exit(); } },
        ]}
      >
        O áudio gravado até agora será descartado.
      </Dialog>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <BackButton onClick={requestExit} disabled={sending}>Cancelar</BackButton>
        <span className="rounded-full border border-line-strong px-3 py-[7px] font-mono text-[11px] uppercase tracking-[0.1em] text-tone-2">
          {format} · {specialty?.name ?? "…"}
        </span>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-stretch gap-4">
        <Card className="flex flex-col items-center gap-7 rounded-3xl px-7 pb-7 pt-9">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-tone-2" aria-live="polite">
              <span className={cn("size-2 rounded-full", paused ? "bg-tone-4" : "animate-cw-pulse bg-record")} />
              {status === "starting" ? "Preparando o microfone" : status === "recording" ? "Gravando" : status === "paused" ? "Pausado" : "Gravação concluída"}
            </div>
            <div role="timer" aria-label={`Tempo de gravação ${timerLabel}`} className={cn("font-mono text-[64px] font-medium leading-none tracking-[-0.02em] sm:text-[80px]", paused ? "text-tone-4" : "text-ink")}>
              {timerLabel}
            </div>
            <p className="max-w-[340px] truncate text-center text-sm text-tone-4">{micLabel ?? "Microfone do computador"}</p>
          </div>

          <Waveform paused={paused} />

          {notice && <p role="status" className="rounded-xl bg-teal-tip px-4 py-3 text-center text-sm">{notice}</p>}
          {error && (
            <div role="alert" className="flex w-full max-w-[420px] flex-col gap-1 rounded-[14px] bg-warn-bg px-4 py-3 text-sm text-warn-text">
              <strong>{error.title}</strong>
              <span>{error.message}</span>
            </div>
          )}

          <div className="flex-1" />

          <div className="flex w-full max-w-[420px] items-center gap-3">
            {status !== "stopped" && (
              <Button variant="light" size="app-lg" className="flex-none" disabled={status === "starting" || sending} onClick={paused ? resume : pause}>
                {paused ? (
                  <span aria-hidden="true" className="size-3.5 rounded-full bg-record" />
                ) : (
                  <span aria-hidden="true" className="flex gap-1"><span className="h-4 w-1 rounded-sm bg-ink" /><span className="h-4 w-1 rounded-sm bg-ink" /></span>
                )}
                {paused ? "Continuar" : "Pausar"}
              </Button>
            )}
            <Button
              variant="ink"
              size="app-lg"
              className="flex-1"
              disabled={status === "starting" || sending || elapsed < 1 || !specialty || (status === "stopped" && !!error && !error.retryable)}
              onClick={finish}
            >
              {sendLabel}
            </Button>
          </div>
        </Card>

        <Card className="flex max-h-[560px] flex-col gap-4 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <MonoLabel>Transcrição</MonoLabel>
            <span className="text-xs text-tone-4">Nomes e documentos são removidos na análise</span>
          </div>
          <div className="flex flex-1 flex-col gap-3.5 text-[15px] leading-normal text-tone-2">
            <p className="text-ink">A transcrição sai junto com a anamnese, separada entre você e o paciente, depois de finalizar.</p>
            <ul className="flex flex-col gap-3">
              {[
                "Deixe o notebook entre você e o paciente, com o microfone livre.",
                "Evite ventilador, ar-condicionado ou conversa paralela perto do computador.",
                "Pode pausar durante o exame físico e continuar depois.",
                "Não feche esta aba até a análise começar.",
              ].map((tip) => (
                <li key={tip} className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5">
                  <span aria-hidden="true" className="mt-[7px] size-2 rounded-full bg-teal" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </Screen>
  );
}
