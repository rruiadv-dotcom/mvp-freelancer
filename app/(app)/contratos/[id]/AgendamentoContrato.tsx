"use client";

import { useState, useTransition } from "react";
import { formatDataLonga } from "@/lib/agendaUtil";
import { SeletorHora } from "@/components/SeletorHora";
import { atualizarDataAgendadaAction } from "./actions";

// Único lugar do app onde dá pra marcar, trocar ou tirar a data de um
// contrato na Agenda a qualquer momento — não só na hora de criar o
// contrato ou de responder um orçamento. Aparece na página de detalhe do
// contrato, ao lado do resumo.
export function AgendamentoContrato({
  contratoId,
  dataAgendada,
  horaAgendada,
}: {
  contratoId: string;
  dataAgendada?: string;
  horaAgendada?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [valor, setValor] = useState(dataAgendada ?? "");
  const [hora, setHora] = useState(horaAgendada ?? "");

  function salvar() {
    setErro(null);
    startTransition(async () => {
      try {
        await atualizarDataAgendadaAction(contratoId, valor || undefined, hora || undefined);
        setEditando(false);
      } catch {
        setErro("Não foi possível salvar a data. Tente de novo.");
      }
    });
  }

  function remover() {
    setErro(null);
    startTransition(async () => {
      try {
        await atualizarDataAgendadaAction(contratoId, undefined);
        setValor("");
        setHora("");
        setEditando(false);
      } catch {
        setErro("Não foi possível remover a data. Tente de novo.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Data na agenda
      </p>
      {erro && <p className="mt-1 text-xs text-red-600">{erro}</p>}

      {!editando ? (
        <div className="mt-2">
          <p className="text-sm text-neutral-800">
            {dataAgendada
              ? `${formatDataLonga(dataAgendada)}${horaAgendada ? ` às ${horaAgendada}` : ""}`
              : "Não agendado"}
          </p>
          <button
            onClick={() => setEditando(true)}
            className="mt-2 text-sm font-medium text-emerald-700 hover:underline"
          >
            {dataAgendada ? "Alterar data" : "+ Marcar na agenda"}
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <div className="flex gap-2">
            <input
              type="date"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            <SeletorHora value={hora} onChange={setHora} className="w-40" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={isPending}
              onClick={salvar}
              className="flex-1 rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              Salvar
            </button>
            {dataAgendada && (
              <button
                disabled={isPending}
                onClick={remover}
                className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
              >
                Remover
              </button>
            )}
            <button
              disabled={isPending}
              onClick={() => {
                setValor(dataAgendada ?? "");
                setHora(horaAgendada ?? "");
                setEditando(false);
              }}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
