import { CategoriaServico } from "./types";

/**
 * MODELOS DE CONTRATO — RASCUNHO PARA REVISÃO JURÍDICA
 * ------------------------------------------------------
 * Estes textos são um ponto de partida funcional para o MVP, não uma
 * minuta pronta para uso em produção. Conforme o plano de negócio
 * (seção 6), a validação jurídica final deve ser feita pelo Rodrigo
 * antes de qualquer contrato real ser gerado para um usuário.
 *
 * Placeholders disponíveis (substituídos em lib/renderContract.ts):
 *   {{prestador_nome}}   {{prestador_doc_clausula}}
 *   {{cliente_nome}}     {{cliente_doc_clausula}}
 *   {{escopo}}           {{valor}}          {{valor_extenso}}
 *   {{prazo_dias}}       {{forma_pagamento}} {{data_hoje}}
 *   {{detalhes_bloco}}
 *
 * *_doc_clausula já vem com ", portador(a) do documento X" incluso (ou
 * string vazia se o documento não foi informado) — não colocar vírgula
 * ou "portador(a)" direto no corpo do template, senão duplica ou fica
 * com pontuação solta quando o campo estiver vazio.
 *
 * {{detalhes_bloco}} vem do questionário de personalização (ver
 * lib/questionarioContrato.ts) — some sozinho (fica só uma linha em
 * branco) quando o prestador não respondeu nenhuma pergunta extra.
 */

export interface ContractTemplate {
  id: string;
  categoria: CategoriaServico;
  nome: string;
  descricaoCurta: string;
  corpo: string;
}

const CLAUSULAS_PADRAO = `
CLÁUSULA 4ª — OBRIGAÇÕES DO PRESTADOR
O PRESTADOR se compromete a executar o serviço descrito na Cláusula 1ª com
zelo, diligência e dentro do prazo acordado, comunicando ao CONTRATANTE
qualquer fator que possa atrasar ou impedir a entrega.

CLÁUSULA 5ª — OBRIGAÇÕES DO CONTRATANTE
O CONTRATANTE se compromete a fornecer as informações e materiais
necessários à execução do serviço em tempo hábil, e a efetuar o pagamento
na forma e prazo acordados na Cláusula 3ª.

CLÁUSULA 6ª — RESCISÃO
Este contrato poderá ser rescindido por qualquer das partes mediante aviso
prévio por escrito de 7 (sete) dias, ressalvado o pagamento proporcional
pelos serviços já executados até a data da rescisão.

CLÁUSULA 7ª — FORO
Fica eleito o foro da comarca do domicílio do CONTRATANTE para dirimir
quaisquer dúvidas oriundas deste contrato, com renúncia a qualquer outro,
por mais privilegiado que seja.

E por estarem assim justas e contratadas, as partes assinam o presente
instrumento eletronicamente, nos termos da Lei 14.063/2020 e da Medida
Provisória 2.200-2/2001.

{{data_hoje}}
`;

function cabecalho(objetoResumo: string) {
  return `CONTRATO DE PRESTAÇÃO DE SERVIÇOS — ${objetoResumo.toUpperCase()}

CONTRATANTE: {{cliente_nome}}{{cliente_doc_clausula}}.
PRESTADOR(A): {{prestador_nome}}{{prestador_doc_clausula}}.

CLÁUSULA 1ª — OBJETO
O presente contrato tem como objeto a prestação, pelo PRESTADOR ao
CONTRATANTE, do seguinte serviço: {{escopo}}
{{detalhes_bloco}}
CLÁUSULA 2ª — PRAZO
O serviço descrito na Cláusula 1ª será executado no prazo de {{prazo_dias}}
dias corridos, contados a partir da assinatura deste contrato.

CLÁUSULA 3ª — VALOR E FORMA DE PAGAMENTO
Pela prestação do serviço, o CONTRATANTE pagará ao PRESTADOR o valor total
de R$ {{valor}} ({{valor_extenso}}), da seguinte forma: {{forma_pagamento}}.`;
}

export const CONTRACT_TEMPLATES: ContractTemplate[] = [
  {
    id: "jardinagem",
    categoria: "jardinagem",
    nome: "Jardinagem / paisagismo",
    descricaoCurta: "Manutenção de jardim, poda, paisagismo, grama, irrigação ou horta.",
    corpo: cabecalho("serviços de jardinagem e paisagismo") + CLAUSULAS_PADRAO,
  },
  {
    id: "design",
    categoria: "design",
    nome: "Design gráfico / identidade visual",
    descricaoCurta: "Criação de logotipo, identidade visual, peças gráficas ou material de marca.",
    corpo: cabecalho("serviços de design") + CLAUSULAS_PADRAO,
  },
  {
    id: "consultoria",
    categoria: "consultoria",
    nome: "Consultoria",
    descricaoCurta: "Prestação de serviços de consultoria e diagnóstico em uma área específica.",
    corpo: cabecalho("serviços de consultoria") + CLAUSULAS_PADRAO,
  },
  {
    id: "desenvolvimento",
    categoria: "desenvolvimento",
    nome: "Desenvolvimento / programação",
    descricaoCurta: "Desenvolvimento de site, aplicativo, automação ou sistema sob demanda.",
    corpo: cabecalho("desenvolvimento de software") + CLAUSULAS_PADRAO,
  },
  {
    id: "marketing",
    categoria: "marketing",
    nome: "Marketing / gestão de redes sociais",
    descricaoCurta: "Gestão de redes sociais, campanhas ou produção de conteúdo.",
    corpo: cabecalho("serviços de marketing") + CLAUSULAS_PADRAO,
  },
  {
    id: "aulas_particulares",
    categoria: "aulas_particulares",
    nome: "Aulas particulares",
    descricaoCurta: "Aulas particulares presenciais ou online, avulsas ou em pacote.",
    corpo: cabecalho("aulas particulares") + CLAUSULAS_PADRAO,
  },
];

export function getTemplateById(id: string): ContractTemplate | undefined {
  return CONTRACT_TEMPLATES.find((t) => t.id === id);
}
