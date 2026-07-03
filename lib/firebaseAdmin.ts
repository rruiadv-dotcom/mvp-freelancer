import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Inicialização real do Firebase Admin SDK (roda só no servidor — nunca
 * no navegador). Usada pela camada de dados (lib/mockStore.ts, quando a
 * migração pro Firestore acontecer) para ler e escrever no Firestore de
 * verdade, um workspace por prestador.
 *
 * Como configurar (ver README.md, seção "Publicar de verdade"):
 *   1. Criar um projeto no console do Firebase (gratuito) e ativar o
 *      Firestore (modo produção).
 *   2. Gerar uma chave de conta de serviço: Configurações do projeto ->
 *      Contas de serviço -> "Gerar nova chave privada". Isso baixa um
 *      arquivo .json.
 *   3. Converter esse arquivo inteiro para uma única linha em base64 e
 *      colar na variável de ambiente FIREBASE_SERVICE_ACCOUNT_BASE64
 *      (no .env.local para testar aqui, e nas variáveis de ambiente do
 *      projeto na Vercel para produção). Uma linha só em base64 evita o
 *      problema clássico de a chave privada ter quebras de linha que se
 *      perdem ao colar em formulários de variável de ambiente.
 *
 *      No PowerShell, com o arquivo baixado na mesma pasta:
 *        [Convert]::ToBase64String((Get-Content ".\nome-do-arquivo.json" -Raw -Encoding UTF8 | ForEach-Object {[System.Text.Encoding]::UTF8.GetBytes($_)}))
 *      (ou simplesmente usar um conversor "arquivo para base64" online,
 *      já que o conteúdo não é segredo enquanto só você tiver o arquivo)
 *
 * Enquanto essa variável não estiver definida, qualquer código que tentar
 * usar getDb() vai lançar um erro claro em vez de falhar de forma
 * silenciosa ou confusa.
 */

function carregarCredencial() {
  const base64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  if (!base64) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_BASE64 não configurada — ver instruções em lib/firebaseAdmin.ts e no README."
    );
  }
  const json = Buffer.from(base64, "base64").toString("utf-8");
  return JSON.parse(json);
}

let appInstance: App | undefined;

function obterApp(): App {
  if (appInstance) return appInstance;
  const existentes = getApps();
  if (existentes.length > 0) {
    appInstance = existentes[0];
    return appInstance;
  }
  appInstance = initializeApp({
    credential: cert(carregarCredencial()),
  });
  return appInstance;
}

let dbInstance: Firestore | undefined;

export function getDb(): Firestore {
  if (!dbInstance) {
    dbInstance = getFirestore(obterApp());
    // Muitos campos do produto são opcionais (ex.: Contrato.dataAgendada,
    // Proposta.contratoGeradoId) e chegam como `undefined` até serem
    // preenchidos. Por padrão o Firestore rejeita gravar `undefined` num
    // campo — em vez de filtrar isso manualmente em cada lib/mockStore.ts,
    // é mais seguro pedir pro próprio SDK ignorar esses campos na gravação
    // (equivalente a nunca gravar aquele campo, o que já é o comportamento
    // esperado). Precisa ser chamado antes de qualquer leitura/escrita.
    dbInstance.settings({ ignoreUndefinedProperties: true });
  }
  return dbInstance;
}

export function firebaseConfigurado(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64);
}

/**
 * Nota sobre índices do Firestore (importante na primeira vez que for
 * testar em produção):
 *
 * lib/mockStore.ts faz algumas buscas "collection group" — isto é, que
 * varrem a subcoleção de TODOS os workspaces de uma vez (ex.: achar o
 * contrato certo a partir do token que está no link público de
 * assinatura, sem saber de qual prestador ele é). Consultas assim exigem
 * um índice habilitado no "escopo de grupo de coleção" para o campo
 * filtrado (linkAssinaturaToken, linkPropostaToken, id).
 *
 * Na prática, você não precisa criar nada na mão com antecedência: na
 * primeira vez que uma dessas buscas rodar sem o índice existir, o
 * Firestore recusa a consulta e o erro traz um link pronto para criar
 * exatamente aquele índice com um clique, no console do Firebase. Depois
 * de criado (leva 1–2 minutos para ficar pronto), a busca passa a
 * funcionar normalmente.
 */
