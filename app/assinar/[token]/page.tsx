import { notFound } from "next/navigation";
import {
  getContratoPorToken,
  linkAssinaturaExpirado,
  TERMO_ACEITE_ASSINATURA,
} from "@/lib/mockStore";
import { formatBRL } from "@/components/SummaryCard";
import { formatDataLonga } from "@/lib/agendaUtil";
import { AssinaturaForm } from "./AssinaturaForm";
import { RegistrarAbertura } from "./RegistrarAbertura";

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
  const expirado = linkAssinaturaExpirado(contrato);
  const podeAssinar =
    !jaAssinado && !expirado && contrato.status === "aguardando_assinatura";

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-6 sm:py-8">
      {/* Registra a abertura do link na trilha de auditoria. */}
      {!jaAssinado && <RegistrarAbertura token={token} />}

      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm text-neutral-500">
            Assinatura de contrato via Freela Contratos
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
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

          {/* O texto rola junto com a página. Antes ficava preso num quadro
              com rolagem própria (max-h + overflow), o que no celular fazia
              o dedo mover o quadro errado e prendia a leitura. */}
          <pre className="mt-4 whitespace-pre-wrap rounded-md bg-neutral-50 p-3 font-sans text-sm leading-relaxed text-neutral-800 sm:p-4">
            {contrato.textoContrato}
          </pre>
        </div>

        <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
          {jaAssinado ? (
            <div className="text-center">
              <p className="font-medium text-emerald-700">
                ✓ Este contrato já foi assinado.
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Assinado por {contrato.assinatura?.nomeDeclarado} em{" "}
                {new Intl.DateTimeFormat("pt-BR", {
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(new Date(contrato.assinatura!.dataHoraISO))}
                .
              </p>
              <p className="mt-3 break-all rounded-md bg-neutral-50 p-2 text-xs text-neutral-500">
                Código de verificação do documento:{" "}
                <span className="font-mono">
                  {contrato.assinatura?.hashDocumento}
                </span>
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Guarde este código — com ele qualquer pessoa pode conferir, na
                página /verificar, que o contrato não foi alterado depois da
                assinatura.
              </p>
            </div>
          ) : expirado ? (
            <div className="text-center">
              <p className="font-medium text-amber-800">
                O prazo deste link venceu.
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Por segurança, os links de assinatura têm validade. Peça ao
                prestador que envie um link novo — o contrato continua o mesmo.
              </p>
            </div>
          ) : podeAssinar ? (
            <AssinaturaForm token={token} termo={TERMO_ACEITE_ASSINATURA} />
          ) : (
            <p className="text-center text-sm text-neutral-500">
              {contrato.status === "cancelado"
                ? "Este contrato foi cancelado e não pode mais ser assinado."
                : "Este contrato ainda não está disponível para assinatura — o prestador está finalizando o texto. Você recebe o link definitivo quando estiver pronto."}
            </p>
          )}
        </div>

        {/* Fundamento legal: para um contrato entre particulares, a base é a
            MP 2.200-2/2001 e a liberdade de forma do Código Civil — a Lei
            14.063/2020, antes citada aqui, trata de assinaturas em
            interações com entes públicos, atos de pessoas jurídicas e
            saúde, e não do contrato privado que este documento representa. */}
        <p className="mt-4 text-center text-xs leading-relaxed text-neutral-400">
          Assinatura eletrônica simples, admitida entre as partes nos termos do
          art. 10, § 2º, da MP 2.200-2/2001 e dos arts. 107 e 219 do Código
          Civil. Ao assinar, ficam registrados seu nome, documento e e-mail
          declarados, o endereço IP e o navegador utilizados, a data e a hora
          do aceite e a impressão digital (SHA-256) do texto assinado.
        </p>
      </div>
    </div>
  );
}
