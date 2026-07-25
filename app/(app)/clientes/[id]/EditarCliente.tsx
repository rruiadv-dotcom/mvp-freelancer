"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Cliente } from "@/lib/types";
import { atualizarClienteAction, excluirClienteAction } from "./actions";

// Corrigir os dados de um cliente já cadastrado — em especial o telefone,
// que é o que faz os atalhos de WhatsApp funcionarem no app inteiro.
// Antes não existia nenhuma tela de edição: um dígito errado no cadastro
// não tinha conserto pela interface.
export function EditarCliente({ cliente }: { cliente: Cliente }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editando, setEditando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [nome, setNome] = useState(cliente.nome);
  const [documento, setDocumento] = useState(
    cliente.documento === "—" ? "" : cliente.documento
  );
  const [email, setEmail] = useState(cliente.email === "—" ? "" : cliente.email);
  const [telefone, setTelefone] = useState(cliente.telefone ?? "");

  function salvar() {
    setErro(null);
    startTransition(async () => {
      try {
        await atualizarClienteAction(cliente.id, {
          nome: nome.trim(),
          documento: documento.trim(),
          email: email.trim(),
          telefone: telefone.trim() || undefined,
        });
        setEditando(false);
        router.refresh();
      } catch (e) {
        setErro(
          e instanceof Error && e.message
            ? e.message
            : "Não foi possível salvar. Tente de novo."
        );
      }
    });
  }

  function excluir() {
    setErro(null);
    startTransition(async () => {
      try {
        await excluirClienteAction(cliente.id);
      } catch (e) {
        setErro(
          e instanceof Error && e.message
            ? e.message
            : "Não foi possível excluir este cliente."
        );
        setConfirmandoExclusao(false);
      }
    });
  }

  if (!editando) {
    return (
      <div className="space-y-2">
        <button
          onClick={() => setEditando(true)}
          className="w-full rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Corrigir dados do cliente
        </button>
        {!cliente.telefone && (
          <p className="text-xs text-amber-700">
            Sem telefone cadastrado — por isso os atalhos de WhatsApp não
            aparecem para este cliente.
          </p>
        )}
        {erro && <p className="text-xs text-red-600">{erro}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Corrigir dados
      </p>

      <Campo label="Nome / razão social" valor={nome} onChange={setNome} />
      <Campo label="CPF ou CNPJ" valor={documento} onChange={setDocumento} />
      <Campo label="E-mail" valor={email} onChange={setEmail} type="email" />
      <Campo
        label="Telefone com DDD"
        valor={telefone}
        onChange={setTelefone}
        placeholder="(11) 90000-0000"
        ajuda="É o que faz os botões de WhatsApp funcionarem."
      />

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      <div className="flex gap-2 pt-1">
        <button
          disabled={isPending || !nome.trim()}
          onClick={salvar}
          className="flex-1 rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "Salvando…" : "Salvar"}
        </button>
        <button
          disabled={isPending}
          onClick={() => {
            setEditando(false);
            setErro(null);
          }}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
        >
          Cancelar
        </button>
      </div>

      <div className="border-t border-neutral-200 pt-3">
        {confirmandoExclusao ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-600">Excluir este cliente?</span>
            <button
              disabled={isPending}
              onClick={excluir}
              className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              Sim, excluir
            </button>
            <button
              disabled={isPending}
              onClick={() => setConfirmandoExclusao(false)}
              className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Não
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmandoExclusao(true)}
            className="text-xs text-red-700 underline hover:text-red-900"
          >
            Excluir cliente
          </button>
        )}
      </div>
    </div>
  );
}

function Campo({
  label,
  valor,
  onChange,
  type = "text",
  placeholder,
  ajuda,
}: {
  label: string;
  valor: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  ajuda?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-600">{label}</label>
      <input
        type={type}
        value={valor}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      />
      {ajuda && <p className="mt-0.5 text-[11px] text-neutral-400">{ajuda}</p>}
    </div>
  );
}
