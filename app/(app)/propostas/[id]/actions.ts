"use server";

import { revalidatePath } from "next/cache";
import { atualizarProposta, gerarContratoDaProposta } from "@/lib/mockStore";

export async function atualizarPropostaAction(
  id: string,
  dados: {
    clienteNome: string;
    clienteEmail?: string;
    titulo: string;
    escopo: string;
    valor: number;
    prazoDias: number;
    formaPagamento: string;
    dataAgendada?: string;
    horaAgendada?: string;
    respostasQuestionario?: Record<string, string>;
  }
) {
  await atualizarProposta(id, dados);
  revalidatePath(`/propostas/${id}`);
  revalidatePath("/propostas");
}

export async function gerarContratoAction(propostaId: string) {
  const contrato = await gerarContratoDaProposta(propostaId);
  revalidatePath(`/propostas/${propostaId}`);
  revalidatePath("/propostas");
  revalidatePath("/contratos");
  revalidatePath("/agenda");
  revalidatePath("/painel");
  return { contratoId: contrato.id };
}
