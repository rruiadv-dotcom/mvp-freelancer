import Link from "next/link";
import { PageHeader } from "@/components/SummaryCard";
import { listContratos } from "@/lib/mockStore";
import { ListaContratos } from "./ListaContratos";

export default async function ContratosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  // O status pode vir dos cartões do painel (ex.: /contratos?status=ativos).
  const [contratos, { status }] = await Promise.all([listContratos(), searchParams]);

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

      <ListaContratos contratos={contratos} statusInicial={status ?? "todos"} />
    </div>
  );
}
