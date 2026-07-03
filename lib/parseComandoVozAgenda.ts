// Interpretação heurística (melhor esforço, NÃO é um NLP de verdade) de
// um comando falado em português para criar um compromisso na Agenda —
// tenta reconhecer uma data e um horário dentro do texto reconhecido
// pela voz, devolvendo também o título já "limpo" desses trechos.
//
// Importante: isso nunca marca o compromisso sozinho. O resultado só
// preenche os campos normais do formulário (título, data, hora), que
// continuam visíveis e editáveis — quem confirma é sempre a pessoa, nunca
// o reconhecimento de voz.

export interface ComandoVozInterpretado {
  titulo: string;
  data?: string; // "YYYY-MM-DD"
  hora?: string; // "HH:MM"
}

const DIAS_SEMANA = [
  "domingo",
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
];

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function paraISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function extrairData(textoOriginal: string): { data?: string; textoRestante: string } {
  const lower = textoOriginal.toLowerCase();
  const hoje = new Date();

  if (/depois de amanh[ãa]/.test(lower)) {
    const d = new Date(hoje);
    d.setDate(d.getDate() + 2);
    return {
      data: paraISO(d),
      textoRestante: textoOriginal.replace(/depois de amanh[ãa]/i, "").trim(),
    };
  }

  if (/amanh[ãa]/.test(lower)) {
    const d = new Date(hoje);
    d.setDate(d.getDate() + 1);
    return {
      data: paraISO(d),
      textoRestante: textoOriginal.replace(/amanh[ãa]/i, "").trim(),
    };
  }

  if (/\bhoje\b/.test(lower)) {
    return {
      data: paraISO(hoje),
      textoRestante: textoOriginal.replace(/\bhoje\b/i, "").trim(),
    };
  }

  // Dia da semana ("segunda", "segunda-feira", "próxima sexta") — sempre
  // a PRÓXIMA ocorrência (nunca hoje, mesmo se falar o dia da semana atual).
  for (let i = 0; i < DIAS_SEMANA.length; i++) {
    const re = new RegExp(`(pr[oó]xim[ao]\\s+)?${DIAS_SEMANA[i]}(-feira)?`, "i");
    const m = textoOriginal.match(re);
    if (m) {
      const d = new Date(hoje);
      let diff = (i - d.getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      d.setDate(d.getDate() + diff);
      return { data: paraISO(d), textoRestante: textoOriginal.replace(m[0], "").trim() };
    }
  }

  // "dia 15" ou "dia 15 de julho"
  const mDia = textoOriginal.match(/dia\s+(\d{1,2})(\s+de\s+([a-zç]+))?/i);
  if (mDia) {
    const dia = Number(mDia[1]);
    let mes = hoje.getMonth();
    const ano = hoje.getFullYear();
    if (mDia[3]) {
      const idx = MESES.findIndex((m) => m === mDia[3].toLowerCase());
      if (idx !== -1) mes = idx;
    }
    let d = new Date(ano, mes, dia);
    // Se a data já passou e o mês não foi dito explicitamente, assume o
    // próximo mês (ex.: falar "dia 2" no dia 20 quer dizer o próximo).
    if (!mDia[3] && d < new Date(ano, hoje.getMonth(), hoje.getDate())) {
      d = new Date(ano, mes + 1, dia);
    }
    return { data: paraISO(d), textoRestante: textoOriginal.replace(mDia[0], "").trim() };
  }

  // "05/07" ou "05/07/2026"
  const mBarra = textoOriginal.match(/(\d{1,2})\/(\d{1,2})(\/(\d{2,4}))?/);
  if (mBarra) {
    const dia = Number(mBarra[1]);
    const mes = Number(mBarra[2]) - 1;
    let ano = hoje.getFullYear();
    if (mBarra[4]) ano = mBarra[4].length === 2 ? 2000 + Number(mBarra[4]) : Number(mBarra[4]);
    const d = new Date(ano, mes, dia);
    return { data: paraISO(d), textoRestante: textoOriginal.replace(mBarra[0], "").trim() };
  }

  return { textoRestante: textoOriginal };
}

function extrairHora(textoOriginal: string): { hora?: string; textoRestante: string } {
  const lower = textoOriginal.toLowerCase();

  if (/meio[\s-]?dia/.test(lower)) {
    return { hora: "12:00", textoRestante: textoOriginal.replace(/meio[\s-]?dia/i, "").trim() };
  }
  if (/meia[\s-]?noite/.test(lower)) {
    return { hora: "00:00", textoRestante: textoOriginal.replace(/meia[\s-]?noite/i, "").trim() };
  }

  // "às 14h30", "14h", "às 14:30"
  let m = textoOriginal.match(/(?:às?\s*)?(\d{1,2})[h:](\d{2})?/i);
  if (m) {
    const h = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    if (h <= 23 && min <= 59) {
      return {
        hora: `${pad(h)}:${pad(min)}`,
        textoRestante: textoOriginal.replace(m[0], "").trim(),
      };
    }
  }

  // "2 da tarde", "9 da manhã", "9 da noite"
  m = textoOriginal.match(/(?:às?\s*)?(\d{1,2})\s*(?:horas?)?\s*d[ae]\s*(manh[ãa]|tarde|noite)/i);
  if (m) {
    let h = Number(m[1]);
    const periodo = m[2].toLowerCase();
    if (/tarde|noite/.test(periodo) && h < 12) h += 12;
    if (/manh[ãa]/.test(periodo) && h === 12) h = 0;
    return { hora: `${pad(h)}:00`, textoRestante: textoOriginal.replace(m[0], "").trim() };
  }

  return { textoRestante: textoOriginal };
}

function limparTitulo(texto: string): string {
  return texto
    .replace(/\s{2,}/g, " ")
    .replace(/^[,.\s-]+|[,.\s-]+$/g, "")
    .trim();
}

/**
 * Interpreta um comando falado (já transcrito pelo reconhecimento de voz
 * do navegador) tentando achar data e horário. O que sobrar do texto vira
 * o título do compromisso. Se nada for reconhecido, devolve o texto
 * inteiro como título e data/hora indefinidos — nesse caso a pessoa só
 * preenche esses dois campos manualmente, como já fazia antes.
 */
export function interpretarComandoVoz(transcript: string): ComandoVozInterpretado {
  const { data, textoRestante: t1 } = extrairData(transcript);
  const { hora, textoRestante: t2 } = extrairHora(t1);
  const titulo = limparTitulo(t2) || transcript.trim();
  return { titulo, data, hora };
}
