"use client";

import { useMemo, useState } from "react";
import { ItemAgenda } from "@/lib/types";
import { chaveDataLocal, formatDataLonga, gerarGradeDoMes } from "@/lib/agendaUtil";
import { ItemAgendaCard } from "./ItemAgendaCard";
import { NovoCompromissoForm } from "./NovoCompromissoForm";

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
 * Calendário completo (grade do mês, com navegação entre meses) — não um
 * recorte de 7 dias. Clica num dia pra ver os compromissos marcados nele.
 */
export function CalendarioAgenda({ itens }: { itens: ItemAgenda[] }) {
  const hoje = useMemo(() => new Date(), []);
  const chaveHoje = chaveDataLocal(hoje);

  const [mesAtual, setMesAtual] = useState(
    () => new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  );
  const [diaSelecionado, setDiaSelecionado] = useState(chaveHoje);

  const porDia = useMemo(() => {
    const mapa = new Map<string, ItemAgenda[]>();
    for (const item of itens) {
      const lista = mapa.get(item.data) ?? [];
      lista.push(item);
      mapa.set(item.data, lista);
    }
    return mapa;
  }, [itens]);

  const dias = useMemo(
    () => gerarGradeDoMes(mesAtual.getFullYear(), mesAtual.getMonth()),
    [mesAtual]
  );

  function irParaHoje() {
    setMesAtual(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
    setDiaSelecionado(chaveHoje);
  }

  function mudarMes(delta: number) {
    setMesAtual(new Date(mesAtual.getFullYear(), mesAtual.getMonth() + delta, 1));
  }

  const itensDoDia = useMemo(
    () =>
      (porDia.get(diaSelecionado) ?? [])
        .slice()
        .sort((a, b) => (a.hora ?? "99:99").localeCompare(b.hora ?? "99:99")),
    [porDia, diaSelecionado]
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => mudarMes(-1)}
            aria-label="Mês anterior"
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
          >
            ‹
          </button>
          <div className="text-center">
            <p className="text-sm font-semibold text-neutral-900">
              {MESES[mesAtual.getMonth()]} {mesAtual.getFullYear()}
            </p>
            <button
              type="button"
              onClick={irParaHoje}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Ir para hoje
            </button>
          </div>
          <button
            type="button"
            onClick={() => mudarMes(1)}
            aria-label="Próximo mês"
            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 pb-1 text-center text-xs font-medium text-neutral-400">
          {DIAS_SEMANA.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {dias.map((d) => {
            const chave = chaveDataLocal(d);
            const noMes = d.getMonth() === mesAtual.getMonth();
            const temItens = porDia.has(chave);
            const selecionado = chave === diaSelecionado;
            const ehHoje = chave === chaveHoje;

            return (
              <button
                key={chave}
                type="button"
                onClick={() => setDiaSelecionado(chave)}
                className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg text-sm transition-colors ${
                  !noMes ? "text-neutral-300" : "text-neutral-700"
                } ${
                  selecionado
                    ? "bg-emerald-700 text-white"
                    : ehHoje
                    ? "bg-emerald-50 font-semibold text-emerald-800"
                    : "hover:bg-neutral-100"
                }`}
              >
                <span>{d.getDate()}</span>
                {temItens && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      selecionado ? "bg-white" : "bg-emerald-600"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold capitalize text-neutral-900">
          {formatDataLonga(diaSelecionado)}
        </p>

        <div className="mb-3">
          <NovoCompromissoForm key={diaSelecionado} dataInicial={diaSelecionado} />
        </div>

        {itensDoDia.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-400">
            Nada marcado para esse dia.
          </div>
        ) : (
          <div className="space-y-2">
            {itensDoDia.map((item) => (
              <ItemAgendaCard key={item.chave} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
