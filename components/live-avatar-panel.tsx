"use client";

import { useEffect, useRef, useState } from "react";
import { LiveAvatarSession } from "@heygen/liveavatar-web-sdk";
import { LoaderCircle, Play, Radio, Square } from "lucide-react";
import { participants } from "@/lib/participants";

type TileStatus = "idle" | "connecting" | "connected" | "error";
type TileState = { status: TileStatus; message?: string };

export default function LiveAvatarPanel({ activeParticipantId }: { activeParticipantId?: string }) {
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const sessions = useRef<Record<string, LiveAvatarSession>>({});
  const pending = useRef<Record<string, boolean>>({});
  const requestedSpeaker = useRef<string | null>(null);
  const [states, setStates] = useState<Record<string, TileState>>({});
  const [starting, setStarting] = useState(false);
  const [streamingEnabled, setStreamingEnabled] = useState(false);
  const [maxConcurrent, setMaxConcurrent] = useState(1);
  const [sandbox, setSandbox] = useState(false);

  useEffect(() => {
    fetch("/api/liveavatar/config")
      .then((response) => response.json())
      .then((config) => {
        setMaxConcurrent(Number(config.maxConcurrent) || 1);
        setSandbox(Boolean(config.sandbox));
      })
      .catch(() => setMaxConcurrent(1));
  }, []);

  async function startParticipant(participantId: string) {
    if (sessions.current[participantId] || pending.current[participantId]) return;
    pending.current[participantId] = true;
    setStates((old) => ({ ...old, [participantId]: { status: "connecting" } }));
    let session: LiveAvatarSession | null = null;
    try {
      const participant = participants.find((item) => item.id === participantId);
      const response = await fetch("/api/liveavatar/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: String(participantId).trim(), participantName: participant?.name }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.sessionToken) throw new Error(payload.error || "Não foi possível criar a sessão.");
      session = new LiveAvatarSession(payload.sessionToken, { autoKeepAlive: true, voiceChat: { autoStart: false } });
      sessions.current[participantId] = session;
      await session.start();
      const video = videoRefs.current[participantId];
      if (!video) throw new Error("O elemento de vídeo não está disponível.");
      session.attach(video);
      setStates((old) => ({ ...old, [participantId]: { status: "connected" } }));
    } catch (error) {
      if (session) {
        delete sessions.current[participantId];
        await session.stop().catch(() => undefined);
      }
      setStates((old) => ({ ...old, [participantId]: { status: "error", message: error instanceof Error ? error.message : "Falha ao conectar." } }));
    } finally {
      delete pending.current[participantId];
    }
  }

  async function stopSessionsOnly() {
    const active = Object.values(sessions.current);
    sessions.current = {};
    await Promise.allSettled(active.map((session) => session.stop()));
    Object.values(videoRefs.current).forEach((video) => { if (video) video.srcObject = null; });
    setStates({});
  }

  async function startAll() {
    if (starting) return;
    setStarting(true);
    setStreamingEnabled(true);
    if (maxConcurrent === 1) {
      const speaker = activeParticipantId || participants[0].id;
      requestedSpeaker.current = speaker;
      await stopSessionsOnly();
      await startParticipant(speaker);
    } else {
      requestedSpeaker.current = null;
      const ordered = [...participants].sort((a, b) =>
        a.id === activeParticipantId ? -1 : b.id === activeParticipantId ? 1 : 0
      );
      await Promise.allSettled(ordered.slice(0, maxConcurrent).map((participant) => startParticipant(participant.id)));
    }
    setStarting(false);
  }

  async function stopAll() {
    setStreamingEnabled(false);
    requestedSpeaker.current = null;
    setStarting(false);
    await stopSessionsOnly();
  }

  useEffect(() => {
    if (!streamingEnabled || maxConcurrent !== 1 || !activeParticipantId || requestedSpeaker.current === activeParticipantId) return;
    requestedSpeaker.current = activeParticipantId;
    void (async () => {
      await stopSessionsOnly();
      await startParticipant(activeParticipantId);
    })();
  }, [activeParticipantId, maxConcurrent, streamingEnabled]);

  useEffect(() => () => {
    const active = Object.values(sessions.current);
    sessions.current = {};
    active.forEach((session) => void session.stop().catch(() => undefined));
  }, []);

  const connected = Object.values(states).filter((state) => state.status === "connected").length;
  const hasActive = streamingEnabled || Object.keys(sessions.current).length > 0;

  return (
    <section className="liveavatar-board">
      <div className="liveavatar-board-head">
        <div>
          <div className="liveavatar-heading"><Radio size={15} /> DEZ ASSENTOS LIVEAVATAR</div>
          <p>{connected} transmissão(ões) conectada(s) · limite configurado: {maxConcurrent} simultânea(s){sandbox ? " · Sandbox" : ""}</p>
        </div>
        {hasActive ? (
          <button className="liveavatar-stop" onClick={stopAll}><Square size={13} /> Encerrar transmissões</button>
        ) : (
          <button className="liveavatar-start" onClick={startAll} disabled={starting}>
            {starting ? <LoaderCircle className="spin" size={14} /> : <Play size={14} />}
            {starting ? "Conectando..." : maxConcurrent === 1 ? "Ativar avatar da vez" : `Ativar até ${Math.min(maxConcurrent, 10)} transmissões`}
          </button>
        )}
      </div>
      {maxConcurrent === 1 && <p className="liveavatar-plan-note">A configuração atual permite um vídeo por vez. Depois de ativar, a transmissão acompanha automaticamente o participante que recebe a palavra. Para dez vídeos simultâneos, é necessário um plano LiveAvatar com concorrência ilimitada e configurar LIVEAVATAR_MAX_CONCURRENCY=10.</p>}
      <div className="liveavatar-grid">
        {participants.map((participant) => {
          const state = states[participant.id] || { status: "idle" as const };
          return (
            <article className={`liveavatar-tile ${state.status} ${participant.id === activeParticipantId ? "current-speaker" : ""}`} key={participant.id}>
              <div className="liveavatar-tile-video">
                <video ref={(element) => { videoRefs.current[participant.id] = element; }} autoPlay playsInline muted />
                {state.status !== "connected" && <div className="liveavatar-tile-placeholder">
                  {state.status === "connecting" ? <LoaderCircle className="spin" size={19} /> : <Radio size={19} />}
                  <span>{state.status === "connecting" ? "CONECTANDO" : state.status === "error" ? "FALHA NA CONEXÃO" : participant.id === activeParticipantId ? "COM A PALAVRA" : "AGUARDANDO"}</span>
                </div>}
              </div>
              <div className="liveavatar-tile-meta">
                <div><b>{participant.name}</b><small>{participant.role}</small></div>
                <span className={`liveavatar-state ${state.status}`}>{state.status === "connected" ? "AO VIVO" : state.status === "connecting" ? "CONECTANDO" : state.status === "error" ? "ERRO" : "OFFLINE"}</span>
              </div>
              {state.message && <p className="liveavatar-tile-error">{state.message}</p>}
            </article>
          );
        })}
      </div>
      <p className="liveavatar-cost-note">No modo LITE, cada minuto transmitido consome 1 crédito por sessão. O Sandbox usa somente o avatar de demonstração e tem limite curto; não valida os nove IDs pessoais.</p>
    </section>
  );
}
