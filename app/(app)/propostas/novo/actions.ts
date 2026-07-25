"use server";

import { revalidatePath } from "next/cache";
import { criarProposta } from "@/lib/mockStore";
import { Proposta } from "@/lib/types";

export async function criarPropostaAction(dados: {
  clienteNome: string;
  clienteEmail?: string;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  dataAgendada?: string;
  horaAgendada?: string;
  respostasQuestionario?: Record<string, string>;
}): Promise<Proposta> {
  const proposta = await criarProposta(dados);
  revalidatePath("/propostas");
  revalidatePath("/painel");
  return proposta;
}
