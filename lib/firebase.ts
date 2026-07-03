/**
 * STUB — integração real com Firebase (Firestore + Authentication)
 * -------------------------------------------------------------------
 * Este arquivo ainda não é usado por nenhuma página (elas leem de
 * lib/mockStore.ts). Quando for a hora de conectar o Firebase de
 * verdade, o plano é:
 *
 *   1) `npm install firebase`
 *   2) Criar um projeto no console do Firebase e ativar Firestore + Auth
 *   3) Preencher as variáveis de ambiente abaixo (ver .env.example)
 *   4) Reescrever lib/mockStore.ts para chamar as funções deste arquivo
 *      em vez dos arrays em memória — as páginas não precisam mudar,
 *      porque todas chamam mockStore.ts, nunca o Firestore diretamente.
 *
 * Coleções sugeridas (uma por tipo de dado em lib/types.ts):
 *   prestadores/{prestadorId}
 *   prestadores/{prestadorId}/clientes/{clienteId}
 *   prestadores/{prestadorId}/contratos/{contratoId}
 *   prestadores/{prestadorId}/faturas/{faturaId}
 *
 * Regras de segurança do Firestore (rascunho, revisar antes de usar):
 *   - um prestador só pode ler/escrever os próprios documentos
 *     (auth.uid == prestadorId)
 *   - a página pública /assinar/[token] precisa de uma Cloud Function
 *     (ou de uma regra específica) para permitir a um visitante SEM
 *     login gravar apenas o campo "assinatura" de um contrato que
 *     bata com o token — nunca abrir leitura/escrita geral para
 *     visitantes anônimos.
 */

// Exemplo de como ficaria a inicialização (comentado até a integração
// ser feita de verdade):
//
// import { initializeApp, getApps } from "firebase/app";
// import { getFirestore } from "firebase/firestore";
// import { getAuth } from "firebase/auth";
//
// const firebaseConfig = {
//   apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
//   authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
//   projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
//   storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
//   appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
// };
//
// export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
// export const db = getFirestore(app);
// export const auth = getAuth(app);

export {};
