import Link from "next/link";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusFaturaBadge } from "@/components/StatusBadge";
import { listFaturas } from "@/lib/mockStore";
import { DarQuitacao } from "./DarQuitacao";

export default async function FaturasPage() {
  const faturas = await listFaturas();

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

      <div className="overflow-hidden rounded-xl border border-neutral-200">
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
            {faturas.map((f) => (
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
                  ) : f.notaFiscalSolicitada ? (
                    <span className="text-neutral-400">ainda não emitida</span>
                  ) : (
                    <span className="text-neutral-400">não solicitada</span>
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
            {faturas.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-400">
                  Nenhuma fatura ainda. Elas aparecem aqui quando um contrato é
                  concluído.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
