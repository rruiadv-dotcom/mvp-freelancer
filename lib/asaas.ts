/**
 * STUB — integração real com a API do Asaas
 * -------------------------------------------------------------------
 * Nenhuma destas funções faz uma chamada de rede de verdade ainda —
 * cada uma documenta exatamente o que vai fazer quando a conta de
 * plataforma no Asaas estiver aprovada (ver plano de negócio, seções
 * 6, 10 e 11, sobre o período de avaliação regulatória).
 *
 * Resumo da arquitetura (repetido aqui para quem só abrir este arquivo):
 *   1. Cada prestador tem uma SUBCONTA Asaas própria (criada uma vez,
 *      no cadastro). O CNPJ da conta "raiz" do app precisa estar
 *      aprovado como plataforma antes disso funcionar.
 *   2. Cobrança e nota fiscal são geradas NA SUBCONTA do prestador —
 *      o dinheiro cai direto para ele, nunca passa pela conta do app.
 *   3. Custo: R$0,49 por NFS-e emitida (absorvido pela mensalidade,
 *      ver seção 11) e R$0,99–1,99 por cobrança Pix paga (repassado
 *      ao prestador, descontado do valor recebido).
 */

interface AsaasCredenciais {
  apiKeyPlataforma: string; // chave da conta "raiz", nunca do prestador
  baseUrl: string; // sandbox: https://sandbox.asaas.com/api/v3 | produção: https://api.asaas.com/v3
}

function credenciais(): AsaasCredenciais {
  const apiKeyPlataforma = process.env.ASAAS_API_KEY;
  if (!apiKeyPlataforma) {
    throw new Error(
      "ASAAS_API_KEY não configurada. Ver .env.example — esta função só " +
        "funciona depois que a conta de plataforma estiver aprovada."
    );
  }
  return {
    apiKeyPlataforma,
    baseUrl: process.env.ASAAS_BASE_URL ?? "https://sandbox.asaas.com/api/v3",
  };
}

/**
 * Passo 1 do onboarding: cria a subconta do prestador.
 * Referência: POST /accounts — https://docs.asaas.com/reference/criar-subconta
 */
export async function criarSubcontaParaPrestador(_dados: {
  nome: string;
  email: string;
  cpfCnpj: string;
  telefone: string;
}): Promise<{ subcontaId: string; apiKeySubconta: string; walletId: string }> {
  credenciais(); // valida que a chave existe antes de seguir
  throw new Error(
    "TODO: chamar POST /accounts na API do Asaas e salvar o retorno " +
      "(id, apiKey, walletId) no documento do prestador no Firestore."
  );
}

/**
 * Passo 2: gera uma cobrança Pix na subconta do prestador, referente a
 * um contrato concluído.
 * Referência: POST /payments — https://docs.asaas.com/reference/criar-nova-cobranca
 */
export async function criarCobrancaPix(_dados: {
  apiKeySubconta: string;
  valor: number;
  descricao: string;
  clienteNome: string;
  clienteCpfCnpj: string;
  vencimento: string; // ISO date
}): Promise<{ cobrancaId: string; pixCopiaECola: string; qrCodeBase64: string }> {
  throw new Error(
    "TODO: chamar POST /payments (billingType: PIX) usando a apiKey da " +
      "SUBCONTA do prestador, não a da plataforma."
  );
}

/**
 * Passo 3: emite a NFS-e vinculada à cobrança, depois de confirmado o
 * pagamento (via webhook — ver rota de webhook sugerida abaixo).
 * Referência: POST /invoices — https://docs.asaas.com/reference/emitir-nota-fiscal
 */
export async function emitirNotaFiscal(_dados: {
  apiKeySubconta: string;
  cobrancaId: string;
  descricaoServico: string;
}): Promise<{ notaFiscalId: string; numeroNfse: string; statusEmissao: string }> {
  throw new Error(
    "TODO: chamar POST /invoices vinculado à cobrança criada em " +
      "criarCobrancaPix(), usando a apiKey da subconta do prestador."
  );
}

/**
 * Webhook — o Asaas chama uma URL sua quando o status de uma cobrança ou
 * nota fiscal muda (pago, nota emitida, nota rejeitada etc.).
 * Em produção isso vira uma rota de verdade, por exemplo:
 *   app/api/webhooks/asaas/route.ts  (Next.js Route Handler)
 * que recebe o POST, valida a origem e atualiza a Fatura correspondente
 * no Firestore (lib/mockStore.ts é substituído pela versão com Firestore
 * quando isso for implementado).
 */
export async function tratarWebhookAsaas(_payload: unknown): Promise<void> {
  throw new Error(
    "TODO: implementar o Route Handler de webhook e validar a origem da " +
      "requisição antes de confiar no payload."
  );
}
