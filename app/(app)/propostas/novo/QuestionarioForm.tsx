"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CampoQuestionario } from "@/components/CampoQuestionario";
import { SeletorDataHoraAgenda } from "@/components/SeletorDataHoraAgenda";
import { ContractTemplate } from "@/lib/contractTemplates";
import { ItemAgenda } from "@/lib/types";
import { criarPropostaAction } from "./actions";

function dataISODaquiA(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function diasEntreHojeE(dataISO: string): number {
  const hoje = new Date(dataISODaquiA(0) + "T00:00:00");
  const alvo = new Date(dataISO + "T00:00:00");
  return Math.max(0, Math.round((alvo.getTime() - hoje.getTime()) / 86400000));
}

/**
 * Questionário guiado para criar um orçamento: todos os campos ficam
 * visíveis de uma vez (nada escondido atrás de "mais detalhes"), e nenhum
 * deles é obrigatório — dá pra gerar o orçamento preenchendo só o que
 * fizer sentido naquele momento, e completar o resto depois (o orçamento
 * pode ser editado enquanto o cliente não responder). Responder por voz é
 * a ação principal nos campos de texto (ver components/CampoQuestionario).
 * Se o cliente aceitar o orçamento, um contrato pode ser gerado depois com
 * os MESMOS dados (ação manual do prestador — ver
 * lib/mockStore.ts -> gerarContratoDaProposta).
 */
export function QuestionarioForm({
  templates,
  agenda,
  clienteNomeInicial,
  escopoInicial,
  dataAgendadaInicial,
  horaAgendadaInicial,
}: {
  templates: ContractTemplate[];
  agenda: ItemAgenda[];
  clienteNomeInicial?: string;
  escopoInicial?: string;
  dataAgendadaInicial?: string;
  horaAgendadaInicial?: string;
}) {
  const router = useRouter();

  const [clienteNome, setClienteNome] = useState(clienteNomeInicial ?? "");
  const [escopo, setEscopo] = useState(escopoInicial ?? "");
  const [valor, setValor] = useState("");
  const [dataAgendada, setDataAgendada] = useState(dataAgendadaInicial ?? "");
  const [horaAgendada, setHoraAgendada] = useState(horaAgendadaInicial ?? "");

  const [templateId] = useState(templates[0]?.id ?? "");
  const [clienteEmail, setClienteEmail] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      const tituloAuto =
        escopo.length > 60 ? `${escopo.slice(0, 60).trim()}…` : escopo;
      const proposta = await criarPropostaAction({
        clienteNome: clienteNome.trim() || "Cliente",
        clienteEmail: clienteEmail || undefined,
        templateId,
        titulo: tituloAuto || "Orçamento de serviço",
        escopo: escopo || "A combinar",
        valor: Number(valor) || 0,
        prazoDias: dataAgendada ? diasEntreHojeE(dataAgendada) : 0,
        formaPagamento: formaPagamento || "Combinado diretamente com o cliente",
        dataAgendada: dataAgendada || undefined,
        horaAgendada: dataAgendada ? horaAgendada || undefined : undefined,
      });
      router.push(`/propostas/${proposta.id}`);
    } catch {
      setErro("Não foi possível gerar o orçamento. Confira os dados e tente de novo.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-6">
        <CampoQuestionario
          numero={1}
          pergunta="Qual o nome do cliente?"
          valor={clienteNome}
          onChange={setClienteNome}
          placeholder="Nome ou razão social"
          required={false}
        />

        <CampoQuestionario
          numero={2}
          pergunta="O que você vai fazer?"
          ajuda="Fale ou escreva como se estivesse explicando pro cliente."
          valor={escopo}
          onChange={setEscopo}
          multilinha
          placeholder="Descreva o serviço"
          required={false}
        />

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            3. Quanto vai cobrar (R$)?
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            placeholder="1500"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            4. Quando vai fazer?
          </label>
          <div className="mt-1.5">
            <SeletorDataHoraAgenda
              agenda={agenda}
              data={dataAgendada}
              hora={horaAgendada}
              onChangeData={setDataAgendada}
              onChangeHora={setHoraAgendada}
            />
          </div>
        </div>

        <CampoQuestionario
          numero={5}
          pergunta="E-mail do cliente (opcional)"
          valor={clienteEmail}
          onChange={setClienteEmail}
          placeholder="cliente@exemplo.com"
          comVoz={false}
          required={false}
        />

        <CampoQuestionario
          numero={6}
          pergunta="Como vai funcionar o pagamento?"
          ajuda="Se deixar em branco, usamos 'combinado diretamente com o cliente'."
          valor={formaPagamento}
          onChange={setFormaPagamento}
          placeholder="Ex.: 50% na aprovação e 50% na entrega, via Pix"
          required={false}
        />

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-md bg-emerald-700 px-5 py-3 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
        >
          {enviando ? "Gerando orçamento…" : "Gerar orçamento"}
        </button>
      </div>

      <aside className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Como funciona
        </p>
        <p className="mt-2 text-sm text-neutral-700">
          Preencha o que fizer sentido agora — nada aqui é obrigatório — e
          geramos um link pra você mandar no WhatsApp do cliente. Dá pra
          editar depois, enquanto ele não responder. Se ele aceitar, você
          decide se e quando gerar o contrato com os mesmos dados.
        </p>
        <p className="mt-3 text-xs text-neutral-400">
          O botão de voz usa o reconhecimento de fala do próprio celular ou
          navegador (funciona no Chrome e no Edge). Se não aparecer, é só
          digitar.
        </p>
      </aside>
    </form>
  );
}
