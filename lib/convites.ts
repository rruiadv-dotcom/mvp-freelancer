import "server-only";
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

function gerarCodigoConvite(): string {
  // Código curto, fácil de digitar/colar — não precisa ser super longo
  // porque não é um segredo de acesso a dados sensíveis, só o "ingresso"
  // pra criar um workspace novo e vazio.
  return Math.random().toString(36).slice(2, 8).toUpperCase();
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
