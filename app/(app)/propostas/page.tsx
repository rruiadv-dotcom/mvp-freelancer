import Link from "next/link";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { listPropostas } from "@/lib/mockStore";
import { EditarStatusProposta } from "./EditarStatusProposta";

export default async function PropostasPage() {
  const propostas = await listPropostas();

  return (
    <div>
      <PageHeader
        title="Orçamentos"
        description="Responda um questionário rápido e mande o orçamento pro cliente aceitar. Se ele aceitar, o contrato é criado sozinho."
        action={
          <Link
            href="/propostas/novo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Novo orçamento
          </Link>
        }
      />

      <div className="overflow-hidden rounded-xl border border-neutral-200">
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
            {propostas.map((p) => (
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
                <td className="px-4 py-3 text-neutral-500">{formatDataCurta(p.criadoEm)}</td>
              </tr>
            ))}
            {propostas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                  Nenhum orçamento ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
