import Link from "next/link";
import { verificarDocumentoPorHash } from "@/lib/mockStore";

/**
 * VERIFICAÇÃO PÚBLICA DE UM CONTRATO ASSINADO
 * ---------------------------------------------------------------------
 * Página aberta, sem login: qualquer pessoa que tenha o código impresso
 * no documento (a "impressão digital" SHA-256) pode conferir se o texto
 * continua exatamente o mesmo de quando foi assinado.
 *
 * Isso é o que permite a um terceiro — o cliente, um advogado, um juiz —
 * checar a integridade sem depender da palavra do prestador nem de acesso
 * ao sistema. De propósito, a página confirma apenas o essencial e nunca
 * exibe o texto do contrato ou dados de contato das partes.
 */
export default async function VerificarPage({
  searchParams,
}: {
  searchParams: Promise<{ codigo?: string }>;
}) {
  const { codigo } = await searchParams;
  const resultado = codigo ? await verificarDocumentoPorHash(codigo) : undefined;

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm text-neutral-500">Verificação de documento</p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <h1 className="text-lg font-semibold text-neutral-900">
            Conferir um contrato assinado
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Cole abaixo o código de verificação que aparece no rodapé do
            contrato assinado. Vamos recalcular a impressão digital do texto
            guardado e comparar com a registrada no momento da assinatura.
          </p>

          <form method="GET" className="mt-4 space-y-3">
            <input
              type="text"
              name="codigo"
              defaultValue={codigo ?? ""}
              placeholder="sha256:..."
              className="w-full rounded-md border border-neutral-300 px-3 py-3 font-mono text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 sm:py-2.5 sm:text-sm"
            >
              Verificar documento
            </button>
          </form>
        </div>

        {resultado && (
          <div
            className={`mt-4 rounded-xl border p-5 ${
              !resultado.encontrado
                ? "border-neutral-300 bg-white"
                : resultado.integro
                ? "border-emerald-300 bg-emerald-50"
                : "border-red-300 bg-red-50"
            }`}
          >
            {!resultado.encontrado ? (
              <>
                <p className="font-medium text-neutral-900">
                  Nenhum documento encontrado com esse código.
                </p>
                <p className="mt-1 text-sm text-neutral-600">
                  Confira se o código foi copiado por inteiro. Documentos ainda
                  não assinados não têm código de verificação.
                </p>
              </>
            ) : resultado.integro ? (
              <>
                <p className="font-semibold text-emerald-900">
                  ✓ Documento íntegro
                </p>
                <p className="mt-1 text-sm text-emerald-800">
                  O texto deste contrato é exatamente o mesmo que foi assinado —
                  nenhuma alteração posterior.
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-emerald-200 pt-3 text-sm">
                  <Linha rotulo="Contrato" valor={resultado.tituloContrato} />
                  <Linha rotulo="Assinado por" valor={resultado.assinadoPor} />
                  <Linha
                    rotulo="Documento declarado"
                    valor={resultado.documentoAssinante}
                  />
                  <Linha
                    rotulo="Data e hora"
                    valor={
                      resultado.dataHoraISO
                        ? new Intl.DateTimeFormat("pt-BR", {
                            dateStyle: "long",
                            timeStyle: "short",
                          }).format(new Date(resultado.dataHoraISO))
                        : undefined
                    }
                  />
                </dl>
              </>
            ) : (
              <>
                <p className="font-semibold text-red-900">
                  ⚠️ O texto não confere
                </p>
                <p className="mt-1 text-sm text-red-800">
                  Existe um documento com esse código, mas o texto guardado não
                  corresponde mais à impressão digital registrada na assinatura.
                </p>
              </>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-neutral-400">
          <Link href="/" className="underline hover:text-neutral-600">
            Freela Contratos
          </Link>
        </p>
      </div>
    </div>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor?: string }) {
  if (!valor) return null;
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <dt className="text-emerald-700">{rotulo}</dt>
      <dd className="font-medium text-emerald-900">{valor}</dd>
    </div>
  );
}
