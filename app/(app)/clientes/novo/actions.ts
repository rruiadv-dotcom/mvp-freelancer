"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarCliente } from "@/lib/mockStore";

export async function criarClienteAction(formData: FormData) {
  await criarCliente({
    nome: String(formData.get("nome")),
    documento: String(formData.get("documento")),
    email: String(formData.get("email")),
    telefone: String(formData.get("telefone") || ""),
  });
  revalidatePath("/clientes");
  redirect("/clientes");
}
