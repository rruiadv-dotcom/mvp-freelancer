"use server";

import { revalidatePath } from "next/cache";
import {
  atualizarCompromisso,
  criarCompromisso,
  excluirCompromisso,
} from "@/lib/mockStore";

export async function criarCompromissoAction(dados: {
  titulo: string;
  data: string;
  hora?: string;
  clienteNome?: string;
  clienteTelefone?: string;
  observacoes?: string;
}) {
  const compromisso = await criarCompromisso(dados);
  revalidatePath("/agenda");
  revalidatePath("/painel");
  return compromisso;
}

export async function atualizarCompromissoAction(
  id: string,
  dados: {
    titulo: string;
    data: string;
    hora?: string;
    clienteNome?: string;
    clienteTelefone?: string;
    observacoes?: string;
  }
) {
  await atualizarCompromisso(id, dados);
  revalidatePath("/agenda");
  revalidatePath("/painel");
}

export async function excluirCompromissoAction(id: string) {
  await excluirCompromisso(id);
  revalidatePath("/agenda");
  revalidatePath("/painel");
}
