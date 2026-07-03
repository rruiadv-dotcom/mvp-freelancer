"use client";

import { useMemo, useState } from "react";
import { ItemAgenda } from "@/lib/types";
import { chaveDataLocal, formatDataLonga, gerarGradeDoMes } from "@/lib/agendaUtil";
import { AvisoConflitoAgenda } from "./AvisoConflitoAgenda";
import { SeletorHora } from "./SeletorHora";

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/**
 * Escolha de data + hora para o orçamento (novo ou em edição), usando um
 * calendário de verdade (igual ao da aba Agenda) em vez do seletor nativo
 * do navegador — assim já dá pra ver, direto no calendariozinho, quais
 * dias já têm algo marcado (bolinha) antes mesmo de escolher. Ao clicar
 * num dia, mostra logo abaixo um resumo do que já está marcado nele (ver
 * AvisoConflitoAgenda), pra não correr o risco de marcar duas coisas no
 * mesmo horário.
 */
export function SeletorDataHoraAgenda({
  agenda,
  data,
  hora,
  onChangeData,
  onChangeHora,
}: {
  agenda: ItemAgenda[];
  data: string;
  hora: string;
  onChangeData: (data: string) => void;
  onChangeHora: (hora: string) => void;
}) {
  const hoje = useMemo(() => new Date(), []);
  const chaveHoje = chaveDataLocal(hoje);

  const [mesAtual, setMesAtual] = useState(() => {
    if (data) {
      const [ano, mes] = data.split("-").map(Number);
      if (ano && mes) return new Date(ano, mes - 1, 1);
    }
    return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  });

  const porDia = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const item of agenda) {
      mapa.set(item.data, (mapa.get(item.data) ?? 0) + 1);
    }
    return mapa;
  }, [agenda]);

  const dias = useMemo(
    () => gerarGradeDoMes(mesAtual.getFullYear(), mesAtual.getMonth()),
    [mesAtual]
  );

  function mudarMes(delta: number) {
    setMesAtual((atual) => new Date(atual.getFullYear(), atual.getMonth() + delta, 1));
  }

  const itensNoDia = useMemo(() => {
    if (!data) return [];
    return agenda
      .filter((it) => it.data === data)
      .sort((a, b) => (a.hora ?? "99:99").localeCompare(b.hora ?? "99:99"));
  }, [agenda, data]);

  return (
    <div>
      <div className="rounded-lg border border-neutral-300 p-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => mudarMes(-1)}
            aria-label="Mês anterior"
            className="flex h-6 w-6 items-center justify-center rounded text-neutral-500 hover:bg-neutral-100"
          >
            ‹
          </button>
          <p className="text-xs font-semibold text-neutral-700">
            {MESES[mesAtual.getMonth()]} de {mesAtual.getFullYear()}
          </p>
          <button
            type="button"
            onClick={() => mudarMes(1)}
            aria-label="Próximo mês"
            className="flex h-6 w-6 items-center justify-center rounded text-neutral-500 hover:bg-neutral-100"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 pb-1 text-center text-[10px] font-medium text-neutral-400">
          {DIAS_SEMANA.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {dias.map((d) => {
            const chave = chaveDataLocal(d);
            const noMes = d.getMonth() === mesAtual.getMonth();
            const temItens = porDia.has(chave);
            const selecionado = chave === data;
            const ehHoje = chave === chaveHoje;

            return (
              <button
                key={chave}
                type="button"
                onClick={() => onChangeData(chave)}
                className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-md text-xs transition-colors ${
                  !noMes ? "text-neutral-300" : "text-neutral-700"
                } ${
                  selecionado
                    ? "bg-emerald-700 font-semibold text-white"
                    : ehHoje
                    ? "bg-emerald-50 font-medium text-emerald-800"
                    : "hover:bg-neutral-100"
                }`}
              >
                <span>{d.getDate()}</span>
                {temItens && (
                  <span
                    className={`h-1 w-1 rounded-full ${
                      selecionado ? "bg-white" : "bg-amber-500"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {data && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-xs capitalize text-neutral-600">{formatDataLonga(data)}</p>
          <button
            type="button"
            onClick={() => {
              onChangeData("");
              onChangeHora("");
            }}
            className="text-xs text-neutral-400 underline hover:text-neutral-600"
          >
            Limpar
          </button>
        </div>
      )}

      {data && (
        <div className="mt-2">
          <label className="block text-xs font-medium text-neutral-500">A que horas?</label>
          <SeletorHora value={hora} onChange={onChangeHora} className="mt-1 sm:w-56" />
        </div>
      )}

      <AvisoConflitoAgenda itens={itensNoDia} horaEscolhida={hora || undefined} />
    </div>
  );
}
