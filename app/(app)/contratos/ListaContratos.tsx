"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarraFiltro, OpcaoFiltro } from "@/components/BarraFiltro";
import { formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import { Contrato, StatusContrato } from "@/lib/types";

// "ativos" é um agrupamento (o cartão do painel usa ele), os demais são
// o status exato do contrato.
const ATIVOS: StatusContrato[] = ["aguardando_assinatura", "assinado"];

function combinaStatus(c: Contrato, filtro: string): boolean {
  if (filtro === "todos") return true;
  if (filtro === "ativos") return ATIVOS.includes(c.status);
  return c.status === filtro;
}

export function ListaContratos({
  contratos,
  statusInicial,
}: {
  contratos: Contrato[];
  statusInicial: string;
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState(statusInicial);

  const opcoes: OpcaoFiltro[] = useMemo(() => {
    const conta = (f: string) => contratos.filter((c) => combinaStatus(c, f)).length;
    return [
      { valor: "todos", label: "Todos", total: contratos.length },
      { valor: "rascunho", label: "Rascunho", total: conta("rascunho") },
      {
        valor: "aguardando_assinatura",
        label: "Aguardando assinatura",
        total: conta("aguardando_assinatura"),
      },
      { valor: "assinado", label: "Assinado", total: conta("assinado") },
      { valor: "concluido", label: "Concluído", total: conta("concluido") },
    ].filter((o) => o.total > 0 || o.valor === "todos");
  }, [contratos]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return contratos.filter(
      (c) =>
        combinaStatus(c, filtro) &&
        (termo === "" ||
          c.titulo.toLowerCase().includes(termo) ||
          c.clienteNome.toLowerCase().includes(termo))
    );
  }, [contratos, busca, filtro]);

  return (
    <div>
      <BarraFiltro
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar por contrato ou cliente…"
        opcoes={opcoes}
        filtroAtivo={filtro}
        onFiltro={setFiltro}
        totalVisivel={visiveis.length}
        totalGeral={contratos.length}
      />

      {visiveis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
          {contratos.length === 0
            ? "Nenhum contrato ainda."
            : "Nenhum contrato encontrado com esse filtro."}
        </div>
      ) : (
        <>
          {/* Celular: cartões empilhados — a tabela de 5 colunas não cabe
              numa tela de telefone, que é onde este app é usado. */}
          <ul className="space-y-2 md:hidden">
            {visiveis.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/contratos/${c.id}`}
                  className="block rounded-xl border border-neutral-200 bg-white p-3 hover:bg-neutral-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-neutral-900">{c.titulo}</p>
                    <StatusContratoBadge status={c.status} />
                  </div>
                  <p className="mt-0.5 text-sm text-neutral-500">{c.clienteNome}</p>
                  <div className="mt-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-neutral-700">
                      {formatBRL(c.valor)}
                    </span>
                    <span className="text-neutral-400">
                      {formatDataCurta(c.criadoEm)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-neutral-200 md:block">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Contrato</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Cliente</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Valor</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Status</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Criado em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {visiveis.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/contratos/${c.id}`}
                        className="font-medium text-neutral-900 hover:text-emerald-700"
                      >
                        {c.titulo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{c.clienteNome}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatBRL(c.valor)}</td>
                    <td className="px-4 py-3">
                      <StatusContratoBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {formatDataCurta(c.criadoEm)}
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
