import "server-only";
import { Contrato, Fatura, Proposta } from "./types";

/**
 * "PRECISA DE VOCÊ" — o que está parado esperando uma ação do prestador.
 *
 * O app inteiro depende de o prestador abrir e conferir: o cliente aceita
 * um orçamento ou assina um contrato, o dado muda, e nada avisa (lembretes
 * automáticos ainda são um stub — ver lib/notificacoes.ts). Esta lista
 * resolve o essencial sem infraestrutura nova: em vez de contadores
 * passivos, o painel abre com os itens que travaram e o próximo passo de
 * cada um.
 *
 * Ordem: primeiro o que envolve dinheiro, depois o que trava o fluxo de
 * trabalho, por último o que é só espera.
 */

export type UrgenciaPendencia = "alta" | "media" | "baixa";

export interface Pendencia {
  chave: string;
  titulo: string;
  detalhe: string;
  acao: string;
  href: string;
  urgencia: UrgenciaPendencia;
  // Mudou nas últimas 48h — provavelmente é novidade desde a última vez
  // que a pessoa abriu o app.
  novo: boolean;
}

const DOIS_DIAS = 48 * 60 * 60 * 1000;

function ehRecente(iso?: string): boolean {
  if (!iso) return false;
  const t = +new Date(iso);
  return Number.isFinite(t) && Date.now() - t < DOIS_DIAS;
}

function formatBRL(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

export function montarPendencias(dados: {
  contratos: Contrato[];
  propostas: Proposta[];
  faturas: Fatura[];
}): Pendencia[] {
  const { contratos, propostas, faturas } = dados;
  const pendencias: Pendencia[] = [];

  // 1. Dinheiro: faturas vencidas e ainda não recebidas.
  for (const f of faturas.filter((x) => x.status === "atrasada")) {
    pendencias.push({
      chave: `fat_${f.id}`,
      titulo: `${f.clienteNome} — ${formatBRL(f.valor)} em atraso`,
      detalhe: "A cobrança venceu e ainda não foi recebida.",
      acao: "Ver faturas",
      href: "/faturas?status=atrasada",
      urgencia: "alta",
      novo: false,
    });
  }

  // 2. Serviço entregue e assinado, mas sem fatura: falta concluir para
  //    cobrar (é o passo que gera a fatura e o recibo).
  for (const c of contratos.filter((x) => x.status === "assinado")) {
    pendencias.push({
      chave: `ctr_${c.id}`,
      titulo: `${c.titulo} — assinado, falta concluir`,
      detalhe: `Concluir gera a cobrança de ${formatBRL(c.valor)} para ${c.clienteNome}.`,
      acao: "Abrir contrato",
      href: `/contratos/${c.id}`,
      urgencia: "alta",
      novo: ehRecente(c.assinatura?.dataHoraISO),
    });
  }

  // 3. Cliente aceitou o orçamento e o contrato ainda não foi gerado.
  for (const p of propostas.filter((x) => x.status === "aceita" && !x.contratoGeradoId)) {
    pendencias.push({
      chave: `prop_${p.id}`,
      titulo: `${p.clienteNome} aceitou "${p.titulo}"`,
      detalhe: "Gere o contrato para mandar o cliente assinar.",
      acao: "Gerar contrato",
      href: `/propostas/${p.id}`,
      urgencia: "alta",
      novo: ehRecente(p.atualizadoEm),
    });
  }

  // 4. Contrato pronto mas ainda em rascunho — o cliente nem recebeu.
  for (const c of contratos.filter((x) => x.status === "rascunho")) {
    pendencias.push({
      chave: `rasc_${c.id}`,
      titulo: `${c.titulo} — ainda em rascunho`,
      detalhe: `${c.clienteNome} ainda não recebeu este contrato para assinar.`,
      acao: "Enviar para assinatura",
      href: `/contratos/${c.id}`,
      urgencia: "media",
      novo: false,
    });
  }

  // 5. Espera: já está com o cliente, nada a fazer além de lembrar.
  for (const c of contratos.filter((x) => x.status === "aguardando_assinatura")) {
    pendencias.push({
      chave: `aguard_${c.id}`,
      titulo: `${c.titulo} — esperando ${c.clienteNome} assinar`,
      detalhe: "Se estiver demorando, dá para reenviar o link pelo WhatsApp.",
      acao: "Reenviar link",
      href: `/contratos/${c.id}`,
      urgencia: "baixa",
      novo: false,
    });
  }

  const ordem: Record<UrgenciaPendencia, number> = { alta: 0, media: 1, baixa: 2 };
  return pendencias.sort((a, b) => {
    if (a.urgencia !== b.urgencia) return ordem[a.urgencia] - ordem[b.urgencia];
    return Number(b.novo) - Number(a.novo);
  });
}
