import Link from "next/link";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import { listContratos } from "@/lib/mockStore";

export default async function ContratosPage() {
  const contratos = await listContratos();

  return (
    <div>
      <PageHeader
        title="Contratos"
        description="Todos os contratos criados a partir dos modelos."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/propostas/novo"
              className="inline-flex items-center justify-center rounded-md border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
              Criar com questionário
            </Link>
            <Link
              href="/contratos/novo"
              className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              + Novo contrato
            </Link>
          </div>
        }
      />

      <div className="overflow-hidden rounded-xl border border-neutral-200">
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
            {contratos.map((c) => (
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
                <td className="px-4 py-3 text-neutral-500">{formatDataCurta(c.criadoEm)}</td>
              </tr>
            ))}
            {contratos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                  Nenhum contrato ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
