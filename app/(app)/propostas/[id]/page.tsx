import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { getPrestadorAtual, getProposta, listAgenda } from "@/lib/mockStore";
import { formatDataLonga } from "@/lib/agendaUtil";
import { EditarStatusProposta } from "../EditarStatusProposta";
import { CopiarLinkProposta } from "./CopiarLinkProposta";
import { EditarProposta } from "./EditarProposta";
import { GerarContratoProposta } from "./GerarContratoProposta";

export default async function PropostaDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [proposta, prestador, agenda] = await Promise.all([
    getProposta(id),
    getPrestadorAtual(),
    listAgenda(),
  ]);
  if (!proposta) notFound();

  const linkProposta = `/proposta/${proposta.linkPropostaToken}`;

  return (
    <div>
      <PageHeader
        title={proposta.titulo}
        description={`Cliente: ${proposta.clienteNome} · Criada em ${formatDataCurta(
          proposta.criadoEm
        )}`}
        action={
          <EditarStatusProposta
            propostaId={proposta.id}
            status={proposta.status}
            contratoGeradoId={proposta.contratoGeradoId}
          />
        }
      />

      {/* Mesma inversão da página de contrato: no celular, primeiro as ações
          (enviar no WhatsApp, gerar contrato), depois o texto da proposta. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_300px]">
        <div className="order-2 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 lg:order-1">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            O que foi proposto
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
            {proposta.escopo}
          </p>
        </div>

        <aside className="order-1 space-y-4 lg:order-2">
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Resumo
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Valor</dt>
                <dd className="font-medium text-neutral-900">
                  {formatBRL(proposta.valor)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Quando</dt>
                <dd className="text-right font-medium text-neutral-900">
                  {proposta.dataAgendada
                    ? `${formatDataLonga(proposta.dataAgendada)}${
                        proposta.horaAgendada ? ` às ${proposta.horaAgendada}` : ""
                      }`
                    : "A combinar"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Pagamento</dt>
                <dd className="text-right font-medium text-neutral-900">
                  {proposta.formaPagamento}
                </dd>
              </div>
            </dl>
          </div>

          {proposta.status === "enviada" && (
            <>
              <CopiarLinkProposta
                link={linkProposta}
                proposta={proposta}
                prestadorNome={prestador.nome}
              />
              <EditarProposta proposta={proposta} agenda={agenda} />
            </>
          )}

          {proposta.status === "aceita" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Proposta aceita
              </p>
              {proposta.contratoGeradoId ? (
                <>
                  <p className="mt-2 text-sm text-emerald-900">
                    Contrato já gerado a partir desta proposta.
                  </p>
                  <Link
                    href={`/contratos/${proposta.contratoGeradoId}`}
                    className="mt-3 inline-flex items-center justify-center rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                  >
                    Ver contrato gerado
                  </Link>
                </>
              ) : (
                <div className="mt-2">
                  <GerarContratoProposta propostaId={proposta.id} />
                </div>
              )}
            </div>
          )}

          {proposta.status === "recusada" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">Esta proposta foi recusada pelo cliente.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
