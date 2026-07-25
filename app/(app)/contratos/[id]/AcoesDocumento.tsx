"use client";

import { Contrato } from "@/lib/types";
import { linkWhatsApp } from "@/lib/whatsapp";
import { mensagemCopiaContrato } from "@/lib/renderMensagens";

/**
 * Salvar/imprimir o contrato e mandar a cópia para o cliente.
 *
 * O recibo já tinha isso desde o início; o contrato — que é o documento
 * de maior peso jurídico e o que o cliente costuma pedir uma via — não
 * tinha nenhuma saída em papel ou PDF. Usa o próprio recurso de impressão
 * do navegador (na caixa de diálogo, "Salvar como PDF"), sem depender de
 * nenhuma biblioteca extra. O que sai impresso é controlado pelas classes
 * `print:` da página do contrato.
 */
export function AcoesDocumento({
  contrato,
  clienteTelefone,
}: {
  contrato: Contrato;
  clienteTelefone?: string;
}) {
  const assinado = Boolean(contrato.assinatura);

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        🖨️ Baixar / Imprimir (PDF)
      </button>
      {assinado && (
        <a
          href={linkWhatsApp(mensagemCopiaContrato(contrato), clienteTelefone)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
        >
          📱 Enviar cópia ao cliente
        </a>
      )}
    </div>
  );
}
