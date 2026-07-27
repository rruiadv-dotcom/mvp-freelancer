"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { marcarFaturaComoPagaAction } from "./actions";

// Botão que aparece em faturas "pendente" ou "atrasada" — para quando o
// prestador recebeu o pagamento por fora (dinheiro, transferência etc.)
// DEPOIS que a cobrança já tinha sido gerada, e só precisa registrar que
// já entrou. Some da lista assim que a fatura vira "paga".
export function DarQuitacao({ faturaId }: { faturaId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function confirmar() {
    setErro(null);
    startTransition(async () => {
      try {
        await marcarFaturaComoPagaAction(faturaId);
        router.refresh();
      } catch {
        setErro("Não foi possível dar quitação. Tente de novo.");
        setConfirmando(false);
      }
    });
  }

  if (confirmando) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <span className="text-xs text-neutral-500">Confirma?</span>
        <button
          disabled={isPending}
          onClick={confirmar}
          className="min-h-[40px] rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "…" : "Sim"}
        </button>
        <button
          disabled={isPending}
          onClick={() => setConfirmando(false)}
          className="min-h-[40px] rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
        >
          Não
        </button>
      </div>
    );
  }

  return (
    <div className="text-right">
      <button
        onClick={() => setConfirmando(true)}
        className="min-h-[40px] rounded-md border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
      >
        Dar quitação
      </button>
      {erro && <p className="mt-1 text-xs text-red-600">{erro}</p>}
    </div>
  );
}
