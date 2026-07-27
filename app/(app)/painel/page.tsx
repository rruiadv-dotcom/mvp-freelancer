import Link from "next/link";
import { PageHeader, SummaryCard, formatBRL } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import {
  camposCadastraisFaltando,
  getPrestadorAtual,
  getResumoPainel,
  listAgenda,
  listClientes,
  listContratos,
  listFaturas,
  listPropostas,
} from "@/lib/mockStore";
import { LABEL_PERIODO, classificarData } from "@/lib/agendaUtil";
import { montarPendencias } from "@/lib/pendencias";
import { ConviteInstalacao } from "@/components/ConviteInstalacao";
import { Faturamento } from "./Faturamento";
import { PrecisaDeVoce } from "./PrecisaDeVoce";
import { PrimeirosPassos } from "./PrimeirosPassos";

export default async function PainelPage() {
  const [resumo, contratos, itensAgenda, faturas, propostas, clientes, prestador] =
    await Promise.all([
      getResumoPainel(),
      listContratos(),
      listAgenda(),
      listFaturas(),
      listPropostas(),
      listClientes(),
      getPrestadorAtual(),
    ]);

  // Workspace ainda sem nada: em vez da tela de zeros, mostra o roteiro
  // dos primeiros passos (ver PrimeirosPassos.tsx).
  const workspaceVazio =
    contratos.length === 0 &&
    propostas.length === 0 &&
    clientes.length === 0 &&
    faturas.length === 0;
  const faltandoCadastro = camposCadastraisFaltando(prestador);
  const pendencias = montarPendencias({ contratos, propostas, faturas });
  const recentes = contratos.slice(0, 5);
  const faturasPagas = faturas.filter((f) => f.status === "paga");
  const hoje = new Date();
  const faturadoNoMes = faturasPagas
    .filter(
      (f) =>
        f.pagaEm &&
        new Date(f.pagaEm).getFullYear() === hoje.getFullYear() &&
        new Date(f.pagaEm).getMonth() === hoje.getMonth()
    )
    .reduce((soma, f) => soma + f.valor, 0);
  const proximosCompromissos = itensAgenda
    .filter(
      (it) =>
        it.statusContrato !== "concluido" && classificarData(it.data) !== "atrasado"
    )
    .slice(0, 4);

  return (
    <div>
      <ConviteInstalacao />

      {workspaceVazio ? (
        <PrimeirosPassos cadastroCompleto={faltandoCadastro.length === 0} />
      ) : (
        <PrecisaDeVoce pendencias={pendencias} />
      )}

      <PageHeader
        title="Painel"
        description="Visão geral dos seus combinados e recebimentos."
        action={
          <Link
            href="/propostas/novo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Novo orçamento
          </Link>
        }
      />

      {/* Números grandes, estilo extrato — é a primeira coisa que a pessoa
          precisa ver ao abrir o app: quanto ela tem a receber, e quanto já
          faturou (com navegação por mês/ano). */}
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="grid grid-cols-2 divide-x divide-emerald-200">
            <div className="pr-3">
              <p className="text-sm font-medium text-emerald-800">Você tem a receber</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-emerald-900 sm:text-4xl">
                {formatBRL(resumo.valorAReceber)}
              </p>
              <p className="mt-1 text-xs text-emerald-700">Faturas ainda não pagas</p>
            </div>
            <div className="pl-3">
              <p className="text-sm font-medium text-emerald-800">Faturado este mês</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-emerald-900 sm:text-4xl">
                {formatBRL(faturadoNoMes)}
              </p>
              <p className="mt-1 text-xs text-emerald-700">Já recebido no mês atual</p>
            </div>
          </div>
        </div>
        <Faturamento faturasPagas={faturasPagas} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard
          label="Contratos ativos"
          value={String(resumo.contratosAtivos)}
          href="/contratos?status=ativos"
        />
        <SummaryCard
          label="Aguardando assinatura"
          value={String(resumo.aguardandoAssinatura)}
          href="/contratos?status=aguardando_assinatura"
        />
        <SummaryCard
          label="Orçamentos em aberto"
          value={String(resumo.propostasEmAberto)}
          href="/propostas?status=enviada"
        />
        <SummaryCard
          label="Faturas emitidas"
          value={String(resumo.faturasEmitidas)}
          href="/faturas"
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              Próximos compromissos
            </h2>
            <Link
              href="/agenda"
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              Ver agenda
            </Link>
          </div>
          <div className="space-y-2">
            {proximosCompromissos.map((it) => (
              <Link
                key={it.chave}
                href={it.origem === "contrato" ? `/contratos/${it.contratoId}` : "/agenda"}
                className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-3 hover:bg-neutral-50"
              >
                <div>
                  <p className="text-sm font-medium text-neutral-900">{it.titulo}</p>
                  {it.clienteNome && (
                    <p className="text-xs text-neutral-500">{it.clienteNome}</p>
                  )}
                </div>
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">
                  {LABEL_PERIODO[classificarData(it.data)]}
                </span>
              </Link>
            ))}
            {proximosCompromissos.length === 0 && (
              <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-400">
                Nada marcado ainda.
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-900">
              Contratos recentes
            </h2>
            <Link
              href="/contratos"
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <tbody className="divide-y divide-neutral-100 bg-white">
                {recentes.map((c) => (
                  <tr key={c.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/contratos/${c.id}`}
                        className="font-medium text-neutral-900 hover:text-emerald-700"
                      >
                        {c.titulo}
                      </Link>
                      <p className="text-xs text-neutral-500">{c.clienteNome}</p>
                    </td>
                    <td className="px-4 py-3 text-right text-neutral-600">
                      {formatBRL(c.valor)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusContratoBadge status={c.status} />
                    </td>
                  </tr>
                ))}
                {recentes.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-neutral-400">
                      Nenhum contrato ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
