import { NextResponse } from "next/server";
import { getFreeEngineAssignments } from "@/lib/ai-engines";
import { participants } from "@/lib/participants";

export const runtime = "nodejs";

export async function GET() {
  const assignments = await getFreeEngineAssignments();
  return NextResponse.json({
    provider: process.env.FREELLM_BASE_URL ? "FreeLLM configurado" : "Kilo Gateway Free",
    freeOnly: true,
    warning: "Provedores gratuitos podem registrar prompts e respostas para melhoria dos modelos. Não envie dados pessoais ou confidenciais.",
    participants: participants.map((participant) => ({
      id: participant.id,
      name: participant.name,
      role: participant.role,
      engine: assignments[participant.id],
    })),
  });
}
