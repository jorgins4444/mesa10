import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const configured = Number.parseInt(process.env.LIVEAVATAR_MAX_CONCURRENCY || "1", 10);
  const maxConcurrent = Number.isFinite(configured) ? Math.min(10, Math.max(1, configured)) : 1;
  return NextResponse.json({
    maxConcurrent,
    sandbox: process.env.LIVEAVATAR_SANDBOX === "true",
    freePlanDefault: !process.env.LIVEAVATAR_MAX_CONCURRENCY,
    note: maxConcurrent === 1
      ? "A configuração atual permite uma sessão simultânea. O vídeo pode acompanhar um participante por vez."
      : `Configuração para até ${maxConcurrent} sessões simultâneas. O limite real depende do plano LiveAvatar.`,
  });
}
