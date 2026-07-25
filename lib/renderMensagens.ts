import { Contrato, Prestador, Proposta } from "./types";
import { formatDataLonga } from "./agendaUtil";

/**
 * Mensagens em tom de conversa (como o prestador falaria no WhatsApp),
 * separadas de propósito do texto formal do contrato
 * (lib/renderContract.ts). O "juridiquês" só aparece dentro do contrato em
 * si — o que circula no WhatsApp precisa soar como uma pessoa falando com
 * outra, não como um documento.
 */

export function formatBRLSimples(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

export function mensagemOrcamento(
  proposta: Pick<
    Proposta,
    "clienteNome" | "titulo" | "escopo" | "valor" | "dataAgendada" | "horaAgendada"
  >,
  prestador: Pick<Prestador, "nome">,
  linkCompleto: string
): string {
  const quando = proposta.dataAgendada
    ? `${formatDataLonga(proposta.dataAgendada)}${
        proposta.horaAgendada ? ` às ${proposta.horaAgendada}` : ""
      }`
    : "A combinar";
  return `Oi, ${proposta.clienteNome}! Aqui está o orçamento para "${proposta.titulo}":

${proposta.escopo}

Valor: ${formatBRLSimples(proposta.valor)}
Quando: ${quando}

Dá uma olhada e me diz se pode fechar: ${linkCompleto}

— ${prestador.nome}`;
}

export function mensagemContratoPronto(
  contrato: Pick<Contrato, "clienteNome" | "titulo">,
  linkCompleto: string
): string {
  return `Oi, ${contrato.clienteNome}! Seu contrato de "${contrato.titulo}" já está pronto. É só abrir o link e assinar, leva menos de 1 minuto: ${linkCompleto}`;
}

export function mensagemCopiaContrato(
  contrato: Pick<Contrato, "clienteNome" | "titulo">
): string {
  return `Oi, ${contrato.clienteNome}! Segue a cópia do contrato assinado de "${contrato.titulo}", com o registro da assinatura. Vou anexar o arquivo aqui em seguida.`;
}

export function mensagemServicoConcluido(
  contrato: Pick<Contrato, "clienteNome" | "titulo">
): string {
  return `Oi, ${contrato.clienteNome}! Passando para avisar que terminei o serviço de "${contrato.titulo}". Qualquer coisa, é só chamar!`;
}

export function mensagemLembreteCompromisso(item: {
  titulo: string;
  data: string;
  hora?: string;
  clienteNome?: string;
}): string {
  const quando = formatDataLonga(item.data) + (item.hora ? ` às ${item.hora}` : "");
  const saudacao = item.clienteNome ? `Oi, ${item.clienteNome}!` : "Oi!";
  return `${saudacao} Passando para lembrar: "${item.titulo}", ${quando}. Confirma que está de pé?`;
}

export function mensagemRecibo(dados: {
  clienteNome: string;
  titulo: string;
  valor: number;
}): string {
  return `Oi, ${dados.clienteNome}! Segue o recibo do pagamento de "${dados.titulo}" (${formatBRLSimples(
    dados.valor
  )}). Vou anexar o arquivo aqui em seguida.`;
}

export function mensagemCobrarPagamento(
  contrato: Pick<Contrato, "clienteNome" | "titulo" | "valor">
): string {
  return `Oi, ${contrato.clienteNome}! Tudo bem? Passando para lembrar do pagamento combinado (${formatBRLSimples(
    contrato.valor
  )}) pelo serviço de "${contrato.titulo}". Consegue verificar aí?`;
}
