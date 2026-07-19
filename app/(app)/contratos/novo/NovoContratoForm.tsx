"use client";

import { useState } from "react";
import { SeletorHora } from "@/components/SeletorHora";
import { QuestionarioPersonalizacao } from "@/components/QuestionarioPersonalizacao";
import { ContractTemplate } from "@/lib/contractTemplates";
import { Cliente } from "@/lib/types";
import { criarContratoAction } from "./actions";

export function NovoContratoForm({
  clientes,
  templates,
  clienteIdInicial,
  clienteNovoNomeInicial,
  clienteNovoTelefoneInicial,
  tituloInicial,
  escopoInicial,
  dataAgendadaInicial,
  horaAgendadaInicial,
}: {
  clientes: Cliente[];
  templates: ContractTemplate[];
  clienteIdInicial?: string;
  clienteNovoNomeInicial?: string;
  clienteNovoTelefoneInicial?: string;
  tituloInicial?: string;
  escopoInicial?: string;
  dataAgendadaInicial?: string;
  horaAgendadaInicial?: string;
}) {
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [clienteId, setClienteId] = useState<string>(
    clienteIdInicial ?? clientes[0]?.id ?? "__novo__"
  );
  const [horaAgendada, setHoraAgendada] = useState(horaAgendadaInicial ?? "");
  const [respostasQuestionario, setRespostasQuestionario] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const templateSelecionado = templates.find((t) => t.id === templateId);

  return (
    <form
      action={async (formData) => {
        setEnviando(true);
        setErro(null);
        try {
          // Em caso de sucesso a própria action redireciona pra página do
          // contrato criado — o try/catch existe pra erro de validação ou
          // de rede não deixar o botão travado em "Gerando contrato…"
          // sem nenhuma explicação.
          await criarContratoAction(formData);
        } catch (e) {
          setErro(
            e instanceof Error && e.message
              ? e.message
              : "Não foi possível gerar o contrato. Confira os dados e tente de novo."
          );
          setEnviando(false);
        }
      }}
      className="grid gap-6 lg:grid-cols-[1fr_320px]"
    >
      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-neutral-700">
            Modelo de contrato
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {templates.map((t) => (
              <label
                key={t.id}
                className={`cursor-pointer rounded-lg border p-3 text-sm transition-colors ${
                  templateId === t.id
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-neutral-200 hover:bg-neutral-50"
                }`}
              >
                <input
                  type="radio"
                  name="templateId"
                  value={t.id}
                  checked={templateId === t.id}
                  onChange={() => setTemplateId(t.id)}
                  className="sr-only"
                />
                <p className="font-medium text-neutral-900">{t.nome}</p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {t.descricaoCurta}
                </p>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            Cliente
          </label>
          <select
            name="clienteId"
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
            <option value="__novo__">+ Cadastrar novo cliente</option>
          </select>
        </div>

        {clienteId === "__novo__" && (
          <div className="grid gap-3 rounded-lg border border-dashed border-neutral-300 p-3 sm:grid-cols-2">
            <input
              name="clienteNovoNome"
              defaultValue={clienteNovoNomeInicial}
              placeholder="Nome / razão social"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            <input
              name="clienteNovoDoc"
              placeholder="CPF ou CNPJ"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            <input
              name="clienteNovoEmail"
              placeholder="E-mail"
              type="email"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            <input
              name="clienteNovoTelefone"
              defaultValue={clienteNovoTelefoneInicial}
              placeholder="Telefone com DDD (opcional)"
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            Título do contrato
          </label>
          <input
            name="titulo"
            required
            defaultValue={tituloInicial}
            placeholder="Ex.: Identidade visual — Loja X"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            Escopo do serviço
          </label>
          <textarea
            name="escopo"
            required
            rows={3}
            defaultValue={escopoInicial}
            placeholder="Descreva em detalhe o que será entregue"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        {templateSelecionado && (
          <QuestionarioPersonalizacao
            categoria={templateSelecionado.categoria}
            respostas={respostasQuestionario}
            onChange={(chave, valor) =>
              setRespostasQuestionario((atual) => ({ ...atual, [chave]: valor }))
            }
          />
        )}
        <input
          type="hidden"
          name="respostasQuestionarioJson"
          value={JSON.stringify(respostasQuestionario)}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Valor (R$)
            </label>
            <input
              name="valor"
              type="number"
              min={0}
              step="0.01"
              required
              placeholder="1500"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Prazo (dias)
            </label>
            <input
              name="prazoDias"
              type="number"
              min={1}
              required
              placeholder="15"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Forma de pagamento
            </label>
            <input
              name="formaPagamento"
              required
              placeholder="Ex.: Pix na entrega"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            Quando vai acontecer (opcional)
          </label>
          <div className="mt-1 flex flex-wrap gap-2">
            <input
              name="dataAgendada"
              type="date"
              defaultValue={dataAgendadaInicial}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:w-56"
            />
            <SeletorHora
              name="horaAgendada"
              value={horaAgendada}
              onChange={setHoraAgendada}
              className="w-56"
            />
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Preenchendo isso, o contrato aparece na sua Agenda. Dá pra
            marcar, trocar ou tirar essa data depois também.
          </p>
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {enviando ? "Gerando contrato…" : "Gerar contrato (rascunho)"}
        </button>
      </div>

      <aside className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Sobre este modelo
        </p>
        <p className="mt-2 text-sm text-neutral-700">
          {templateSelecionado?.descricaoCurta}
        </p>
        <p className="mt-4 text-xs text-neutral-400">
          Os textos dos modelos são um rascunho inicial (ver lib/contractTemplates.ts)
          e devem passar por revisão jurídica antes de irem para produção.
        </p>
      </aside>
    </form>
  );
}
