"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarraFiltro, OpcaoFiltro } from "@/components/BarraFiltro";
import { formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusFaturaBadge } from "@/components/StatusBadge";
import { Fatura } from "@/lib/types";
import { DarQuitacao } from "./DarQuitacao";

function textoNotaFiscal(f: Fatura): string {
  if (f.numeroNfse) return f.numeroNfse;
  return f.notaFiscalSolicitada ? "ainda não emitida" : "não solicitada";
}

export function ListaFaturas({
  faturas,
  statusInicial,
}: {
  faturas: Fatura[];
  statusInicial: string;
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState(statusInicial);

  const opcoes: OpcaoFiltro[] = useMemo(() => {
    const conta = (s: string) => faturas.filter((f) => f.status === s).length;
    return [
      { valor: "todos", label: "Todas", total: faturas.length },
      { valor: "atrasada", label: "Atrasadas", total: conta("atrasada") },
      { valor: "pendente", label: "A receber", total: conta("pendente") },
      { valor: "paga", label: "Pagas", total: conta("paga") },
    ].filter((o) => o.total > 0 || o.valor === "todos");
  }, [faturas]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return faturas.filter(
      (f) =>
        (filtro === "todos" || f.status === filtro) &&
        (termo === "" || f.clienteNome.toLowerCase().includes(termo))
    );
  }, [faturas, busca, filtro]);

  const totalVisivel = visiveis.reduce((soma, f) => soma + f.valor, 0);

  return (
    <div>
      <BarraFiltro
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar por cliente…"
        opcoes={opcoes}
        filtroAtivo={filtro}
        onFiltro={setFiltro}
        totalVisivel={visiveis.length}
        totalGeral={faturas.length}
      />

      {visiveis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
          {faturas.length === 0
            ? "Nenhuma fatura ainda. Elas aparecem aqui quando um contrato é concluído."
            : "Nenhuma fatura encontrada com esse filtro."}
        </div>
      ) : (
        <>
          <ul className="space-y-2 md:hidden">
            {visiveis.map((f) => (
              <li key={f.id} className="rounded-xl border border-neutral-200 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-neutral-900">{f.clienteNome}</p>
                    <p className="mt-0.5 text-lg font-semibold text-neutral-900">
                      {formatBRL(f.valor)}
                    </p>
                  </div>
                  <StatusFaturaBadge status={f.status} />
                </div>
                <dl className="mt-2 space-y-0.5 text-xs text-neutral-500">
                  <div className="flex justify-between">
                    <dt>Vencimento</dt>
                    <dd>{formatDataCurta(f.vencimento)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Recebimento</dt>
                    <dd>{f.formaRecebimento === "pix_asaas" ? "Pix (Asaas)" : "Outro meio"}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Nota fiscal</dt>
                    <dd>{textoNotaFiscal(f)}</dd>
                  </div>
                </dl>
                <div className="mt-2">
                  {(f.status === "pendente" || f.status === "atrasada") && (
                    <DarQuitacao faturaId={f.id} />
                  )}
                  {f.status === "paga" && (
                    <Link
                      href={`/faturas/${f.id}/recibo`}
                      target="_blank"
                      className="inline-flex rounded-md border border-emerald-600 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      Gerar recibo
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-neutral-200 md:block">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Cliente</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Valor</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Status</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Recebimento</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Nota fiscal</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Vencimento</th>
                  <th className="px-4 py-2 text-right font-medium text-neutral-500">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {visiveis.map((f) => (
                  <tr key={f.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3 font-medium text-neutral-900">{f.clienteNome}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatBRL(f.valor)}</td>
                    <td className="px-4 py-3">
                      <StatusFaturaBadge status={f.status} />
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {f.formaRecebimento === "pix_asaas" ? "Pix (Asaas)" : "Outro meio"}
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {f.numeroNfse ? (
                        f.numeroNfse
                      ) : (
                        <span className="text-neutral-400">{textoNotaFiscal(f)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {formatDataCurta(f.vencimento)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {(f.status === "pendente" || f.status === "atrasada") && (
                        <DarQuitacao faturaId={f.id} />
                      )}
                      {f.status === "paga" && (
                        <Link
                          href={`/faturas/${f.id}/recibo`}
                          target="_blank"
                          className="rounded-md border border-emerald-600 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                        >
                          Gerar recibo
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-right text-sm text-neutral-500">
            Total mostrado:{" "}
            <span className="font-semibold text-neutral-900">{formatBRL(totalVisivel)}</span>
          </p>
        </>
      )}
    </div>
  );
}
