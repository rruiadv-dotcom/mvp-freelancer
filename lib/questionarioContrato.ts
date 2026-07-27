import { CategoriaServico } from "./types";

/**
 * QUESTIONÁRIO DE PERSONALIZAÇÃO DO CONTRATO
 * ---------------------------------------------------------------------
 * Cada categoria de serviço tem um pequeno conjunto de perguntas extras
 * (além do campo livre "Escopo do serviço"). As respostas viram um bloco
 * de texto que entra no contrato logo após a Cláusula 1ª — OBJETO (ver
 * {{detalhes_bloco}} em lib/contractTemplates.ts e lib/renderContract.ts),
 * deixando o documento mais específico e menos genérico sem precisar de
 * um motor de regras complexo. Nenhuma pergunta é obrigatória: o que não
 * for respondido simplesmente não aparece no contrato. E como isso é
 * salvo em Contrato.respostasQuestionario, dá pra editar as respostas
 * enquanto o contrato ainda estiver em rascunho (ver EditarContrato.tsx),
 * antes de enviar para assinatura.
 */

export interface PerguntaQuestionario {
  chave: string;
  pergunta: string;
  placeholder?: string;
}

/**
 * CAMADA 1 — perguntas que valem para qualquer serviço. Ficam separadas
 * das específicas para que criar uma categoria nova não exija reescrever
 * o questionário inteiro do zero (era o que acontecia antes: cada
 * categoria tinha uma lista isolada e nada em comum).
 */
export const PERGUNTAS_COMUNS: PerguntaQuestionario[] = [
  {
    chave: "ondeSeraFeito",
    pergunta: "Onde o serviço será feito?",
    placeholder: "Ex.: no endereço do cliente, no meu ateliê, online",
  },
  {
    chave: "oQueNaoEstaIncluido",
    pergunta: "O que NÃO está incluído no valor?",
    placeholder: "Ex.: material, deslocamento fora da cidade",
  },
  {
    chave: "materiaisPorContaDe",
    pergunta: "Material e insumos ficam por conta de quem?",
    placeholder: "Ex.: por conta do prestador",
  },
  {
    chave: "garantia",
    pergunta: "Tem garantia? De quanto tempo?",
    placeholder: "Ex.: 90 dias para o serviço executado",
  },
];

