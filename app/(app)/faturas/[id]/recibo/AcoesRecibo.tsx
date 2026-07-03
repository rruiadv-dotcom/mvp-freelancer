"use client";

import { mensagemRecibo } from "@/lib/renderMensagens";
import { linkWhatsApp } from "@/lib/whatsapp";

// Duas ações sobre o recibo: "Baixar / Imprimir" usa o próprio recurso de
// impressão do navegador (window.print) — na caixa de diálogo, a pessoa
// escolhe "Salvar como PDF" e pronto, sem precisar de nenhuma biblioteca
// extra. "Enviar pelo WhatsApp" abre a conversa com o cliente já com uma
// mensagem pronta; o arquivo em si (o PDF salvo) precisa ser anexado à
// mão, porque o link do WhatsApp não permite anexar arquivo sozinho.
export function AcoesRecibo({
  clienteTelefone,
  clienteNome,
  titulo,
  valor,
}: {
  clienteTelefone?: string;
  clienteNome: string;
  titulo: string;
  valor: number;
}) {
  const mensagem = mensagemRecibo({ clienteNome, titulo, valor });

  return (
    <div className="flex gap-2">
      <button
        onClick={() => window.print()}
        className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800"
      >
        🖨️ Baixar / Imprimir (PDF)
      </button>
      <a
        href={linkWhatsApp(mensagem, clienteTelefone)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        📱 Enviar pelo WhatsApp
      </a>
    </div>
  );
}
