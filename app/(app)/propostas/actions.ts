"use server";

import { revalidatePath } from "next/cache";
import { definirStatusManualProposta } from "@/lib/mockStore";

export async function definirStatusManualPropostaAction(
  id: string,
  novoStatus: "aceita" | "recusada"
) {
  await definirStatusManualProposta(id, novoStatus);
  revalidatePath("/propostas");
  revalidatePath(`/propostas/${id}`);
  revalidatePath("/agenda");
  revalidatePath("/painel");
}
