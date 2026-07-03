"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { aceitarPropostaAction, recusarPropostaAction } from "./actions";

export function AceitarPropostaForm({ token }: { token: string }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState<"aceitar" | "recusar" | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function aceitar() {
    setEnviando("aceitar");
    setErro(null);
    try {
      await aceitarPropostaAction(token);
      router.refresh();
    } catch {
      setErro("Não foi possível registrar sua resposta. Tente novamente.");
      setEnviando(null);
    }
  }

  async function recusar() {
    setEnviando("recusar");
    setErro(null);
    try {
      await recusarPropostaAction(token);
      router.refresh();
    } catch {
      setErro("Não foi possível registrar sua resposta. Tente novamente.");
      setEnviando(null);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-neutral-900">O que você decide sobre esta proposta?</p>
      <div className="flex gap-3">
        <button
          onClick={aceitar}
          disabled={enviando !== null}
          className="flex-1 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando === "aceitar" ? "Registrando…" : "Aceitar proposta"}
        </button>
        <button
          onClick={recusar}
          disabled={enviando !== null}
          className="flex-1 rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enviando === "recusar" ? "Registrando…" : "Recusar"}
        </button>
      </div>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  );
}
