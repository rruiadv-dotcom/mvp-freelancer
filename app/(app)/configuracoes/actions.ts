"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sairDoWorkspace } from "@/lib/tenant";
import { atualizarPrestador } from "@/lib/mockStore";

export async function sairDoWorkspaceAction() {
  await sairDoWorkspace();
  redirect("/entrar");
}

// Salva os dados cadastrais do prestador (ver formulário em page.tsx).
// Esses campos alimentam diretamente o texto dos contratos e dos
// recibos — ver lib/renderContract.ts e
// app/(app)/faturas/[id]/recibo/page.tsx.
export async function atualizarPrestadorAction(formData: FormData) {
  await atualizarPrestador({
    nome: String(formData.get("nome") ?? ""),
    cpf: String(formData.get("cpf") ?? ""),
    cnpjMei: String(formData.get("cnpjMei") ?? ""),
    email: String(formData.get("email") ?? ""),
    telefone: String(formData.get("telefone") ?? ""),
    cidade: String(formData.get("cidade") ?? ""),
    uf: String(formData.get("uf") ?? ""),
  });
  revalidatePath("/configuracoes");
}
