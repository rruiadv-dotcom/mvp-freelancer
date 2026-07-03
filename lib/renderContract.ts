import { getTemplateById } from "./contractTemplates";

export interface DadosRenderContrato {
  templateId: string;
  prestadorNome: string;
  prestadorDoc: string;
  clienteNome: string;
  clienteDoc: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
}

// Conversor simples de número para extenso (cobre a faixa de valor comum
// para freelancers; para produção, trocar por uma lib como "extenso").
export function valorPorExtensoSimples(valor: number): string {
  try {
    const formatado = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
    return `${formatado} por extenso — gerar com uma lib dedicada (ex.: "extenso") antes de produção`;
  } catch {
    return "";
  }
}

export function renderContractText(dados: DadosRenderContrato): string {
  const template = getTemplateById(dados.templateId);
  if (!template) {
    throw new Error(`Template de contrato não encontrado: ${dados.templateId}`);
  }

  const dataHoje = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return template.corpo
    .replaceAll("{{prestador_nome}}", dados.prestadorNome)
    .replaceAll("{{prestador_doc}}", dados.prestadorDoc)
    .replaceAll("{{cliente_nome}}", dados.clienteNome)
    .replaceAll("{{cliente_doc}}", dados.clienteDoc)
    .replaceAll("{{escopo}}", dados.escopo)
    .replaceAll(
      "{{valor}}",
      dados.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
    )
    .replaceAll("{{valor_extenso}}", valorPorExtensoSimples(dados.valor))
    .replaceAll("{{prazo_dias}}", String(dados.prazoDias))
    .replaceAll("{{forma_pagamento}}", dados.formaPagamento)
    .replaceAll("{{data_hoje}}", dataHoje);
}
