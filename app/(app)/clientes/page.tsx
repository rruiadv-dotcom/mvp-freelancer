import Link from "next/link";
import { PageHeader, formatDataCurta } from "@/components/SummaryCard";
import { listClientes } from "@/lib/mockStore";

export default async function ClientesPage() {
  const clientes = await listClientes();

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Pessoas e empresas para quem você presta serviço."
        action={
          <Link
            href="/clientes/novo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Novo cliente
          </Link>
        }
      />

      <div className="overflow-hidden rounded-xl border border-neutral-200">
        <table className="min-w-full divide-y divide-neutral-200 text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-neutral-500">Nome</th>
              <th className="px-4 py-2 text-left font-medium text-neutral-500">Documento</th>
              <th className="px-4 py-2 text-left font-medium text-neutral-500">E-mail</th>
              <th className="px-4 py-2 text-left font-medium text-neutral-500">Cliente desde</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 bg-white">
            {clientes.map((c) => (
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
                <td className="px-4 py-3 text-neutral-500">
                  {formatDataCurta(c.criadoEm)}
                </td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                  Nenhum cliente cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
