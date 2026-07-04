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
    {
      chave: "materiaisPorContaDe",
      pergunta: "Materiais e insumos (adubo, mudas etc.) ficam por conta de quem?",
      placeholder: "Ex.: por conta do prestador",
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
  const perguntas = PERGUNTAS_POR_CATEGORIA[categoria] ?? [];
  const linhas = perguntas
    .map((p) => {
      const resposta = respostas[p.chave]?.trim();
      return resposta ? `- ${p.pergunta}: ${resposta}` : null;
    })
    .filter((linha): linha is string => Boolean(linha));
  return linhas.join("\n");
}
