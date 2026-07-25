import Link from "next/link";

/**
 * Aviso de dados cadastrais faltando, mostrado ONDE a falta importa —
 * ao criar um orçamento ou contrato e antes de mandar o cliente assinar.
 * Antes, esse aviso só existia dentro de /configuracoes, tela em que um
 * workspace novo normalmente nunca entra: o contrato saía com a
 * qualificação das partes em branco e ninguém era avisado.
 */
export function AvisoCadastroIncompleto({
  faltando,
  contexto = "Este documento",
}: {
  faltando: string[];
  contexto?: string;
}) {
  if (faltando.length === 0) return null;

  const lista =
    faltando.length === 1
      ? faltando[0]
      : `${faltando.slice(0, -1).join(", ")} e ${faltando[faltando.length - 1]}`;

  return (
    <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3">
      <p className="text-sm font-medium text-amber-900">
        Faltam seus dados: {lista}.
      </p>
      <p className="mt-0.5 text-xs text-amber-800">
        {contexto} sai com esses campos em branco no lugar da sua
        qualificação — o que enfraquece o documento.
      </p>
      <Link
        href="/configuracoes"
        className="mt-2 inline-flex rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
      >
        Completar meus dados
      </Link>
    </div>
  );
}
