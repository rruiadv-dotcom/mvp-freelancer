"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarraFiltro, OpcaoFiltro } from "@/components/BarraFiltro";
import { formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { Proposta } from "@/lib/types";
import { EditarStatusProposta } from "./EditarStatusProposta";

export function ListaPropostas({
  propostas,
  statusInicial,
}: {
  propostas: Proposta[];
  statusInicial: string;
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState(statusInicial);

  const opcoes: OpcaoFiltro[] = useMemo(() => {
    const conta = (s: string) => propostas.filter((p) => p.status === s).length;
    return [
      { valor: "todos", label: "Todos", total: propostas.length },
      { valor: "enviada", label: "Enviados", total: conta("enviada") },
      { valor: "aceita", label: "Aceitos", total: conta("aceita") },
      { valor: "recusada", label: "Recusados", total: conta("recusada") },
    ].filter((o) => o.total > 0 || o.valor === "todos");
  }, [propostas]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return propostas.filter(
      (p) =>
        (filtro === "todos" || p.status === filtro) &&
        (termo === "" ||
          p.titulo.toLowerCase().includes(termo) ||
          p.clienteNome.toLowerCase().includes(termo))
    );
  }, [propostas, busca, filtro]);

  return (
    <div>
      <BarraFiltro
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar por orçamento ou cliente…"
        opcoes={opcoes}
        filtroAtivo={filtro}
        onFiltro={setFiltro}
        totalVisivel={visiveis.length}
        totalGeral={propostas.length}
      />

      {visiveis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
          {propostas.length === 0
            ? "Nenhum orçamento ainda."
            : "Nenhum orçamento encontrado com esse filtro."}
        </div>
      ) : (
        <>
          <ul className="space-y-2 md:hidden">
            {visiveis.map((p) => (
              <li
                key={p.id}
                className="rounded-xl border border-neutral-200 bg-white p-3"
              >
                <Link href={`/propostas/${p.id}`} className="block">
                  <p className="font-medium text-neutral-900">{p.titulo}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">{p.clienteNome}</p>
                  <div className="mt-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-neutral-700">
                      {formatBRL(p.valor)}
                    </span>
                    <span className="text-neutral-400">
                      {formatDataCurta(p.criadoEm)}
                    </span>
                  </div>
                </Link>
                <div className="mt-2">
                  <EditarStatusProposta
                    propostaId={p.id}
                    status={p.status}
                    contratoGeradoId={p.contratoGeradoId}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-neutral-200 md:block">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Orçamento</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Cliente</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Valor</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Status</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Criada em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {visiveis.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/propostas/${p.id}`}
                        className="font-medium text-neutral-900 hover:text-emerald-700"
                      >
                        {p.titulo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{p.clienteNome}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatBRL(p.valor)}</td>
                    <td className="px-4 py-3">
                      <EditarStatusProposta
                        propostaId={p.id}
                        status={p.status}
                        contratoGeradoId={p.contratoGeradoId}
                      />
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {formatDataCurta(p.criadoEm)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
