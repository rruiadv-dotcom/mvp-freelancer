"use client";

import { useMemo, useState } from "react";
import { formatBRL } from "@/components/SummaryCard";
import { Fatura } from "@/lib/types";

const NOME_MES = new Intl.DateTimeFormat("pt-BR", { month: "long" });

function chaveMes(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function capitalizar(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Card do painel que mostra quanto o prestador já faturou (faturas pagas).
// Fica dividido ao meio: de um lado o total do mês, do outro o total do
// ano — os dois sempre visíveis ao mesmo tempo (nada escondido atrás de
// abas ou botão de alternância). Cada lado navega de forma independente.
export function Faturamento({ faturasPagas }: { faturasPagas: Fatura[] }) {
  const hoje = new Date();
  const [refMes, setRefMes] = useState(() => new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [refAno, setRefAno] = useState(hoje.getFullYear());

  const totalMes = useMemo(() => {
    const chave = chaveMes(refMes);
    return faturasPagas
      .filter((f) => f.pagaEm && chaveMes(new Date(f.pagaEm)) === chave)
      .reduce((soma, f) => soma + f.valor, 0);
  }, [faturasPagas, refMes]);

  const totalAno = useMemo(() => {
    return faturasPagas
      .filter((f) => f.pagaEm && new Date(f.pagaEm).getFullYear() === refAno)
      .reduce((soma, f) => soma + f.valor, 0);
  }, [faturasPagas, refAno]);

  function mudarMes(delta: number) {
    setRefMes((atual) => new Date(atual.getFullYear(), atual.getMonth() + delta, 1));
  }

  function mudarAno(delta: number) {
    setRefAno((atual) => atual + delta);
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <p className="mb-3 text-sm font-medium text-neutral-700">Quanto você faturou</p>

      <div className="grid grid-cols-2 divide-x divide-neutral-200">
        <div className="pr-3">
          <div className="flex items-center justify-center gap-1.5">
            <button
              onClick={() => mudarMes(-1)}
              aria-label="Mês anterior"
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 hover:bg-neutral-50"
            >
              ‹
            </button>
            <div className="flex-1 text-center">
              <p className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                {formatBRL(totalMes)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {capitalizar(NOME_MES.format(refMes))} de {refMes.getFullYear()}
              </p>
            </div>
            <button
              onClick={() => mudarMes(1)}
              aria-label="Próximo mês"
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 hover:bg-neutral-50"
            >
              ›
            </button>
          </div>
          <p className="mt-1 text-center text-[11px] uppercase tracking-wide text-neutral-400">
            Por mês
          </p>
        </div>

        <div className="pl-3">
          <div className="flex items-center justify-center gap-1.5">
            <button
              onClick={() => mudarAno(-1)}
              aria-label="Ano anterior"
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 hover:bg-neutral-50"
            >
              ‹
            </button>
            <div className="flex-1 text-center">
              <p className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                {formatBRL(totalAno)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">Ano de {refAno}</p>
            </div>
            <button
              onClick={() => mudarAno(1)}
              aria-label="Próximo ano"
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 hover:bg-neutral-50"
            >
              ›
            </button>
          </div>
          <p className="mt-1 text-center text-[11px] uppercase tracking-wide text-neutral-400">
            Por ano
          </p>
        </div>
      </div>
    </div>
  );
}
