import { PageHeader } from "@/components/SummaryCard";
import { listFaturas } from "@/lib/mockStore";
import { ListaFaturas } from "./ListaFaturas";

export default async function FaturasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [faturas, { status }] = await Promise.all([listFaturas(), searchParams]);

  return (
    <div>
      <PageHeader
        title="Faturas"
        description="Cobranças Pix e notas fiscais geradas a partir dos contratos concluídos."
      />

      <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        Nesta versão as faturas são simuladas. Na versão conectada (ver
        lib/asaas.ts), cada linha aqui corresponde a uma cobrança real via
        Pix e uma NFS-e emitida pela API do Asaas.
      </div>

      <ListaFaturas faturas={faturas} statusInicial={status ?? "todos"} />
    </div>
  );
}
