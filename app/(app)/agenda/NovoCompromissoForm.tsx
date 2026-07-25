"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { criarCompromissoAction } from "./actions";
import { useReconhecimentoVoz } from "@/lib/useReconhecimentoVoz";
import { interpretarComandoVoz } from "@/lib/parseComandoVozAgenda";
import { mensagemLembreteCompromisso } from "@/lib/renderMensagens";
import { linkWhatsApp } from "@/lib/whatsapp";
import { SeletorHora } from "@/components/SeletorHora";
import { Compromisso } from "@/lib/types";

// Botão "+ Novo compromisso" que abre um formulário simples pra marcar
// qualquer coisa na Agenda — não precisa ter contrato nem cliente
// cadastrado. Já vem com a data do dia selecionado no calendário. Depois
// de salvar, mostra atalhos pra virar esse mesmo combinado num orçamento
// ou contrato formal (ou só mandar um lembrete), sem precisar redigitar
// nome do cliente, data e horário.
export function NovoCompromissoForm({ dataInicial }: { dataInicial: string }) {
  const [isPending, startTransition] = useTransition();
  const { suportado, ouvindo, erro: erroVoz, ouvir } = useReconhecimentoVoz();
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [data, setData] = useState(dataInicial);
  const [hora, setHora] = useState("");
  const [clienteNome, setClienteNome] = useState("");
  const [clienteTelefone, setClienteTelefone] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [avisoVoz, setAvisoVoz] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<Compromisso | null>(null);

  function ditarCompromisso() {
    setAvisoVoz(null);
    ouvir((texto) => {
      const interpretado = interpretarComandoVoz(texto);
      setTitulo(interpretado.titulo);
      if (interpretado.data) setData(interpretado.data);
      if (interpretado.hora) setHora(interpretado.hora);
      setAvisoVoz(
        interpretado.data || interpretado.hora
          ? "Confira a data e o horário abaixo — foram reconhecidos automaticamente."
          : "Não consegui identificar data/horário na fala — preencha abaixo."
      );
    });
  }

  function criar() {
    if (!titulo.trim() || !data) return;
    setErro(null);
    startTransition(async () => {
      try {
        const compromisso = await criarCompromissoAction({
          titulo: titulo.trim(),
          data,
          hora: hora || undefined,
          clienteNome: clienteNome.trim() || undefined,
          clienteTelefone: clienteTelefone.trim() || undefined,
          observacoes: observacoes.trim() || undefined,
        });
        setSalvo(compromisso);
        setTitulo("");
        setHora("");
        setClienteNome("");
        setClienteTelefone("");
        setObservacoes("");
        setAvisoVoz(null);
      } catch {
        setErro("Não foi possível salvar o compromisso. Tente de novo.");
      }
    });
  }

  function novoCompromisso() {
    setSalvo(null);
    setAberto(true);
  }

  if (salvo) {
    const paramsBase = new URLSearchParams();
    if (salvo.clienteNome) paramsBase.set("clienteNome", salvo.clienteNome);
    paramsBase.set("escopo", salvo.titulo);
    paramsBase.set("dataAgendada", salvo.data);
    if (salvo.hora) paramsBase.set("horaAgendada", salvo.hora);

    const paramsContrato = new URLSearchParams(paramsBase);
    paramsContrato.set("titulo", salvo.titulo);
    if (salvo.clienteTelefone) paramsContrato.set("clienteTelefone", salvo.clienteTelefone);

    const mensagemLembrete = mensagemLembreteCompromisso(salvo);

    return (
      <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
        <p className="text-sm font-medium text-emerald-900">
          ✓ Compromisso salvo: {salvo.titulo}
        </p>
        <p className="text-xs text-emerald-700">
          Quer transformar isso num orçamento ou contrato agora? Os dados já
          vão preenchidos.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href={`/propostas/novo?${paramsBase.toString()}`}
            className="rounded-md border border-emerald-600 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
          >
            Gerar orçamento
          </Link>
          <Link
            href={`/contratos/novo?${paramsContrato.toString()}`}
            className="rounded-md border border-emerald-600 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
          >
            Gerar contrato
          </Link>
          {salvo.clienteTelefone && (
            <a
              href={linkWhatsApp(mensagemLembrete, salvo.clienteTelefone)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
            >
              <span aria-hidden>📱</span> Enviar lembrete
            </a>
          )}
        </div>
        <button
          onClick={novoCompromisso}
          className="text-xs font-medium text-emerald-700 underline hover:text-emerald-900"
        >
          + Adicionar outro compromisso
        </button>
      </div>
    );
  }

  if (!aberto) {
    return (
      <button
        onClick={() => setAberto(true)}
        className="w-full rounded-md border border-dashed border-emerald-300 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
      >
        + Novo compromisso
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-neutral-200 bg-white p-3">
      {suportado && (
        <button
          type="button"
          onClick={ditarCompromisso}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
            ouvindo
              ? "border-red-400 bg-red-50 text-red-700"
              : "border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          <span className="text-lg" aria-hidden>
            {ouvindo ? "🎙️" : "🎤"}
          </span>
          {ouvindo
            ? "Ouvindo… fale o compromisso"
            : "Toque e fale o compromisso (o quê, dia e horário)"}
        </button>
      )}
      {avisoVoz && <p className="text-xs text-emerald-700">{avisoVoz}</p>}
      {erroVoz && (
        <p className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
          {erroVoz}
        </p>
      )}
      {erro && <p className="text-xs text-red-600">{erro}</p>}
      <input
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="O que é o compromisso?"
        autoFocus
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
      <div className="flex gap-2">
        <button
          disabled={isPending || !titulo.trim() || !data}
          onClick={criar}
          className="flex-1 rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isPending ? "Salvando…" : "Salvar compromisso"}
        </button>
        <button
          disabled={isPending}
          onClick={() => {
            setAvisoVoz(null);
            setAberto(false);
          }}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
