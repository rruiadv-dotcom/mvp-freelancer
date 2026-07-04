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
  // Texto já montado (ver montarDetalhesTexto em lib/questionarioContrato.ts)
  // com as respostas do questionário de personalização — uma linha por
  // pergunta respondida. Vazio/undefined se nada foi respondido.
  detalhesTexto?: string;
}

const UNIDADES = [
  "",
  "um",
  "dois",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
  "dez",
  "onze",
  "doze",
  "treze",
  "quatorze",
  "quinze",
  "dezesseis",
  "dezessete",
  "dezoito",
  "dezenove",
];

const DEZENAS = [
  "",
  "",
  "vinte",
  "trinta",
  "quarenta",
  "cinquenta",
  "sessenta",
  "setenta",
  "oitenta",
  "noventa",
];

const CENTENAS = [
  "",
  "cem",
  "duzentos",
  "trezentos",
  "quatrocentos",
  "quinhentos",
  "seiscentos",
  "setecentos",
  "oitocentos",
  "novecentos",
];

// Converte um número inteiro de 0 a 999 em extenso.
function extensoAteNoveCentos(n: number): string {
  if (n === 0) return "";
  if (n < 20) return UNIDADES[n];
  if (n < 100) {
    const dezena = Math.floor(n / 10);
    const unidade = n % 10;
    return unidade === 0
      ? DEZENAS[dezena]
      : `${DEZENAS[dezena]} e ${UNIDADES[unidade]}`;
  }
  // 100-999
  const centena = Math.floor(n / 100);
  const resto = n % 100;
  if (n === 100) return "cem";
  const textoCentena = centena === 1 ? "cento" : CENTENAS[centena];
  return resto === 0
    ? textoCentena
    : `${textoCentena} e ${extensoAteNoveCentos(resto)}`;
}

// Grupos de 3 dígitos (das unidades até os trilhões), com singular/plural
// próprios de cada escala ("mil" não pluraliza, "milhão"/"milhões" etc).
const ESCALAS: Array<{ singular: string; plural: string }> = [
  { singular: "", plural: "" }, // unidades
  { singular: "mil", plural: "mil" },
  { singular: "milhão", plural: "milhões" },
  { singular: "bilhão", plural: "bilhões" },
  { singular: "trilhão", plural: "trilhões" },
];

// Converte um inteiro não-negativo (até 999 trilhões) em extenso, em
// português. Cobre folgadamente qualquer valor realista de contrato de
// freelancer/MEI.
function inteiroPorExtenso(n: number): string {
  if (n === 0) return "zero";

  const grupos: number[] = [];
  let resto = n;
  while (resto > 0) {
    grupos.unshift(resto % 1000);
    resto = Math.floor(resto / 1000);
  }
  // grupos[0] é o mais significativo; o índice de escala correspondente a
  // cada grupo é (quantidade de grupos - 1 - posição).
  const partes: Array<{ texto: string; valor: number }> = [];
  const totalGrupos = grupos.length;
  grupos.forEach((grupo, posicao) => {
    if (grupo === 0) return;
    const escalaIndex = totalGrupos - 1 - posicao;
    const escala = ESCALAS[escalaIndex];
    const textoGrupo = extensoAteNoveCentos(grupo);
    if (escalaIndex === 1) {
      // "mil" não usa "um mil", e sim só "mil"
      partes.push({ texto: grupo === 1 ? "mil" : `${textoGrupo} mil`, valor: grupo });
    } else if (escalaIndex > 1) {
      const nomeEscala = grupo === 1 ? escala.singular : escala.plural;
      partes.push({ texto: `${textoGrupo} ${nomeEscala}`, valor: grupo });
    } else {
      partes.push({ texto: textoGrupo, valor: grupo });
    }
  });

  if (partes.length === 1) return partes[0].texto;

  // Entre os grupos "do meio" não se usa conector nenhum (só espaço) —
  // ex.: "mil duzentos e trinta e quatro". Só antes do ÚLTIMO grupo entra
  // um "e", e apenas quando esse grupo (sozinho) é menor que 100 ou é uma
  // centena redonda (100, 200 ... 900) — regra usual de concordância dos
  // numerais por extenso em português.
  const ultimo = partes[partes.length - 1];
  const usaE = ultimo.valor < 100 || ultimo.valor % 100 === 0;
  const meio = partes
    .slice(0, -1)
    .map((p) => p.texto)
    .join(" ");
  return usaE ? `${meio} e ${ultimo.texto}` : `${meio} ${ultimo.texto}`;
}

// Converte um valor monetário (R$) para sua forma por extenso em
// português, no formato usado em contratos e recibos (ex.: "mil e
// duzentos reais" ou "cento e cinquenta reais e trinta centavos").
export function valorPorExtensoSimples(valor: number): string {
  try {
    if (!Number.isFinite(valor) || valor < 0) return "";
    const reais = Math.floor(valor);
    const centavos = Math.round((valor - reais) * 100);

    const textoReais =
      reais === 0 ? "zero reais" : `${inteiroPorExtenso(reais)} ${reais === 1 ? "real" : "reais"}`;

    if (centavos === 0) return textoReais;

    const textoCentavos = `${inteiroPorExtenso(centavos)} ${
      centavos === 1 ? "centavo" : "centavos"
    }`;

    if (reais === 0) return textoCentavos;

    return `${textoReais} e ${textoCentavos}`;
  } catch {
    return "";
  }
}

// Monta a cláusula "portador(a) do documento X" — ou uma string vazia
// quando o documento não foi informado, pra nunca deixar pontuação solta
// (ex.: "portador(a) do documento .") no contrato final.
function clausulaDocumento(doc: string | undefined): string {
  const limpo = (doc ?? "").trim();
  if (!limpo || limpo === "—") return "";
  return `, portador(a) do documento ${limpo}`;
}

// Monta o bloco "Detalhamento adicional do serviço" a partir do texto já
// preparado por montarDetalhesTexto() (lib/questionarioContrato.ts) — ou
// string vazia se nada foi respondido, caso em que {{detalhes_bloco}} some
// do contrato sem deixar título/seção órfã.
function montarBlocoDetalhes(detalhesTexto: string | undefined): string {
  const limpo = (detalhesTexto ?? "").trim();
  if (!limpo) return "";
  return `\nDetalhamento adicional do serviço, conforme respostas do prestador no momento da contratação:\n${limpo}\n`;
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
    .replaceAll("{{prestador_doc_clausula}}", clausulaDocumento(dados.prestadorDoc))
    .replaceAll("{{cliente_nome}}", dados.clienteNome)
    .replaceAll("{{cliente_doc_clausula}}", clausulaDocumento(dados.clienteDoc))
    .replaceAll("{{escopo}}", dados.escopo)
    .replaceAll(
      "{{valor}}",
      dados.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
    )
    .replaceAll("{{valor_extenso}}", valorPorExtensoSimples(dados.valor))
    .replaceAll("{{prazo_dias}}", String(dados.prazoDias))
    .replaceAll("{{forma_pagamento}}", dados.formaPagamento)
    .replaceAll("{{detalhes_bloco}}", montarBlocoDetalhes(dados.detalhesTexto))
    .replaceAll("{{data_hoje}}", dataHoje);
}
