import { notFound } from "next/navigation";
import { formatBRL, formatDataCurta } from "@/components/SummaryCard";
import { valorPorExtensoSimples } from "@/lib/renderContract";
import {
  getCliente,
  getContrato,
  getFatura,
  getPrestadorAtual,
} from "@/lib/mockStore";
import { AcoesRecibo } from "./AcoesRecibo";

// Recibo de uma prestação de serviço já paga — pensado pra imprimir ou
// "salvar como PDF" direto do navegador (ver AcoesRecibo, botão
// "Baixar / Imprimir") e depois anexar no WhatsApp do cliente. Só existe
// para faturas já "paga": recibo é comprovante de um pagamento que já
// aconteceu, não de uma cobrança em aberto.
export default async function ReciboFaturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fatura = await getFatura(id);
  if (!fatura || fatura.status !== "paga") notFound();

  const [contrato, prestador] = await Promise.all([
    getContrato(fatura.contratoId),
    getPrestadorAtual(),
  ]);
  const cliente = contrato ? await getCliente(contrato.clienteId) : undefined;

  const tituloServico = contrato?.titulo ?? "Serviço prestado";
  const dataPagamento = fatura.pagaEm ? formatDataCurta(fatura.pagaEm) : "—";
  const numeroRecibo = fatura.id.replace(/^fat_/, "").toUpperCase();
  const documentoCliente = cliente?.documento && cliente.documento !== "—" ? cliente.documento : undefined;

  // Dados do prestador nem sempre estão preenchidos (workspace novo, ver
  // /configuracoes) — cada linha abaixo só aparece se tiver conteúdo, pra
  // nunca deixar pontuação solta (ex.: "CPF: ", "/,") no recibo.
  const documentoPrestador = prestador.cnpjMei || prestador.cpf || "";
  const rotuloDocumentoPrestador = prestador.cnpjMei ? "CNPJ" : "CPF";
  const localidadePrestador = [prestador.cidade, prestador.uf]
    .filter(Boolean)
    .join("/");
  const localidadeETelefone = [localidadePrestador, prestador.telefone]
    .filter(Boolean)
    .join(" · ");

  return (
    <div>
      <div className="mb-4 flex items-center justify-between print:hidden">
        <p className="text-sm text-neutral-500">
          Recibo de pagamento — prestação de serviço concluída.
        </p>
        <AcoesRecibo
          clienteTelefone={cliente?.telefone}
          clienteNome={fatura.clienteNome}
          titulo={tituloServico}
          valor={fatura.valor}
        />
      </div>

      <div className="mx-auto max-w-2xl rounded-xl border border-neutral-300 bg-white p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
          <div>
            <p className="text-lg font-semibold text-neutral-900">{prestador.nome}</p>
            {documentoPrestador && (
              <p className="text-xs text-neutral-500">
                {rotuloDocumentoPrestador}: {documentoPrestador}
              </p>
            )}
            {localidadeETelefone && (
              <p className="text-xs text-neutral-500">{localidadeETelefone}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
              Recibo nº
            </p>
            <p className="text-sm font-medium text-neutral-900">{numeroRecibo}</p>
            <p className="mt-1 text-xs text-neutral-500">{dataPagamento}</p>
          </div>
        </div>

        <h1 className="mt-6 text-center text-2xl font-bold uppercase tracking-wide text-neutral-900">
          Recibo
        </h1>

        <div className="mt-4 rounded-lg bg-neutral-50 p-4 text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            Valor recebido
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-700">
            {formatBRL(fatura.valor)}
          </p>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-neutral-800">
          Recebi de <strong>{fatura.clienteNome}</strong>
          {documentoCliente ? `, portador(a) do documento ${documentoCliente},` : ","} a
          quantia de <strong>{formatBRL(fatura.valor)}</strong> (
          {valorPorExtensoSimples(fatura.valor)}), referente à prestação do
          serviço de <strong>&ldquo;{tituloServico}&rdquo;</strong>.
        </p>

        <p className="mt-3 text-sm text-neutral-800">
          Para maior clareza, firmo o presente recibo, dando plena, geral e
          irrevogável quitação pelo valor acima descrito.
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-neutral-200 pt-4 text-sm">
          <div>
            <dt className="text-xs text-neutral-500">Data do pagamento</dt>
            <dd className="font-medium text-neutral-900">{dataPagamento}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Forma de recebimento</dt>
            <dd className="font-medium text-neutral-900">
              {fatura.formaRecebimento === "pix_asaas" ? "Pix" : "Outro meio"}
            </dd>
          </div>
        </dl>

        <div className="mt-12 text-center">
          <p className="mx-auto w-64 border-t border-neutral-400 pt-2 text-sm text-neutral-800">
            {prestador.nome}
          </p>
          {documentoPrestador && (
            <p className="text-xs text-neutral-500">{documentoPrestador}</p>
          )}
        </div>

        <p className="mt-8 text-center text-xs text-neutral-400">
          {localidadePrestador ? `${localidadePrestador}, ` : ""}
          {dataPagamento}.
        </p>
      </div>
    </div>
  );
}
