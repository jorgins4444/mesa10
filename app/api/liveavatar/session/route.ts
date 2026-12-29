import { NextRequest, NextResponse } from "next/server";
import { participants } from "@/lib/participants";

const LIVEAVATAR_API = "https://api.liveavatar.com";
const AVATAR_IDS: Record<string, string> = {
  strategist: "10ba14ab-3911-4b89-8dfd-86b5ba25876f",
  economist: "472494ca-9ca7-4ed3-abc2-4bb7f5bd3d45",
  scientist: "c7efe78d-2491-4845-9d40-08247e77ee7f",
  journalist: "6ecd4172-243d-4ca6-aa3d-79cede104661",
  philosopher: "0cbed480-e2e3-453e-a85d-3cd69b97e2b2",
  jurist: "dce6a701-415e-4e5f-8192-590ee398a66f",
  diplomat: "76ea7a7b-f517-4297-91c4-ee812ea0c94f",
  entrepreneur: "ef8158d0-5208-46e2-a8d3-feaf17a9fbec",
  futurist: "64b526e4-741c-43b6-a918-4e40f3261c7a",
  challenger: "9c59a215-4c9f-478f-9d95-edca74c7b0d0",
};
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const apiKey = process.env.LIVEAVATAR_API_KEY;
  const sandbox = process.env.LIVEAVATAR_SANDBOX === "true";
  if (!apiKey) {
    return NextResponse.json({ error: "Configure LIVEAVATAR_API_KEY nas variáveis de ambiente do servidor." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const rawId = body?.participantId ?? body?.participant_id ?? body?.id ?? body?.participantName;
  const normalizedId = typeof rawId === "string" ? rawId.trim().toLowerCase() : "";
  const participant = participants.find((item) =>
    item.id.toLowerCase() === normalizedId || item.name.toLowerCase() === normalizedId
  );
  const participantId = participant?.id || normalizedId;
  const avatarId = AVATAR_IDS[participantId];

  if (!avatarId) {
    console.warn("LiveAvatar participant mapping mismatch:", { received: rawId, normalizedId });
    return NextResponse.json({
      error: "Participante não reconhecido. A requisição não corresponde aos IDs cadastrados na MESA 10.",
      received: typeof rawId === "string" ? rawId : null,
      acceptedIds: participants.map((item) => item.id),
    }, { status: 400 });
  }

  if (sandbox) {
    return NextResponse.json({
      error: "LIVEAVATAR_SANDBOX está como true. Os dez avatares personalizados exigem LIVEAVATAR_SANDBOX=false no Preview da Vercel.",
      participantId,
    }, { status: 409 });
  }

  try {
    const response = await fetch(`${LIVEAVATAR_API}/v1/sessions/token`, {
      method: "POST",
      headers: { "X-API-KEY": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ mode: "LITE", avatar_id: avatarId, is_sandbox: false }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("LiveAvatar token request failed:", response.status, participantId);
      return NextResponse.json({
        error: "A LiveAvatar recusou esta sessão. Verifique se o Avatar ID está disponível na sua conta e se há créditos.",
        participantId,
        upstreamStatus: response.status,
      }, { status: response.status >= 400 && response.status < 600 ? response.status : 502 });
    }
    const sessionToken = payload?.data?.session_token;
    if (!sessionToken) {
      console.error("LiveAvatar token response did not include data.session_token");
      return NextResponse.json({ error: "A LiveAvatar não retornou um token de sessão válido.", participantId }, { status: 502 });
    }
    return NextResponse.json({ sessionToken, sessionId: payload?.data?.session_id ?? null, participantId });
  } catch (error) {
    console.error("LiveAvatar connection error:", error);
    return NextResponse.json({ error: "Não foi possível conectar à LiveAvatar.", participantId }, { status: 502 });
  }
}
