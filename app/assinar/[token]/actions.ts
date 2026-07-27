"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { assinarContrato, registrarAberturaLink } from "@/lib/mockStore";

// Dados técnicos da requisição que compõem a evidência da assinatura.
// Na Vercel (e atrás de qualquer proxy) o IP do visitante chega em
// x-forwarded-for; o user-agent identifica o aparelho/navegador usado.
async function origemDaRequisicao(): Promise<{ ip: string; navegador?: string }> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : h.get("x-real-ip")?.trim() || "desconhecido";
  return { ip, navegador: h.get("user-agent") ?? undefined };
}

export async function assinarContratoAction(
  token: string,
  dados: { nomeDeclarado: string; documentoDeclarado: string; emailDeclarado: string }
) {
  const origem = await origemDaRequisicao();
  const contrato = await assinarContrato(token, { ...dados, ...origem });
  revalidatePath(`/contratos/${contrato.id}`);
  revalidatePath("/contratos");
  revalidatePath("/painel");
  return contrato.id;
}

// Chamada uma vez quando o cliente ABRE o link (ver RegistrarAbertura.tsx).
// Falhar aqui nunca pode atrapalhar a leitura do contrato — o registro é
// prova complementar, não pré-requisito para assinar.
export async function registrarAberturaAction(token: string) {
  try {
    const origem = await origemDaRequisicao();
    await registrarAberturaLink(token, origem);
  } catch {
    // silencioso de propósito
  }
}
