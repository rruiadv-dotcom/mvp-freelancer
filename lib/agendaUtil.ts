// Agrupa uma data (string "YYYY-MM-DD") em um dos períodos usados no
// widget "Próximos compromissos" do painel: hoje, amanhã, essa semana
// (próximos 7 dias) ou depois. A Agenda em si (app/(app)/agenda) usa um
// calendário completo — ver gerarGradeDoMes/chaveDataLocal abaixo.
export type PeriodoAgenda = "hoje" | "amanha" | "semana" | "depois" | "atrasado";

function hojeISO(): string {
  // "Hoje" nos componentes LOCAIS — toISOString() é UTC, e entre 21h e
  // meia-noite no fuso do Brasil o dia em UTC já virou (o painel
  // classificava compromissos de hoje como "amanhã"/"atrasado").
  return chaveDataLocal(new Date());
}

// Data local (YYYY-MM-DD) N dias a partir de hoje — compartilhada pelos
// formulários que antes duplicavam esta lógica (com o bug do UTC).
export function dataLocalDaquiA(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return chaveDataLocal(d);
}

// Dias entre hoje (local) e uma data "YYYY-MM-DD" — nunca negativo.
export function diasEntreHojeE(dataISO: string): number {
  const hoje = new Date(hojeISO() + "T00:00:00");
  const alvo = new Date(dataISO + "T00:00:00");
  return Math.max(0, Math.round((alvo.getTime() - hoje.getTime()) / 86400000));
}

function diffDias(dataISO: string): number {
  const hoje = new Date(hojeISO() + "T00:00:00");
  const data = new Date(dataISO + "T00:00:00");
  return Math.round((data.getTime() - hoje.getTime()) / 86400000);
}

export function classificarData(dataISO: string): PeriodoAgenda {
  const dias = diffDias(dataISO);
  if (dias < 0) return "atrasado";
  if (dias === 0) return "hoje";
  if (dias === 1) return "amanha";
  if (dias <= 7) return "semana";
  return "depois";
}

export const LABEL_PERIODO: Record<PeriodoAgenda, string> = {
  atrasado: "Atrasado",
  hoje: "Hoje",
  amanha: "Amanhã",
  semana: "Essa semana",
  depois: "Mais pra frente",
};

export function formatDataAgenda(dataISO: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(dataISO + "T00:00:00"));
}

// ---------------------------------------------------------------------
// Calendário completo (grade do mês) — usado em CalendarioAgenda.tsx
// ---------------------------------------------------------------------

// "YYYY-MM-DD" a partir de um Date, usando os componentes LOCAIS (evita o
// problema comum de toISOString() "voltar" um dia por causa do fuso).
export function chaveDataLocal(d: Date): string {
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Gera as 6 semanas (42 dias) que formam a grade visual de um mês,
// começando no domingo da semana em que cai o dia 1.
export function gerarGradeDoMes(ano: number, mes: number): Date[] {
  const primeiroDia = new Date(ano, mes, 1);
  const inicioGrade = new Date(primeiroDia);
  inicioGrade.setDate(inicioGrade.getDate() - primeiroDia.getDay());

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicioGrade);
    d.setDate(inicioGrade.getDate() + i);
    return d;
  });
}

export function formatDataLonga(dataISO: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(dataISO + "T00:00:00"));
}
