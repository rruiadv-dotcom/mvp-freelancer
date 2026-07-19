"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarConvite, revogarConvite } from "@/lib/convites";
import { sairDoAdmin, sessaoAdminValida } from "@/lib/adminAuth";

// Server Actions são endpoints HTTP próprios — o layout protege só a
// RENDERIZAÇÃO da página, então cada action refaz a checagem de sessão.
async function exigirAdmin(): Promise<void> {
  if (!(await sessaoAdminValida())) {
    throw new Error("Não autorizado — faça login em /admin/entrar.");
  }
}

export async function criarConviteAction(formData: FormData) {
  await exigirAdmin();
  const nomeConvidado = String(formData.get("nomeConvidado") ?? "");
  await criarConvite(nomeConvidado);
  revalidatePath("/admin");
}

export async function revogarConviteAction(id: string) {
  await exigirAdmin();
  await revogarConvite(id);
  revalidatePath("/admin");
}

export async function sairDoAdminAction() {
  await sairDoAdmin();
  redirect("/admin/entrar");
}
