import { notFound } from "next/navigation";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import { getCliente, getContrato } from "@/lib/mockStore";
import { formatDataLonga } from "@/lib/agendaUtil";
import { AcoesDocumento } from "./AcoesDocumento";
import { AgendamentoContrato } from "./AgendamentoContrato";
import { ContratoAcoes } from "./ContratoAcoes";
import { EditarContrato } from "./EditarContrato";

export default async function ContratoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contrato = await getContrato(id);
  if (!contrato) notFound();

  const cliente = await getCliente(contrato.clienteId);
  const linkAssinatura = `/assinar/${contrato.linkAssinaturaToken}`;

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title={contrato.titulo}
          description={`Cliente: ${contrato.clienteNome} · Criado em ${formatDataCurta(
            contrato.criadoEm
          )}`}
          action={<StatusContratoBadge status={contrato.status} />}
        />
        <div className="mb-4">
          <AcoesDocumento contrato={contrato} clienteTelefone={cliente?.telefone} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px] print:block">
        {/* Este bloco é o que sai no papel / PDF (ver AcoesDocumento). */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 print:border-0 print:p-0">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500 print:hidden">
            Texto do contrato
          </p>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-neutral-800">
            {contrato.textoContrato}
          </pre>

          {contrato.assinatura && (
            <div className="mt-8 border-t border-neutral-300 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Registro da assinatura eletrônica
              </p>
              <dl className="mt-2 grid gap-x-6 gap-y-1 text-xs text-neutral-700 sm:grid-cols-2">
                <div className="flex gap-1">
                  <dt className="text-neutral-500">Assinado por:</dt>
                  <dd className="font-medium">{contrato.assinatura.nomeDeclarado}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="text-neutral-500">Documento:</dt>
                  <dd className="font-medium">
                    {contrato.assinatura.documentoDeclarado}
                  </dd>
                </div>
                <div className="flex gap-1">
                  <dt className="text-neutral-500">E-mail:</dt>
                  <dd className="font-medium">{contrato.assinatura.emailDeclarado}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="text-neutral-500">Data e hora:</dt>
                  <dd className="font-medium">
                    {new Intl.DateTimeFormat("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(contrato.assinatura.dataHoraISO))}
                  </dd>
                </div>
                <div className="flex gap-1">
                  <dt className="text-neutral-500">IP de origem:</dt>
                  <dd className="font-medium">{contrato.assinatura.ip}</dd>
                </div>
              </dl>
              <p className="mt-2 break-all text-[11px] text-neutral-500">
                Impressão digital do documento (SHA-256):{" "}
                {contrato.assinatura.hashDocumento}
              </p>
              <p className="mt-2 text-[11px] text-neutral-400">
                Assinatura eletrônica simples, nos termos da Lei 14.063/2020 e da
                Medida Provisória 2.200-2/2001.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4 print:hidden">
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Resumo
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Valor</dt>
                <dd className="font-medium text-neutral-900">
                  {formatBRL(contrato.valor)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Quando</dt>
                <dd className="text-right font-medium text-neutral-900">
                  {contrato.dataAgendada
                    ? `${formatDataLonga(contrato.dataAgendada)}${
                        contrato.horaAgendada ? ` às ${contrato.horaAgendada}` : ""
                      }`
                    : "A combinar"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Pagamento</dt>
                <dd className="text-right font-medium text-neutral-900">
                  {contrato.formaPagamento}
                </dd>
              </div>
            </dl>
          </div>

          {contrato.status === "rascunho" && <EditarContrato contrato={contrato} />}

          <AgendamentoContrato
            contratoId={contrato.id}
            dataAgendada={contrato.dataAgendada}
            horaAgendada={contrato.horaAgendada}
          />

          {contrato.assinatura ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Assinado eletronicamente
              </p>
              <p className="mt-2 text-sm text-emerald-900">
                {contrato.assinatura.nomeDeclarado}
              </p>
              <p className="text-xs text-emerald-700">
                {formatDataCurta(contrato.assinatura.dataHoraISO)} ·{" "}
                {contrato.assinatura.hashDocumento}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Assinatura
              </p>
              <p className="mt-2 text-sm text-neutral-600">
                Ainda não assinado pelo cliente.
              </p>
              {contrato.status === "aguardando_assinatura" && (
                <p className="mt-2 break-all text-xs text-neutral-400">
                  Link enviado ao cliente: {linkAssinatura}
                </p>
              )}
            </div>
          )}

          <ContratoAcoes
            contrato={contrato}
            linkAssinatura={linkAssinatura}
            clienteTelefone={cliente?.telefone}
          />
        </aside>
      </div>
    </div>
  );
}
