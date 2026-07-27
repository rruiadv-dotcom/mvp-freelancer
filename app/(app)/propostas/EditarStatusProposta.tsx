"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { StatusPropostaBadge } from "@/components/StatusBadge";
import { StatusProposta } from "@/lib/types";
import { definirStatusManualPropostaAction } from "./actions";

// Além do link público que o cliente usa pra aceitar/recusar, dá pra
// registrar (ou corrigir) a resposta manualmente aqui — útil quando o
// cliente respondeu por telefone, WhatsApp ou pessoalmente, ou quando
// ele muda de ideia depois de já ter respondido (de última hora ou
// meses depois). Por isso o botão "Alterar" fica sempre visível,
// qualquer que seja o status atual — a única exceção é quando já existe
// um contrato gerado a partir desta proposta, caso em que o status fica
// travado (ver definirStatusManualProposta em lib/mockStore.ts).
export function EditarStatusProposta({
  propostaId,
  status,
  contratoGeradoId,
}: {
  propostaId: string;
  status: StatusProposta;
  contratoGeradoId?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [aberto, setAberto] = useState(false);
  const [confirmando, setConfirmando] = useState<StatusProposta | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function aplicar(novoStatus: "aceita" | "recusada") {
    setErro(null);
    startTransition(async () => {
      try {
        await definirStatusManualPropostaAction(propostaId, novoStatus);
        setAberto(false);
        setConfirmando(null);
        router.refresh();
      } catch {
        setErro("Não foi possível atualizar o status.");
        setConfirmando(null);
      }
    });
  }

  if (contratoGeradoId) {
    return <StatusPropostaBadge status={status} />;
  }

  const opcoes = (["aceita", "recusada"] as const).filter((s) => s !== status);

  if (confirmando) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-neutral-500">
          Marcar como {confirmando === "aceita" ? "aceita" : "recusada"}?
        </span>
        <button
          disabled={isPending}
          onClick={() => aplicar(confirmando as "aceita" | "recusada")}
          className="min-h-[40px] rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "…" : "Sim"}
        </button>
        <button
          disabled={isPending}
          onClick={() => setConfirmando(null)}
          className="min-h-[40px] rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
        >
          Não
        </button>
      </div>
    );
  }

  if (aberto) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          {opcoes.map((s) => (
            <button
              key={s}
              onClick={() => setConfirmando(s)}
              className={
                s === "aceita"
                  ? "rounded-md border border-emerald-600 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                  : "rounded-md border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
              }
            >
              Marcar {s}
            </button>
          ))}
          <button
            onClick={() => setAberto(false)}
            className="text-xs text-neutral-400 underline hover:text-neutral-600"
          >
            Cancelar
          </button>
        </div>
        {erro && <p className="text-xs text-red-600">{erro}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <StatusPropostaBadge status={status} />
      <button
        onClick={() => setAberto(true)}
        className="text-xs text-neutral-400 underline hover:text-neutral-600"
      >
        Alterar
      </button>
    </div>
  );
}
