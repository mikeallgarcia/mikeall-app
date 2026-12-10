"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { fmt } from "@/lib/i18n/config";
import { aiTranscribe } from "@/app/[lang]/panel/solicitudes/[id]/actions";
import { useI18n } from "./i18n-provider";
import { Button } from "./ui";

type State = "idle" | "recording" | "sending";

/** Graba una nota de voz en el navegador y la devuelve como texto (Whisper en Groq, o la nota de ejemplo). */
export function VoiceNote({
  requestId,
  maxSeconds,
  onText,
  onError,
}: {
  requestId: string;
  maxSeconds: number;
  onText: (text: string) => void;
  onError: (message: string) => void;
}) {
  const { lang, t } = useI18n();
  const [state, setState] = useState<State>("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
      recorder.current?.stream.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  const send = async (blob: Blob) => {
    setState("sending");
    const form = new FormData();
    form.append("audio", blob, "nota.webm");
    form.append("requestId", requestId);
    form.append("locale", lang);
    const res = await aiTranscribe(form);
    setState("idle");
    if (res.ok) onText(res.text);
    else onError(t.panel.ai.errors[res.error]);
  };

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    recorder.current?.stop();
  };

  const start = async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onError(t.panel.ai.micError);
      return;
    }
    const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks, { type: (rec.mimeType || "audio/webm").split(";")[0] });
      if (blob.size) void send(blob);
      else setState("idle");
    };
    recorder.current = rec;
    rec.start();
    setSeconds(0);
    setState("recording");
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= maxSeconds) stop();
        return s + 1;
      });
    }, 1000);
  };

  if (state === "sending")
    return (
      <Button variant="secondary" disabled>
        <LoaderCircle size={16} aria-hidden className="animate-spin" />
        {t.panel.ai.transcribing}
      </Button>
    );

  if (state === "recording")
    return (
      <Button variant="danger" onClick={stop}>
        <Square size={14} aria-hidden fill="currentColor" />
        {t.panel.ai.stop}
        <span className="tabular-nums" aria-live="polite">
          {fmt(t.panel.ai.recording, { s: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` })}
        </span>
      </Button>
    );

  return (
    <Button variant="secondary" onClick={start}>
      <Mic size={16} aria-hidden />
      {t.panel.ai.record}
    </Button>
  );
}
