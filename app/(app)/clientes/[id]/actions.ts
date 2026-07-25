"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { atualizarCliente, excluirCliente } from "@/lib/mockStore";

export async function atualizarClienteAction(
  id: string,
  dados: { nome: string; documento: string; email: string; telefone?: string }
) {
  await atualizarCliente(id, dados);
  revalidatePath(`/clientes/${id}`);
  revalidatePath("/clientes");
  // O nome do cliente aparece copiado em contratos, faturas e agenda.
  revalidatePath("/contratos");
  revalidatePath("/faturas");
  revalidatePath("/agenda");
  revalidatePath("/painel");
}

export async function excluirClienteAction(id: string) {
  await excluirCliente(id);
  revalidatePath("/clientes");
  redirect("/clientes");
}
