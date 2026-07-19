import "server-only";
import { randomBytes } from "crypto";
import { getDb, firebaseConfigurado } from "./firebaseAdmin";
import { Convite, Prestador } from "./types";

/**
 * CONVITES RASTREÁVEIS E LISTAGEM DE WORKSPACES — SÓ PARA O /admin
 * ---------------------------------------------------------------------
 * Ao contrário de lib/mockStore.ts (que é escrito por trás da mesma
 * interface pros dois workspaces), este arquivo só faz sentido quando o
 * Firestore está configurado — não existe conceito de "vários convites"
 * ou "vários workspaces" no modo memória (só existe o workspace de
 * demonstração único). Por isso cada função aqui valida
 * firebaseConfigurado() e lança um erro claro se não estiver.
 *
 * Coleções no Firestore (top-level, fora de qualquer workspace):
 *   convites/{id}  — ver tipo Convite em lib/types.ts
 */

function exigirFirestore() {
  if (!firebaseConfigurado()) {
    throw new Error(
      "Convites e workspaces só existem com o Firestore configurado — ver FIREBASE_SERVICE_ACCOUNT_BASE64."
    );
  }
}

// Alfabeto sem caracteres ambíguos (0/O, 1/I/L) — o código é digitado à
// mão. 8 caracteres deste alfabeto ≈ 40 bits de aleatoriedade real
// (crypto), o suficiente pra tornar chute/força bruta impraticável.
const ALFABETO_CONVITE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function gerarCodigoConvite(): string {
  const bytes = randomBytes(8);
  let codigo = "";
  for (let i = 0; i < 8; i++) {
    codigo += ALFABETO_CONVITE[bytes[i] % ALFABETO_CONVITE.length];
  }
  return codigo;
}

export async function criarConvite(nomeConvidado: string): Promise<Convite> {
  exigirFirestore();
  const convite: Convite = {
    id: gerarCodigoConvite(),
    nomeConvidado: nomeConvidado.trim() || "Sem nome",
    criadoEm: new Date().toISOString(),
    revogado: false,
  };
  await getDb().collection("convites").doc(convite.id).set(convite);
  return convite;
}

export async function listarConvites(): Promise<Convite[]> {
  exigirFirestore();
  const snap = await getDb().collection("convites").get();
  const convites = snap.docs.map((d) => d.data() as Convite);
  return convites.sort((a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm));
}

export async function getConvite(id: string): Promise<Convite | undefined> {
  exigirFirestore();
  const snap = await getDb().collection("convites").doc(id).get();
  return snap.exists ? (snap.data() as Convite) : undefined;
}

export async function revogarConvite(id: string): Promise<void> {
  exigirFirestore();
  const convite = await getConvite(id);
  if (!convite) throw new Error("Convite não encontrado");
  await getDb()
    .collection("convites")
    .doc(id)
    .set({ ...convite, revogado: true });
}

// Chamada pelo fluxo de /entrar assim que o workspace novo é criado —
// marca o convite como usado, pra não poder ser reaproveitado por outra
// pessoa, e guarda qual workspace nasceu dele (ver app/entrar/actions.ts).
export async function marcarConviteUsado(id: string, tenantId: string): Promise<void> {
  exigirFirestore();
  const convite = await getConvite(id);
  if (!convite) throw new Error("Convite não encontrado");
  await getDb()
    .collection("convites")
    .doc(id)
    .set({ ...convite, usadoEm: new Date().toISOString(), tenantId });
}

// Erros de negócio do uso de convite — a action de /entrar traduz cada um
// para a mensagem certa na tela (ver app/entrar/actions.ts).
export type ErroUsoConvite =
  | "codigo_invalido"
  | "codigo_revogado"
  | "codigo_usado";

/**
 * "Reivindica" um convite de forma ATÔMICA (transação do Firestore):
 * checar se está disponível e marcá-lo como usado acontecem num passo só.
 * Sem isso, duas pessoas enviando o mesmo código ao mesmo tempo passavam
 * ambas pela checagem (feita antes, fora de transação) e o convite "de
 * uso único" criava dois workspaces.
 */
export async function usarConvite(
  id: string,
  tenantId: string
): Promise<ErroUsoConvite | null> {
  exigirFirestore();
  const ref = getDb().collection("convites").doc(id);
  try {
    await getDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error("codigo_invalido");
      const convite = snap.data() as Convite;
      if (convite.revogado) throw new Error("codigo_revogado");
      if (convite.usadoEm) throw new Error("codigo_usado");
      tx.set(ref, { ...convite, usadoEm: new Date().toISOString(), tenantId });
    });
    return null;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "codigo_invalido" || msg === "codigo_revogado" || msg === "codigo_usado") {
      return msg as ErroUsoConvite;
    }
    throw e;
  }
}

export interface WorkspaceComEstatisticas {
  prestador: Prestador;
  totalClientes: number;
  totalContratos: number;
  totalFaturas: number;
  totalPropostas: number;
}

// Lista todos os workspaces (um por prestador que já entrou com algum
// convite) com contagens rápidas de uso — usa consultas de agregação
// (.count()) em vez de baixar todos os documentos, pra não pesar mesmo
// com muitos workspaces.
export async function listarWorkspacesComEstatisticas(): Promise<WorkspaceComEstatisticas[]> {
  exigirFirestore();
  const db = getDb();
  const snap = await db.collection("prestadores").get();

  return Promise.all(
    snap.docs.map(async (doc) => {
      const prestador = doc.data() as Prestador;
      const [clientes, contratos, faturas, propostas] = await Promise.all([
        doc.ref.collection("clientes").count().get(),
        doc.ref.collection("contratos").count().get(),
        doc.ref.collection("faturas").count().get(),
        doc.ref.collection("propostas").count().get(),
      ]);
      return {
        prestador,
        totalClientes: clientes.data().count,
        totalContratos: contratos.data().count,
        totalFaturas: faturas.data().count,
        totalPropostas: propostas.data().count,
      };
    })
  );
}
