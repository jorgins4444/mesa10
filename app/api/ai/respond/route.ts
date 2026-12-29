import { NextRequest, NextResponse } from "next/server";
import { getFallbackModelId, getFreeEngineAssignments, getGatewayBaseUrl, getGatewayHeaders, getParticipantSystemPrompt } from "@/lib/ai-engines";
import { participants } from "@/lib/participants";

export const runtime = "nodejs";
export const maxDuration = 60;

type HistoryItem = { speaker?: string; content?: string };

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const rawId = body?.participantId ?? body?.participant_id ?? body?.id ?? body?.participantName;
  const participantId = typeof rawId === "string" ? rawId.trim().toLowerCase() : "";
  const participant = participants.find((item) =>
    item.id.toLowerCase() === participantId || item.name.toLowerCase() === participantId
  );
  if (!participant) {
    return NextResponse.json({
      error: "Participante não reconhecido pela mesa.",
      received: typeof rawId === "string" ? rawId : null,
      acceptedIds: participants.map((item) => item.id),
    }, { status: 400 });
  }

  const topic = typeof body?.topic === "string" ? body.topic.slice(0, 1200) : "";
  if (!topic) return NextResponse.json({ error: "Informe o tema da reunião." }, { status: 400 });

  const history: HistoryItem[] = Array.isArray(body?.history) ? body.history.slice(-20) : [];
  const messages = [
    { role: "system", content: getParticipantSystemPrompt(participant) },
    { role: "user", content: `Tema da reunião: ${topic}\n\nContexto e falas anteriores:\n${history.map((item) => `${String(item.speaker || "Conselheiro").slice(0, 80)}: ${String(item.content || "").slice(0, 2500)}`).join("\n\n") || "Você é o primeiro a falar nesta rodada."}\n\nAgora faça sua intervenção como ${participant.name}. Apresente sua análise e dialogue com o conselho.` },
  ];

  const assignments = await getFreeEngineAssignments();
  const selected = assignments[participant.id] || { id: getFallbackModelId(), name: "Free gateway automatic fallback" };
  const baseUrl = getGatewayBaseUrl();
  const candidates = [selected.id, getFallbackModelId()].filter((value, index, all) => all.indexOf(value) === index);
  let lastError = "Nenhum motor gratuito respondeu.";

  for (const model of candidates) {
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: getGatewayHeaders(),
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.72,
          max_tokens: 650,
          stream: false,
        }),
        signal: AbortSignal.timeout(45000),
        cache: "no-store",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        lastError = payload?.error?.message || payload?.error || `Gateway respondeu HTTP ${response.status}`;
        continue;
      }
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) {
        lastError = "O motor respondeu sem conteúdo de texto.";
        continue;
      }
      return NextResponse.json({
        participantId: participant.id,
        participantName: participant.name,
        content: content.trim(),
        model,
        engineName: model === selected.id ? selected.name : "Gateway automático (fallback)",
        provider: response.headers.get("x-kilo-provider") || response.headers.get("x-freellm-provider") || "FreeLLM/Kilo Gateway",
        free: true,
      });
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Falha ao consultar o motor de IA.";
    }
  }

  console.error("MESA 10 AI engine error:", participant.id, lastError);
  return NextResponse.json({
    error: "Não foi possível obter resposta de um motor gratuito. Verifique a disponibilidade do gateway e tente novamente.",
    detail: lastError.slice(0, 300),
    participantId: participant.id,
  }, { status: 502 });
}
