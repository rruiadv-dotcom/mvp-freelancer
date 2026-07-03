"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { gerarContratoAction } from "./actions";

// Pergunta Sim/Não que o PRESTADOR responde quando quiser (nunca é
// automático) para transformar uma proposta já aceita pelo cliente em
// contrato de verdade. Clicar em "Não" só dispensa a pergunta — não muda
// nada nos dados. O contrato, quando gerado, nasce como rascunho, do
// mesmo jeito que um contrato criado manualmente — dá pra revisar e
// editar antes de mandar para assinatura.
export function GerarContratoProposta({ propostaId }: { propostaId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [dispensado, setDispensado] = useState(false);

  function gerar() {
    setErro(null);
    startTransition(async () => {
      try {
        await gerarContratoAction(propostaId);
        router.refresh();
      } catch {
        setErro("Não foi possível gerar o contrato. Tente novamente.");
      }
    });
  }

  if (dispensado) return null;

  return (
    <div>
      <p className="text-sm text-emerald-900">
        O cliente aceitou. Deseja criar um contrato agora, com os mesmos
        dados desta proposta?
      </p>
      <div className="mt-3 flex gap-2">
        <button
          disabled={isPending}
          onClick={gerar}
          className="flex-1 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "Gerando…" : "Sim, gerar contrato"}
        </button>
        <button
          disabled={isPending}
          onClick={() => setDispensado(true)}
          className="flex-1 rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Não, por enquanto
        </button>
      </div>
      {erro && <p className="mt-2 text-sm text-red-600">{erro}</p>}
    </div>
  );
}
