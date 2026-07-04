"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarConvite, revogarConvite } from "@/lib/convites";
import { sairDoAdmin } from "@/lib/adminAuth";

export async function criarConviteAction(formData: FormData) {
  const nomeConvidado = String(formData.get("nomeConvidado") ?? "");
  await criarConvite(nomeConvidado);
  revalidatePath("/admin");
}

export async function revogarConviteAction(id: string) {
  await revogarConvite(id);
  revalidatePath("/admin");
}

export async function sairDoAdminAction() {
  await sairDoAdmin();
  redirect("/admin/entrar");
}
