import Link from "next/link";
import { PageHeader } from "@/components/SummaryCard";
import { listPropostas } from "@/lib/mockStore";
import { ListaPropostas } from "./ListaPropostas";

export default async function PropostasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [propostas, { status }] = await Promise.all([listPropostas(), searchParams]);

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

      <ListaPropostas propostas={propostas} statusInicial={status ?? "todos"} />
    </div>
  );
}
