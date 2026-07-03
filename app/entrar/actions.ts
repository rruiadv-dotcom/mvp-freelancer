"use server";

import { redirect } from "next/navigation";
import {
  codigoConviteValido,
  definirTenantId,
  gerarTenantId,
} from "@/lib/tenant";
import { criarWorkspace } from "@/lib/mockStore";
import { firebaseConfigurado } from "@/lib/firebaseAdmin";

/**
 * Cria um workspace novo e vazio para quem digitar um código de convite
 * válido (ver INVITE_CODES no .env) e já entra direto nele. Não existe
 * "senha" nem cadastro — o próprio código de convite é o que autoriza a
 * pessoa a ter um workspace de testes isolado dos demais.
 */
export async function entrarComConviteAction(formData: FormData) {
  const codigo = String(formData.get("codigo") ?? "");

  if (!firebaseConfigurado()) {
    redirect("/entrar?erro=sem_firestore");
  }

  if (!codigoConviteValido(codigo)) {
    redirect("/entrar?erro=codigo_invalido");
  }

  const tenantId = gerarTenantId();
  await criarWorkspace(tenantId);
  await definirTenantId(tenantId);
  redirect("/painel");
}
