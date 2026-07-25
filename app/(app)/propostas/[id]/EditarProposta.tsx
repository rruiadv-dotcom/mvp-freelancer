"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { QuestionarioPersonalizacao } from "@/components/QuestionarioPersonalizacao";
import { SeletorDataHoraAgenda } from "@/components/SeletorDataHoraAgenda";
import { ItemAgenda, Proposta } from "@/lib/types";
import { diasEntreHojeE } from "@/lib/agendaUtil";
import { atualizarPropostaAction } from "./actions";

// Só aparece enquanto a proposta ainda está "enviada" — depois que o
// cliente responde, os dados ficam travados (ele já decidiu com base
// naquilo que viu).
export function EditarProposta({
  proposta,
  agenda,
}: {
  proposta: Proposta;
  agenda: ItemAgenda[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [clienteNome, setClienteNome] = useState(proposta.clienteNome);
  const [clienteEmail, setClienteEmail] = useState(proposta.clienteEmail ?? "");
  const [titulo, setTitulo] = useState(proposta.titulo);
  const [escopo, setEscopo] = useState(proposta.escopo);
  const [valor, setValor] = useState(String(proposta.valor));
  const [formaPagamento, setFormaPagamento] = useState(proposta.formaPagamento);
  const [dataAgendada, setDataAgendada] = useState(proposta.dataAgendada ?? "");
  const [horaAgendada, setHoraAgendada] = useState(proposta.horaAgendada ?? "");
  const [respostasQuestionario, setRespostasQuestionario] = useState<
    Record<string, string>
  >(proposta.respostasQuestionario ?? {});

  function salvar() {
    setErro(null);
    startTransition(async () => {
      try {
        await atualizarPropostaAction(proposta.id, {
          clienteNome: clienteNome.trim(),
          clienteEmail: clienteEmail.trim() || undefined,
          titulo: titulo.trim(),
          escopo: escopo.trim(),
          valor: Number(valor) || 0,
          prazoDias: dataAgendada ? diasEntreHojeE(dataAgendada) : 0,
          formaPagamento: formaPagamento.trim(),
          dataAgendada: dataAgendada || undefined,
          horaAgendada: dataAgendada ? horaAgendada || undefined : undefined,
          respostasQuestionario,
        });
        setEditando(false);
        router.refresh();
      } catch {
        setErro("Não foi possível salvar as alterações. Tente novamente.");
      }
    });
  }

  if (!editando) {
    return (
      <button
        onClick={() => setEditando(true)}
        className="w-full rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        Editar orçamento
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Editar orçamento
      </p>

      <div>
        <label className="block text-xs font-medium text-neutral-600">Cliente</label>
        <input
          value={clienteNome}
          onChange={(e) => setClienteNome(e.target.value)}
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          E-mail do cliente
        </label>
        <input
          value={clienteEmail}
          onChange={(e) => setClienteEmail(e.target.value)}
          type="email"
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">Título</label>
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          O que vai ser feito
        </label>
        <textarea
          value={escopo}
          onChange={(e) => setEscopo(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Valor (R$)
        </label>
        <input
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          type="number"
          min={0}
          step="0.01"
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Forma de pagamento
        </label>
        <input
          value={formaPagamento}
          onChange={(e) => setFormaPagamento(e.target.value)}
          className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-neutral-600">
          Quando (opcional)
        </label>
        <div className="mt-1">
          <SeletorDataHoraAgenda
            agenda={agenda}
            data={dataAgendada}
            hora={horaAgendada}
            onChangeData={setDataAgendada}
            onChangeHora={setHoraAgendada}
          />
        </div>
      </div>

      <QuestionarioPersonalizacao
        categoria={proposta.categoria}
        respostas={respostasQuestionario}
        onChange={(chave, valor) =>
          setRespostasQuestionario((atual) => ({ ...atual, [chave]: valor }))
        }
      />

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <div className="flex gap-2 pt-1">
        <button
          disabled={isPending}
          onClick={salvar}
          className="flex-1 rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "Salvando…" : "Salvar alterações"}
        </button>
        <button
          disabled={isPending}
          onClick={() => setEditando(false)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-white"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
