"use server";

import { redirect } from "next/navigation";
import { adminConfigurado, senhaAdminValida, definirSessaoAdmin } from "@/lib/adminAuth";

export async function entrarComoAdminAction(formData: FormData) {
  const senha = String(formData.get("senha") ?? "");

  if (!adminConfigurado()) {
    redirect("/admin/entrar?erro=nao_configurado");
  }
  if (!senhaAdminValida(senha)) {
    redirect("/admin/entrar?erro=senha_invalida");
  }

  await definirSessaoAdmin();
  redirect("/admin");
}
