"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { assinarContrato } from "@/lib/mockStore";

// IP real de quem assina, extraído dos cabeçalhos da requisição (na
// Vercel/atrás de proxy, o IP do visitante chega em x-forwarded-for).
async function ipDaRequisicao(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip")?.trim() || "desconhecido";
}

export async function assinarContratoAction(
  token: string,
  dados: { nomeDeclarado: string; documentoDeclarado: string; emailDeclarado: string }
) {
  const ip = await ipDaRequisicao();
  const contrato = await assinarContrato(token, { ...dados, ip });
  revalidatePath(`/contratos/${contrato.id}`);
  revalidatePath("/contratos");
  revalidatePath("/painel");
  return contrato.id;
}
