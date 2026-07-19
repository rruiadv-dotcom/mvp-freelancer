import { notFound } from "next/navigation";
import { getContratoPorToken } from "@/lib/mockStore";
import { formatBRL } from "@/components/SummaryCard";
import { formatDataLonga } from "@/lib/agendaUtil";
import { AssinaturaForm } from "./AssinaturaForm";

// Página PÚBLICA — é o link que o cliente do freelancer recebe. Não usa o
// layout com menu lateral (Shell), porque quem abre não tem conta no app.
export default async function AssinarPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const contrato = await getContratoPorToken(token);
  if (!contrato) notFound();

  const jaAssinado = Boolean(contrato.assinatura);

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm text-neutral-500">
            Assinatura de contrato via Freela Contratos
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <h1 className="text-lg font-semibold text-neutral-900">
            {contrato.titulo}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Valor: {formatBRL(contrato.valor)} · Quando:{" "}
            {contrato.dataAgendada
              ? `${formatDataLonga(contrato.dataAgendada)}${
                  contrato.horaAgendada ? ` às ${contrato.horaAgendada}` : ""
                }`
              : "A combinar"}
          </p>
          <pre className="mt-4 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-md bg-neutral-50 p-4 font-sans text-sm leading-relaxed text-neutral-800">
            {contrato.textoContrato}
          </pre>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5">
          {jaAssinado ? (
            <div className="text-center">
              <p className="text-emerald-700 font-medium">
                ✓ Este contrato já foi assinado.
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Assinado por {contrato.assinatura?.nomeDeclarado}
              </p>
            </div>
          ) : contrato.status === "aguardando_assinatura" ? (
            <AssinaturaForm token={token} />
          ) : (
            <p className="text-center text-sm text-neutral-500">
              {contrato.status === "cancelado"
                ? "Este contrato foi cancelado e não pode mais ser assinado."
                : "Este contrato ainda não está disponível para assinatura — o prestador está finalizando o texto. Você recebe o link definitivo quando estiver pronto."}
            </p>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-neutral-400">
          Assinatura eletrônica simples, nos termos da Lei 14.063/2020 e da
          Medida Provisória 2.200-2/2001. Ao assinar, seu nome, documento,
          e-mail, IP e horário ficam registrados junto ao contrato.
        </p>
      </div>
    </div>
  );
}