/** CAMADA 2 — perguntas específicas de cada categoria. */
export const PERGUNTAS_POR_CATEGORIA: Record<CategoriaServico, PerguntaQuestionario[]> = {
  jardinagem: [
    { chave: "areaAproximada", pergunta: "Tamanho aproximado da área", placeholder: "Ex.: 200 m²" },
    {
      chave: "servicosIncluidos",
      pergunta: "Quais serviços estão incluídos?",
      placeholder: "Ex.: poda, corte de grama, irrigação",
    },
    {
      chave: "frequencia",
      pergunta: "É um serviço único ou recorrente?",
      placeholder: "Ex.: único, ou mensal, quinzenal...",
    },
  ],
  design: [
    {
      chave: "entregaveis",
      pergunta: "Quais peças/arquivos serão entregues?",
      placeholder: "Ex.: logotipo em 3 versões, manual de marca",
    },
    { chave: "numeroRevisoes", pergunta: "Quantas rodadas de revisão estão incluídas?", placeholder: "Ex.: 2 rodadas" },
    {
      chave: "formatosArquivo",
      pergunta: "Em quais formatos os arquivos finais serão entregues?",
      placeholder: "Ex.: PNG, SVG, PDF",
    },
    {
      chave: "usoComercial",
      pergunta: "O material poderá ser usado comercialmente sem restrição?",
      placeholder: "Ex.: sim, uso comercial livre",
    },
  ],
  consultoria: [
    { chave: "formato", pergunta: "A consultoria será remota, presencial ou híbrida?", placeholder: "Ex.: remota" },
    { chave: "cargaHoraria", pergunta: "Quantas horas ou sessões estão previstas?", placeholder: "Ex.: 4 sessões de 1h" },
    {
      chave: "entregavel",
      pergunta: "Haverá algum relatório ou material final entregue?",
      placeholder: "Ex.: relatório em PDF ao final",
    },
  ],
  desenvolvimento: [
    {
      chave: "escopoTecnico",
      pergunta: "Quais funcionalidades/telas fazem parte do escopo?",
      placeholder: "Ex.: login, cadastro, painel administrativo",
    },
    {
      chave: "tecnologias",
      pergunta: "Alguma tecnologia/stack específica foi combinada?",
      placeholder: "Ex.: WordPress, React, etc.",
    },
    {
      chave: "hospedagemDominio",
      pergunta: "Hospedagem e domínio ficam por conta de quem?",
      placeholder: "Ex.: por conta do contratante",
    },
    {
      chave: "suportePosEntrega",
      pergunta: "Haverá suporte/manutenção após a entrega? Por quanto tempo?",
      placeholder: "Ex.: 30 dias de ajustes inclusos",
    },
  ],
  marketing: [
    { chave: "canais", pergunta: "Quais canais/redes serão trabalhados?", placeholder: "Ex.: Instagram e TikTok" },
    {
      chave: "quantidadeConteudos",
      pergunta: "Quantas postagens/artes por mês estão incluídas?",
      placeholder: "Ex.: 12 posts por mês",
    },
    {
      chave: "verbaAnuncios",
      pergunta: "A verba de anúncios (impulsionamento) está incluída no valor ou é à parte?",
      placeholder: "Ex.: à parte, por conta do contratante",
    },
  ],
  aulas_particulares: [
    { chave: "materia", pergunta: "Qual matéria/assunto será trabalhado?", placeholder: "Ex.: Matemática, 9º ano" },
    {
      chave: "cargaHoraria",
      pergunta: "Quantas aulas ou quantas horas estão previstas?",
      placeholder: "Ex.: 8 aulas de 1h",
    },
    { chave: "local", pergunta: "As aulas serão presenciais, online, ou ambos?", placeholder: "Ex.: online" },
    {
      chave: "material",
      pergunta: "Material didático está incluso ou é por conta do aluno?",
      placeholder: "Ex.: incluso no valor",
    },
  ],
  obras_reformas: [
    {
      chave: "comodosArea",
      pergunta: "Quais cômodos ou que área serão trabalhados?",
      placeholder: "Ex.: cozinha e banheiro, cerca de 30 m²",
    },
    {
      chave: "etapas",
      pergunta: "Quais etapas fazem parte do serviço?",
      placeholder: "Ex.: quebra, hidráulica, assentamento e rejunte",
    },
    {
      chave: "entulho",
      pergunta: "A retirada de entulho está incluída?",
      placeholder: "Ex.: sim, com uma caçamba",
    },
    {
      chave: "horarioTrabalho",
      pergunta: "Em que dias e horários a obra será feita?",
      placeholder: "Ex.: de segunda a sexta, das 8h às 17h",
    },
  ],
  assistencia_tecnica: [
    {
      chave: "equipamento",
      pergunta: "Qual equipamento será atendido (marca e modelo)?",
      placeholder: "Ex.: geladeira Brastemp BRM44",
    },
    {
      chave: "problemaRelatado",
      pergunta: "Qual o problema relatado pelo cliente?",
      placeholder: "Ex.: não gela e faz barulho",
    },
    {
      chave: "pecasInclusas",
      pergunta: "As peças de reposição estão incluídas no valor?",
      placeholder: "Ex.: não, cobradas à parte mediante aprovação",
    },
    {
      chave: "localAtendimento",
      pergunta: "O atendimento é no local ou o equipamento vai para a oficina?",
      placeholder: "Ex.: retirada e devolução inclusas",
    },
  ],
  limpeza_domestica: [
    {
      chave: "tipoLimpeza",
      pergunta: "Que tipo de limpeza é?",
      placeholder: "Ex.: faxina pesada, pós-obra, manutenção semanal",
    },
    {
      chave: "tamanhoImovel",
      pergunta: "Tamanho do imóvel (cômodos, banheiros, andares)?",
      placeholder: "Ex.: 3 quartos, 2 banheiros, 1 andar",
    },
    {
      chave: "produtosEquipamentos",
      pergunta: "Produtos e equipamentos são de quem?",
      placeholder: "Ex.: fornecidos pelo contratante",
    },
    {
      chave: "frequencia",
      pergunta: "É um serviço único ou recorrente?",
      placeholder: "Ex.: toda semana, às terças",
    },
  ],
  beleza_estetica: [
    {
      chave: "procedimentos",
      pergunta: "Quais procedimentos estão incluídos?",
      placeholder: "Ex.: corte, escova e hidratação",
    },
    {
      chave: "duracaoSessao",
      pergunta: "Duração aproximada e quantidade de sessões",
      placeholder: "Ex.: 2h por sessão, pacote de 4",
    },
    {
      chave: "localAtendimentoBeleza",
      pergunta: "O atendimento é no salão ou a domicílio?",
      placeholder: "Ex.: a domicílio, dentro da cidade",
    },
    {
      chave: "politicaRemarcacao",
      pergunta: "Qual a regra para desmarcar ou remarcar?",
      placeholder: "Ex.: avisar com 24h de antecedência",
    },
  ],
  fotografia_eventos: [
    {
      chave: "tipoEvento",
      pergunta: "Qual o tipo e o local do evento?",
      placeholder: "Ex.: casamento, chácara em Itu",
    },
    {
      chave: "horasCobertura",
      pergunta: "Quantas horas de cobertura estão incluídas?",
      placeholder: "Ex.: 6 horas corridas",
    },
    {
      chave: "entregaMaterial",
      pergunta: "O que será entregue e em quanto tempo?",
      placeholder: "Ex.: 300 fotos tratadas em até 30 dias",
    },
    {
      chave: "direitoImagem",
      pergunta: "O prestador pode usar o material no portfólio?",
      placeholder: "Ex.: sim, exceto fotos com crianças",
    },
  ],
  transporte_fretes: [
    {
      chave: "origemDestino",
      pergunta: "Origem e destino",
      placeholder: "Ex.: da Vila Mariana para Guarulhos",
    },
    {
      chave: "oQueSeraTransportado",
      pergunta: "O que será transportado (volume e peso aproximados)?",
      placeholder: "Ex.: mudança de apartamento de 2 quartos",
    },
    {
      chave: "ajudantes",
      pergunta: "Carga e descarga incluem ajudantes?",
      placeholder: "Ex.: sim, 2 ajudantes inclusos",
    },
    {
      chave: "seguroCarga",
      pergunta: "Há seguro ou limite de responsabilidade pela carga?",
      placeholder: "Ex.: cobertura até R$ 5.000",
    },
  ],
  saude_bem_estar: [
    {
      chave: "tipoAtendimento",
      pergunta: "Qual o tipo de atendimento?",
      placeholder: "Ex.: personal training, 3x por semana",
    },
    {
      chave: "quantidadeSessoes",
      pergunta: "Quantas sessões e com que duração?",
      placeholder: "Ex.: 12 sessões de 50 minutos",
    },
    {
      chave: "localAtendimentoSaude",
      pergunta: "Onde acontece o atendimento?",
      placeholder: "Ex.: na academia do cliente",
    },
    {
      chave: "avaliacaoInicial",
      pergunta: "Há avaliação inicial ou plano individual incluído?",
      placeholder: "Ex.: sim, avaliação na primeira sessão",
    },
  ],
  outro: [
    {
      chave: "comoSeraFeito",
      pergunta: "Como o serviço será executado, passo a passo?",
      placeholder: "Descreva as etapas principais",
    },
    {
      chave: "oQueSeraEntregue",
      pergunta: "O que exatamente será entregue ao final?",
      placeholder: "Ex.: peça pronta, relatório, equipamento instalado",
    },
    {
      chave: "condicoesEspeciais",
      pergunta: "Alguma condição combinada que precise ficar registrada?",
      placeholder: "Ex.: reajuste, multa por atraso, exclusividade",
    },
  ],
};

// Monta o bloco de texto ("- pergunta: resposta") a partir das respostas
// preenchidas para a categoria — pulando qualquer pergunta deixada em
// branco. Retorna string vazia se nada foi respondido (nesse caso o
// contrato sai exatamente como antes, sem a seção extra).
export function montarDetalhesTexto(
  categoria: CategoriaServico,
  respostas: Record<string, string> | undefined
): string {
  if (!respostas) return "";
  const perguntas = [
    ...(PERGUNTAS_POR_CATEGORIA[categoria] ?? []),
    ...PERGUNTAS_COMUNS,
  ];
  const linhas = perguntas
    .map((p) => {
      const resposta = respostas[p.chave]?.trim();
      return resposta ? `- ${p.pergunta}: ${resposta}` : null;
    })
    .filter((linha): linha is string => Boolean(linha));
  return linhas.join("\n");
}
