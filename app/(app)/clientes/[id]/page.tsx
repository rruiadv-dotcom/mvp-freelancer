import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import { getCliente, listContratos, listFaturas } from "@/lib/mockStore";
import { linkWhatsApp } from "@/lib/whatsapp";
import { EditarCliente } from "./EditarCliente";

export default async function ClienteDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await getCliente(id);
  if (!cliente) notFound();

  const [todosContratos, todasFaturas] = await Promise.all([
    listContratos(),
    listFaturas(),
  ]);

  const historico = todosContratos
    .filter((c) => c.clienteId === cliente.id)
    .sort((a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm));

  const idsContratosDoCliente = new Set(historico.map((c) => c.id));
  const totalRecebido = todasFaturas
    .filter((f) => idsContratosDoCliente.has(f.contratoId) && f.status === "paga")
    .reduce((soma, f) => soma + f.valor, 0);

  const emAndamento = historico.filter((c) =>
    ["rascunho", "aguardando_assinatura", "assinado"].includes(c.status)
  ).length;

  return (
    <div>
      <PageHeader
        title={cliente.nome}
        description={`Cliente desde ${formatDataCurta(cliente.criadoEm)}`}
        action={
          cliente.telefone && (
            <a
              href={linkWhatsApp(
                `Oi, ${cliente.nome}! Tudo bem?`,
                cliente.telefone
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <span aria-hidden>📱</span> WhatsApp
            </a>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <div>
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            Histórico de serviços
          </h2>

          {historico.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
              Nenhum serviço registrado ainda para esse cliente.
            </div>
          ) : (
            <div className="space-y-2">
              {historico.map((c) => (
                <Link
                  key={c.id}
                  href={`/contratos/${c.id}`}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 hover:bg-neutral-50"
                >
                  <div>
                    <p className="font-medium text-neutral-900">{c.titulo}</p>
                    <p className="text-xs text-neutral-500">
                      {formatDataCurta(c.criadoEm)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-neutral-700">
                      {formatBRL(c.valor)}
                    </span>
                    <StatusContratoBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Resumo
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Serviços no total</dt>
                <dd className="font-medium text-neutral-900">{historico.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Em andamento</dt>
                <dd className="font-medium text-neutral-900">{emAndamento}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Já recebido</dt>
                <dd className="font-medium text-emerald-700">
                  {formatBRL(totalRecebido)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Dados de contato
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="text-neutral-500">Documento</dt>
                <dd className="font-medium text-neutral-900">{cliente.documento}</dd>
              </div>
              <div>
                <dt className="text-neutral-500">E-mail</dt>
                <dd className="font-medium text-neutral-900">{cliente.email}</dd>
              </div>
              {cliente.telefone && (
                <div>
                  <dt className="text-neutral-500">Telefone</dt>
                  <dd className="font-medium text-neutral-900">{cliente.telefone}</dd>
                </div>
              )}
            </dl>
          </div>

          <Link
            href={`/contratos/novo?clienteId=${cliente.id}`}
            className="block w-full rounded-md bg-emerald-700 px-4 py-2 text-center text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Novo contrato para esse cliente
          </Link>

          <EditarCliente cliente={cliente} />
        </aside>
      </div>
    </div>
  );
}
