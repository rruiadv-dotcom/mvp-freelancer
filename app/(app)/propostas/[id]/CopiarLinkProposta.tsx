"use client";

import { useState } from "react";
import { linkWhatsApp } from "@/lib/whatsapp";
import { mensagemOrcamento } from "@/lib/renderMensagens";
import { Proposta } from "@/lib/types";

export function CopiarLinkProposta({
  link,
  proposta,
  prestadorNome,
}: {
  link: string;
  proposta: Pick<
    Proposta,
    "clienteNome" | "titulo" | "escopo" | "valor" | "dataAgendada" | "horaAgendada"
  >;
  prestadorNome: string;
}) {
  const [copiado, setCopiado] = useState(false);
  const linkCompleto =
    typeof window !== "undefined" ? window.location.origin + link : link;
  const mensagem = mensagemOrcamento(proposta, { nome: prestadorNome }, linkCompleto);

  function copiar() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.origin + link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Enviar ao cliente
      </p>

      <a
        href={linkWhatsApp(mensagem)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        <span aria-hidden>📱</span> Enviar no WhatsApp
      </a>

      <button
        onClick={copiar}
        className="w-full rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        {copiado ? "Link copiado!" : "Ou copiar o link"}
      </button>

      <details className="text-xs text-neutral-500">
        <summary className="cursor-pointer select-none">Ver mensagem que será enviada</summary>
        <p className="mt-2 whitespace-pre-wrap rounded-md bg-neutral-50 p-2">{mensagem}</p>
      </details>
    </div>
  );
}
