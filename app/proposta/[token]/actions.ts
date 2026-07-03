"use server";

import { revalidatePath } from "next/cache";
import { aceitarProposta, recusarProposta } from "@/lib/mockStore";

export async function aceitarPropostaAction(token: string) {
  const proposta = await aceitarProposta(token);
  revalidatePath(`/proposta/${token}`);
  revalidatePath("/propostas");
  // Faltava revalidar a página privada desta proposta (é nela que aparece
  // o botão "Gerar contrato" assim que o status vira "aceita") e a Agenda
  // (o aceite já cria um compromisso avulso lá). Sem isso, quem já tinha
  // aberto /propostas/[id] antes do cliente aceitar continuava vendo o
  // status antigo ("enviada"), e a opção de gerar contrato não aparecia.
  revalidatePath(`/propostas/${proposta.id}`);
  revalidatePath("/agenda");
  revalidatePath("/painel");
  return { propostaId: proposta.id };
}

export async function recusarPropostaAction(token: string) {
  const proposta = await recusarProposta(token);
  revalidatePath(`/proposta/${token}`);
  revalidatePath("/propostas");
  revalidatePath(`/propostas/${proposta.id}`);
}
