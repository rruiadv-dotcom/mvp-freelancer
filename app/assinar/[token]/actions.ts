"use server";

import { revalidatePath } from "next/cache";
import { assinarContrato } from "@/lib/mockStore";

export async function assinarContratoAction(
  token: string,
  dados: { nomeDeclarado: string; documentoDeclarado: string; emailDeclarado: string }
) {
  // Em produção, capturar também o IP real da requisição (headers) em vez
  // do placeholder usado em lib/mockStore.ts.
  const contrato = await assinarContrato(token, dados);
  revalidatePath(`/contratos/${contrato.id}`);
  revalidatePath("/contratos");
  revalidatePath("/painel");
  return contrato.id;
}
