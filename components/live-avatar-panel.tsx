"use client";

import { useEffect, useRef, useState } from "react";
import { LiveAvatarSession } from "@heygen/liveavatar-web-sdk";
import { LoaderCircle, Play, Radio, Square } from "lucide-react";

type Status = "idle" | "connecting" | "connected" | "stopping" | "error";

export default function LiveAvatarPanel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<LiveAvatarSession | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("Conecte um avatar de demonstração à sala.");

  async function startSession() {
    if (status === "connecting" || status === "connected") return;
    setStatus("connecting");
    setMessage("Solicitando uma sessão segura à LiveAvatar...");

    try {
      const tokenResponse = await fetch("/api/liveavatar/session", { method: "POST" });
      const tokenPayload = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenPayload.sessionToken) {
        throw new Error(tokenPayload.error || "Não foi possível criar a sessão.");
      }

      const session = new LiveAvatarSession(tokenPayload.sessionToken, {
        autoKeepAlive: true,
        voiceChat: { autoStart: false },
      });
      sessionRef.current = session;
      await session.start();

      if (!videoRef.current) throw new Error("O espaço de vídeo não está disponível.");
      await session.attach(videoRef.current);
      setStatus("connected");
      setMessage("Avatar conectado. A transmissão de vídeo está ativa.");
    } catch (error) {
      console.error("LiveAvatar session error:", error);
      const current = sessionRef.current;
      sessionRef.current = null;
      if (current) await current.stop().catch(() => undefined);
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Falha ao iniciar o avatar.");
    }
  }

  async function stopSession() {
    const session = sessionRef.current;
    if (!session) {
      setStatus("idle");
      return;
    }
    setStatus("stopping");
    sessionRef.current = null;
    try {
      await session.stop();
    } catch (error) {
      console.error("LiveAvatar stop error:", error);
    } finally {
      setStatus("idle");
      setMessage("Sessão do avatar encerrada.");
      if (videoRef.current) videoRef.current.srcObject = null;
    }
  }

  useEffect(() => {
    return () => {
      const session = sessionRef.current;
      sessionRef.current = null;
      if (session) void session.stop().catch(() => undefined);
    };
  }, []);

  const busy = status === "connecting" || status === "stopping";

  return (
    <section className="liveavatar-panel">
      <div className="liveavatar-copy">
        <div className="liveavatar-heading"><Radio size={15} /> AVATAR EM TEMPO REAL <span className={status === "connected" ? "liveavatar-dot active" : "liveavatar-dot"} /></div>
        <p>{message}</p>
        <div className="liveavatar-actions">
          {status === "connected" ? (
            <button className="liveavatar-stop" onClick={stopSession}><Square size={13} /> Encerrar avatar</button>
          ) : (
            <button className="liveavatar-start" onClick={startSession} disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={14} /> : <Play size={14} />}
              {status === "error" ? "Tentar novamente" : "Conectar avatar LiveAvatar"}
            </button>
          )}
          {status === "connected" && <span className="liveavatar-status">CONECTADO</span>}
        </div>
      </div>
      <div className="liveavatar-video-wrap">
        <video ref={videoRef} className="liveavatar-video" autoPlay playsInline muted />
        {status !== "connected" && <div className="liveavatar-placeholder"><Radio size={22} /><span>VÍDEO DO AVATAR</span></div>}
      </div>
    </section>
  );
}
