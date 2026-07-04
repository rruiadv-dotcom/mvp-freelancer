import "server-only";
import { cookies } from "next/headers";
import { createHash } from "crypto";

/**
 * ACESSO AO /admin — SÓ PARA VOCÊ
 * ---------------------------------------------------------------------
 * Não existe um sistema de contas/login no app ainda, então o /admin é
 * protegido do jeito mais simples possível: uma senha única, guardada na
 * variável de ambiente ADMIN_PASSWORD (defina isso na Vercel, do mesmo
 * jeito que FIREBASE_SERVICE_ACCOUNT_BASE64 — ver README). Sem essa
 * variável configurada, o /admin fica completamente bloqueado (fecha por
 * padrão, nunca abre cadastro por engano).
 *
 * O cookie de sessão guarda um hash da senha (nunca a senha em si) — dá
 * pra validar sem precisar de um banco de sessões separado. É uma
 * proteção adequada pro estágio atual do produto (só você usa o /admin),
 * mas não substitui um sistema de autenticação de verdade se um dia mais
 * de uma pessoa precisar de acesso administrador.
 */

const ADMIN_COOKIE = "freela_admin";
const UM_DIA_EM_SEGUNDOS = 60 * 60 * 24;

function hash(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

export function adminConfigurado(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function senhaAdminValida(tentativa: string): boolean {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) return false;
  return tentativa === senha;
}

export async function definirSessaoAdmin(): Promise<void> {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) return;
  const store = await cookies();
  store.set(ADMIN_COOKIE, hash(senha), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: UM_DIA_EM_SEGUNDOS,
    path: "/admin",
  });
}

export async function sessaoAdminValida(): Promise<boolean> {
  const senha = process.env.ADMIN_PASSWORD;
  if (!senha) return false;
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === hash(senha);
}

export async function sairDoAdmin(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
