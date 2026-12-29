// FreeLLM/Kilo gateway integration. Keep this file as real multiline TypeScript source.
import { participants } from "@/lib/participants";

export type FreeEngine = { id: string; name: string; free: true };
type CatalogModel = {
  id?: string;
  name?: string;
  isFree?: boolean;
  pricing?: { prompt?: string | number; completion?: string | number };
  architecture?: { input_modalities?: string[]; output_modalities?: string[] };
};

const DEFAULT_GATEWAY = "https://api.kilo.ai/api/gateway";
const FALLBACK_MODEL = "kilo-auto/free";

export function getGatewayBaseUrl() {
  return (process.env.FREELLM_BASE_URL || DEFAULT_GATEWAY).replace(/\/+$/, "");
}

export function getFallbackModelId() {
  return process.env.FREELLM_BASE_URL ? "auto" : FALLBACK_MODEL;
}

export function getGatewayHeaders() {
  const key = process.env.FREELLM_API_KEY || process.env.KILO_API_KEY;
  return {
    "Content-Type": "application/json",
    ...(key ? { Authorization: `Bearer ${key}` } : {}),
  };
}

export async function getFreeEngineAssignments(): Promise<Record<string, FreeEngine>> {
  const baseUrl = getGatewayBaseUrl();
  try {
    const response = await fetch(`${baseUrl}/models`, {
      headers: getGatewayHeaders(),
      next: { revalidate: 600 },
    });
    if (!response.ok) throw new Error(`Catalogo de modelos respondeu HTTP ${response.status}`);
    const payload = await response.json();
    const rows: CatalogModel[] = Array.isArray(payload?.data)
      ? payload.data as CatalogModel[]
      : Array.isArray(payload?.models)
        ? payload.models as CatalogModel[]
        : [];

    const freeModels = rows
      .filter((model) => {
        const prompt = Number(model.pricing?.prompt);
        const completion = Number(model.pricing?.completion);
        return model.isFree === true && prompt === 0 && completion === 0 &&
          typeof model.id === "string" && !model.id.startsWith("kilo-auto/") &&
          model.id !== "scaledown/toolcall" &&
          model.architecture?.input_modalities?.includes("text") &&
          model.architecture?.output_modalities?.includes("text");
      })
      .map((model) => ({
        id: model.id as string,
        name: model.name || model.id as string,
        free: true as const,
      }))
      .sort((a, b) => a.id.localeCompare(b.id));

    const fallbackId = getFallbackModelId();
    const fallback: FreeEngine = {
      id: fallbackId,
      name: fallbackId === "auto" ? "FreeLLM Auto (roteamento automático)" : "Kilo Auto Free (roteamento automático)",
      free: true,
    };
    return Object.fromEntries(participants.map((participant, index) => [
      participant.id,
      freeModels.length > 0 ? freeModels[index % freeModels.length] : fallback,
    ]));
  } catch (error) {
    console.error("Falha ao consultar catálogo FreeLLM/Kilo:", error);
    const fallbackId = getFallbackModelId();
    return Object.fromEntries(participants.map((participant) => [
      participant.id,
      {
        id: fallbackId,
        name: fallbackId === "auto" ? "FreeLLM Auto (fallback)" : "Kilo Auto Free (fallback)",
        free: true as const,
      },
    ]));
  }
}

export function getParticipantSystemPrompt(participant: (typeof participants)[number]) {
  return [
    `Você é ${participant.name}, integrante permanente do conselho MESA 10.`,
    `Seu papel é ${participant.role}. Sua especialidade: ${participant.specialty}.`,
    "Assuma essa identidade intelectual com consistência, sem dizer que é uma IA genérica.",
    "Debata em português brasileiro, com clareza, argumentos concretos e pensamento independente.",
    "Não invente fatos, números, leis ou fontes. Quando não souber, declare a incerteza.",
    "Considere o histórico da mesa, responda ao argumento anterior quando houver e apresente uma contribuição própria.",
    "Discorde respeitosamente quando houver fundamento. Não concorde automaticamente com os demais.",
    "Responda em 2 a 4 parágrafos curtos, sem listas longas, e termine com uma pergunta ou ponto para o próximo conselheiro quando fizer sentido.",
  ].join(" ");
}
