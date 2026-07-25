"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarraFiltro } from "@/components/BarraFiltro";
import { formatDataCurta } from "@/components/SummaryCard";
import { Cliente } from "@/lib/types";

export function ListaClientes({ clientes }: { clientes: Cliente[] }) {
  const [busca, setBusca] = useState("");

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return clientes;
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(termo) ||
        c.documento.toLowerCase().includes(termo) ||
        c.email.toLowerCase().includes(termo) ||
        (c.telefone ?? "").includes(termo)
    );
  }, [clientes, busca]);

  return (
    <div>
      <BarraFiltro
        busca={busca}
        onBusca={setBusca}
        placeholder="Buscar por nome, documento, e-mail ou telefone…"
        totalVisivel={visiveis.length}
        totalGeral={clientes.length}
      />

      {visiveis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-400">
          {clientes.length === 0
            ? "Nenhum cliente cadastrado ainda."
            : "Nenhum cliente encontrado."}
        </div>
      ) : (
        <>
          <ul className="space-y-2 md:hidden">
            {visiveis.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/clientes/${c.id}`}
                  className="block rounded-xl border border-neutral-200 bg-white p-3 hover:bg-neutral-50"
                >
                  <p className="font-medium text-neutral-900">{c.nome}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">{c.documento}</p>
                  <p className="text-xs text-neutral-500">{c.email}</p>
                  {!c.telefone && (
                    <p className="mt-1 text-xs text-amber-700">Sem telefone cadastrado</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-neutral-200 md:block">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Nome</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Documento</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">E-mail</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Telefone</th>
                  <th className="px-4 py-2 text-left font-medium text-neutral-500">Cliente desde</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {visiveis.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/clientes/${c.id}`}
                        className="font-medium text-neutral-900 hover:text-emerald-700"
                      >
                        {c.nome}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{c.documento}</td>
                    <td className="px-4 py-3 text-neutral-600">{c.email}</td>
                    <td className="px-4 py-3 text-neutral-600">
                      {c.telefone ?? (
                        <span className="text-amber-700">falta cadastrar</span>
                      )}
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
