"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { formatBRL } from "@/components/SummaryCard";
import { SeletorHora } from "@/components/SeletorHora";
import { ItemAgenda } from "@/lib/types";
import { linkWhatsApp } from "@/lib/whatsapp";
import { mensagemLembreteCompromisso } from "@/lib/renderMensagens";
import { atualizarCompromissoAction, excluirCompromissoAction } from "./actions";

// Um item da lista do dia selecionado no calendário. Pode vir de um
// Contrato (só leitura aqui — edita-se na página do contrato) ou ser um
// compromisso avulso (editável e excluível direto aqui). Os dois ganham
// um botão de lembrete por WhatsApp quando há telefone do cliente.
export function ItemAgendaCard({ item }: { item: ItemAgenda }) {
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [titulo, setTitulo] = useState(item.titulo);
  const [data, setData] = useState(item.data);
  const [hora, setHora] = useState(item.hora ?? "");
  const [clienteNome, setClienteNome] = useState(item.clienteNome ?? "");
  const [clienteTelefone, setClienteTelefone] = useState(item.clienteTelefone ?? "");
  const [observacoes, setObservacoes] = useState(item.observacoes ?? "");

  const mensagem = mensagemLembreteCompromisso(item);

  function salvar() {
    if (!item.compromissoId || !titulo.trim() || !data) return;
    setErro(null);
    startTransition(async () => {
      try {
        await atualizarCompromissoAction(item.compromissoId as string, {
          titulo: titulo.trim(),
          data,
          hora: hora || undefined,
          clienteNome: clienteNome.trim() || undefined,
          clienteTelefone: clienteTelefone.trim() || undefined,
          observacoes: observacoes.trim() || undefined,
        });
        setEditando(false);
      } catch {
        setErro("Não foi possível salvar o compromisso. Tente de novo.");
      }
    });
  }

  function excluir() {
    if (!item.compromissoId) return;
    setErro(null);
    startTransition(async () => {
      try {
        await excluirCompromissoAction(item.compromissoId as string);
      } catch {
        setErro("Não foi possível excluir. Tente de novo.");
        setConfirmandoExclusao(false);
      }
    });
  }

  if (editando) {
    return (
      <div className="space-y-2 rounded-xl border border-neutral-200 bg-white p-3">
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="O que é o compromisso?"
          className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
          <SeletorHora value={hora} onChange={setHora} className="w-40" />
        </div>
        <input
          value={clienteNome}
          onChange={(e) => setClienteNome(e.target.value)}
          placeholder="Cliente (opcional)"
          className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        <input
          value={clienteTelefone}
          onChange={(e) => setClienteTelefone(e.target.value)}
          placeholder="Telefone com DDD (opcional, pra mandar lembrete)"
          className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        <textarea
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
          placeholder="Observações (opcional)"
          rows={2}
          className="w-full rounded-md border border-neutral-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        {erro && <p className="text-xs text-red-600">{erro}</p>}
        <div className="flex gap-2">
          <button
            disabled={isPending || !titulo.trim() || !data}
            onClick={salvar}
            className="flex-1 rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            Salvar
          </button>
          <button
            disabled={isPending}
            onClick={() => setEditando(false)}
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-neutral-900">{item.titulo}</p>
          {item.clienteNome && (
            <p className="text-xs text-neutral-500">{item.clienteNome}</p>
          )}
        </div>
        {item.hora && <span className="text-xs text-neutral-400">{item.hora}</span>}
      </div>

      {item.valor !== undefined && (
        <p className="mt-1 text-xs text-neutral-400">{formatBRL(item.valor)}</p>
      )}
      {item.observacoes && (
        <p className="mt-1 text-xs text-neutral-500">{item.observacoes}</p>
      )}
      {erro && <p className="mt-1 text-xs text-red-600">{erro}</p>}

      <div className="mt-2 flex flex-wrap gap-2">
        {item.clienteTelefone && (
          <a
            href={linkWhatsApp(mensagem, item.clienteTelefone)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <span aria-hidden>📱</span> Enviar lembrete
          </a>
        )}

        {item.origem === "contrato" && item.contratoId && (
          <Link
            href={`/contratos/${item.contratoId}`}
            className="min-h-[40px] rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
          >
            Ver contrato
          </Link>
        )}

        {item.origem === "avulso" && !confirmandoExclusao && (
          <>
            <button
              onClick={() => setEditando(true)}
              className="min-h-[40px] rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Editar
            </button>
            <button
              onClick={() => setConfirmandoExclusao(true)}
              className="min-h-[40px] rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Excluir
            </button>
          </>
        )}

        {item.origem === "avulso" && confirmandoExclusao && (
          <>
            <button
              disabled={isPending}
              onClick={excluir}
              className="min-h-[40px] rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              Confirmar exclusão
            </button>
            <button
              disabled={isPending}
              onClick={() => setConfirmandoExclusao(false)}
              className="min-h-[40px] rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
