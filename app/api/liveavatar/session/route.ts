import { NextResponse } from "next/server";

const LIVEAVATAR_API = "https://api.liveavatar.com";
const SANDBOX_AVATAR_ID = "dd73ea75-1218-4ef3-92ce-606d5f7fbc0a";

export const runtime = "nodejs";

export async function POST() {
  const apiKey = process.env.LIVEAVATAR_API_KEY;
  const sandbox = process.env.LIVEAVATAR_SANDBOX !== "false";
  const avatarId = process.env.LIVEAVATAR_AVATAR_ID || (sandbox ? SANDBOX_AVATAR_ID : "");

  if (!apiKey) {
    return NextResponse.json(
      { error: "Configure LIVEAVATAR_API_KEY nas variáveis de ambiente do servidor." },
      { status: 503 },
    );
  }

  if (!avatarId) {
    return NextResponse.json(
      { error: "Configure LIVEAVATAR_AVATAR_ID para usar um avatar em produção." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${LIVEAVATAR_API}/v1/sessions/token`, {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        mode: "LITE",
        avatar_id: avatarId,
        is_sandbox: sandbox,
      }),
      cache: "no-store",
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("LiveAvatar token request failed:", response.status);
      return NextResponse.json(
        { error: "A LiveAvatar não autorizou a criação da sessão. Verifique a API key, o avatar e o plano." },
        { status: response.status >= 400 && response.status < 600 ? response.status : 502 },
      );
    }

    const sessionToken = payload?.data?.session_token;
    if (!sessionToken) {
      console.error("LiveAvatar token response did not include data.session_token");
      return NextResponse.json(
        { error: "A resposta da LiveAvatar não trouxe um token de sessão válido." },
        { status: 502 },
      );
    }

    return NextResponse.json({ sessionToken, sessionId: payload?.data?.session_id ?? null });
  } catch (error) {
    console.error("LiveAvatar connection error:", error);
    return NextResponse.json(
      { error: "Não foi possível conectar à LiveAvatar. Tente novamente." },
      { status: 502 },
    );
  }
}
