import "server-only";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";

/**
 * IDENTIFICAÇÃO DE WORKSPACE (MULTI-TENANT)
 * -------------------------------------------------------------------
 * Cada pessoa que testa o app tem um workspace isolado (próprios
 * clientes, contratos, faturas etc.), identificado por um cookie
 * httpOnly gravado no navegador dela. Não existe login/senha ainda —
 * quem quiser testar entra em /entrar com um convite nomeado e de uso
 * único (ver lib/convites.ts e /admin, onde esses convites são gerados)
 * e ganha um workspace novo e vazio.
 *
 * Isso só importa de verdade quando o Firestore está configurado (ver
 * lib/firebaseAdmin.ts). Sem Firestore configurado, lib/mockStore.ts
 * ignora tudo isso e continua servindo o único workspace de demonstração
 * em memória, como sempre funcionou — pensado pra não quebrar o
 * `npm run dev` de quem ainda não configurou o Firebase.
 */

const TENANT_COOKIE = "freela_tenant";
const UM_ANO_EM_SEGUNDOS = 60 * 60 * 24 * 365;

// Id do workspace de demonstração usado no modo memória (sem Firestore).
// Mantido igual ao PRESTADOR_DEMO.id histórico de lib/mockStore.ts.
export const TENANT_DEMO_ID = "prestador_demo";

export async function getTenantId(): Promise<string | null> {
  const store = await cookies();
  return store.get(TENANT_COOKIE)?.value ?? null;
}

/**
 * Só pode ser chamada dentro de uma Server Action ou Route Handler (onde
 * é permitido gravar cookies) — nunca durante a renderização de uma
 * página. Ver app/entrar/actions.ts.
 */
export async function definirTenantId(tenantId: string): Promise<void> {
  const store = await cookies();
  store.set(TENANT_COOKIE, tenantId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: UM_ANO_EM_SEGUNDOS,
    path: "/",
  });
}

export async function sairDoWorkspace(): Promise<void> {
  const store = await cookies();
  store.delete(TENANT_COOKIE);
}

export function gerarTenantId(): string {
  // O tenantId funciona como credencial de acesso ao workspace (é o que
  // o cookie guarda) — precisa vir do gerador criptográfico, nunca de
  // Math.random(), que é previsível.
  return "t_" + randomBytes(12).toString("hex");
}
