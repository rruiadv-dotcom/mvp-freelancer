import { notFound } from "next/navigation";
import { PageHeader, formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { StatusContratoBadge } from "@/components/StatusBadge";
import { getCliente, getContrato, linkAssinaturaExpirado } from "@/lib/mockStore";
import { formatDataLonga } from "@/lib/agendaUtil";
import { TipoEventoAssinatura } from "@/lib/types";
import { AcoesDocumento } from "./AcoesDocumento";

const ROTULO_EVENTO: Record<TipoEventoAssinatura, string> = {
  link_gerado: "link de assinatura gerado",
  link_reemitido: "link reemitido (o anterior deixou de valer)",
  link_aberto: "link aberto pelo cliente",
  assinado: "contrato assinado",
};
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
  const linkExpirado = linkAssinaturaExpirado(contrato);
  const diasParaExpirar = contrato.linkAssinaturaExpiraEm
    ? Math.max(
        0,
        Math.ceil(
          (+new Date(contrato.linkAssinaturaExpiraEm) - Date.now()) / 86400000
        )
      )
    : undefined;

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

      {/* No celular as AÇÕES vêm primeiro (order-1) e o texto depois: com a
          ordem original, enviar um contrato para assinatura exigia rolar o
          documento jurídico inteiro até o fim para achar o botão. No
          computador a lateral volta para a direita. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_300px] print:block">
        {/* Este bloco é o que sai no papel / PDF (ver AcoesDocumento). */}
        <div className="order-2 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 lg:order-1 print:border-0 print:p-0">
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
              {contrato.auditoriaAssinatura &&
                contrato.auditoriaAssinatura.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      Trilha de auditoria
                    </p>
                    <ul className="mt-1 space-y-0.5 text-[11px] text-neutral-600">
                      {contrato.auditoriaAssinatura.map((evento, i) => (
                        <li key={`${evento.tipo}-${i}`}>
                          {new Intl.DateTimeFormat("pt-BR", {
                            dateStyle: "short",
                            timeStyle: "short",
                          }).format(new Date(evento.dataHoraISO))}{" "}
                          — {ROTULO_EVENTO[evento.tipo] ?? evento.tipo}
                          {evento.ip ? ` · IP ${evento.ip}` : ""}
                          {evento.navegador ? ` · ${evento.navegador}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {contrato.assinatura.termoAceito && (
                <p className="mt-3 text-[11px] italic leading-snug text-neutral-500">
                  Termo aceito no ato: &ldquo;{contrato.assinatura.termoAceito}&rdquo;
                </p>
              )}

              <p className="mt-2 text-[11px] leading-snug text-neutral-400">
                Assinatura eletrônica simples, admitida entre as partes nos
                termos do art. 10, § 2º, da MP 2.200-2/2001 e dos arts. 107 e
                219 do Código Civil. A integridade pode ser conferida em
                /verificar com o código acima.
              </p>
            </div>
          )}
        </div>

        <aside className="order-1 space-y-4 lg:order-2 print:hidden">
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
            linkExpirado={linkExpirado}
            diasParaExpirar={diasParaExpirar}
          />
        </aside>
      </div>
    </div>
  );
}
