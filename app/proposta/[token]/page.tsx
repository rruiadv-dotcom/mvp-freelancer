import Link from "next/link";
import { notFound } from "next/navigation";
import { getContratoDaPropostaPorToken, getPropostaPorToken } from "@/lib/mockStore";
import { formatBRL } from "@/components/SummaryCard";
import { formatDataLonga } from "@/lib/agendaUtil";
import { AceitarPropostaForm } from "./AceitarPropostaForm";

// Página PÚBLICA — é o link que o cliente do freelancer recebe para ver e
// responder a uma proposta. Não usa o layout com menu lateral (Shell),
// porque quem abre não tem conta no app.
export default async function PropostaPublicaPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const proposta = await getPropostaPorToken(token);
  if (!proposta) notFound();

  const contratoGerado = proposta.contratoGeradoId
    ? await getContratoDaPropostaPorToken(token)
    : undefined;

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm text-neutral-500">Proposta de prestação de serviço</p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <h1 className="text-lg font-semibold text-neutral-900">{proposta.titulo}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Valor: {formatBRL(proposta.valor)} · Quando:{" "}
            {proposta.dataAgendada
              ? `${formatDataLonga(proposta.dataAgendada)}${
                  proposta.horaAgendada ? ` às ${proposta.horaAgendada}` : ""
                }`
              : "A combinar"}
          </p>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
            {proposta.escopo}
          </p>
          <p className="mt-4 text-sm text-neutral-600">
            Forma de pagamento proposta: {proposta.formaPagamento}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5">
          {proposta.status === "enviada" && <AceitarPropostaForm token={token} />}

          {proposta.status === "aceita" && (
            <div className="text-center">
              <p className="font-medium text-emerald-700">✓ Proposta aceita.</p>
              {contratoGerado?.status === "aguardando_assinatura" ? (
                <>
                  <p className="mt-1 text-sm text-neutral-500">
                    O contrato já foi gerado com estes mesmos dados.
                  </p>
                  <Link
                    href={`/assinar/${contratoGerado.linkAssinaturaToken}`}
                    className="mt-4 inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
                  >
                    Assinar contrato agora
                  </Link>
                </>
              ) : contratoGerado ? (
                <p className="mt-1 text-sm text-neutral-500">
                  {contratoGerado.assinatura
                    ? "O contrato gerado a partir desta proposta já foi assinado."
                    : "O contrato está sendo finalizado — você recebe o link para assinar assim que estiver pronto."}
                </p>
              ) : (
                <p className="mt-1 text-sm text-neutral-500">
                  Agora é só aguardar — assim que o contrato estiver pronto,
                  você recebe o link para assinar.
                </p>
              )}
            </div>
          )}

          {proposta.status === "recusada" && (
            <p className="text-center text-sm text-neutral-500">
              Você recusou esta proposta.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
