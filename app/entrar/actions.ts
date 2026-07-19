"use server";

import { redirect } from "next/navigation";
import { definirTenantId, gerarTenantId } from "@/lib/tenant";
import { criarWorkspace } from "@/lib/mockStore";
import { firebaseConfigurado } from "@/lib/firebaseAdmin";
import { usarConvite } from "@/lib/convites";

/**
 * Cria um workspace novo e vazio para quem digitar um código de convite
 * válido e já entra direto nele. Não existe "senha" nem cadastro — o
 * próprio código de convite é o que autoriza a pessoa a ter um workspace
 * isolado dos demais.
 *
 * Cada convite é nomeado e de USO ÚNICO (ver /admin e lib/convites.ts):
 * uma vez usado, o mesmo código não serve pra criar um segundo workspace.
 * Isso é o que permite ao administrador (você) rastrear quem tem qual
 * workspace, em vez do esquema antigo de um código estático e
 * reutilizável por qualquer um (INVITE_CODES).
 */
export async function entrarComConviteAction(formData: FormData) {
  const codigo = String(formData.get("codigo") ?? "").trim().toUpperCase();

  if (!firebaseConfigurado()) {
    redirect("/entrar?erro=sem_firestore");
  }

  if (!codigo) {
    redirect("/entrar?erro=codigo_invalido");
  }

  // Reivindica o convite ATOMICAMENTE (transação — ver lib/convites.ts)
  // ANTES de criar o workspace: dois envios simultâneos do mesmo código
  // não conseguem mais criar dois workspaces.
  const tenantId = gerarTenantId();
  const erro = await usarConvite(codigo, tenantId);
  if (erro) {
    redirect(`/entrar?erro=${erro}`);
  }

  await criarWorkspace(tenantId);
  await definirTenantId(tenantId);
  redirect("/painel");
}
