"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CampoDinheiro, paraNumero } from "@/components/CampoDinheiro";
import { CampoQuestionario } from "@/components/CampoQuestionario";
import { QuestionarioPersonalizacao } from "@/components/QuestionarioPersonalizacao";
import { SeletorDataHoraAgenda } from "@/components/SeletorDataHoraAgenda";
import { ContractTemplate } from "@/lib/contractTemplates";
import { ItemAgenda } from "@/lib/types";
import { diasEntreHojeE } from "@/lib/agendaUtil";
import { criarPropostaAction } from "./actions";

/**
 * Título curto e apresentável para o orçamento. O antigo `escopo.slice(0,
 * 60) + "…"` cortava a descrição no meio de uma palavra, e esse pedaço
 * truncado era o que o cliente recebia no WhatsApp e via no topo da
 * página pública ("orçamento para 'Corte de grama, poda das cercas-vivas
 * e revisão do sistema d…'"). Agora: usa o título digitado; se não houver,
 * usa a primeira frase inteira do escopo, cortando em espaço; e no
 * limite, o nome do tipo de serviço.
 */
function sugerirTitulo(escopo: string, nomeServico?: string): string {
  const limpo = escopo.trim().replace(/\s+/g, " ");
  if (!limpo) return nomeServico ? `Orçamento — ${nomeServico}` : "Orçamento de serviço";

  const primeiraFrase = limpo.split(/[.;\n]/)[0].trim();
  if (primeiraFrase.length <= 60) return primeiraFrase;

  const corte = primeiraFrase.slice(0, 60);
  const ultimoEspaco = corte.lastIndexOf(" ");
  const base = (ultimoEspaco > 25 ? corte.slice(0, ultimoEspaco) : corte).trim();
  return base.replace(/[,;:]$/, "");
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

  // Antes o tipo de serviço era fixo no primeiro modelo da lista — todo
  // orçamento nascia como "jardinagem", e o contrato gerado a partir dele
  // herdava o modelo errado.
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [clienteEmail, setClienteEmail] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("");
  const [titulo, setTitulo] = useState("");
  const [respostasQuestionario, setRespostasQuestionario] = useState<
    Record<string, string>
  >({});

  const templateSelecionado = templates.find((t) => t.id === templateId);

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      const tituloFinal =
        titulo.trim() || sugerirTitulo(escopo, templateSelecionado?.nome);
      const proposta = await criarPropostaAction({
        clienteNome: clienteNome.trim() || "Cliente",
        clienteEmail: clienteEmail || undefined,
        templateId,
        titulo: tituloFinal,
        escopo: escopo || "A combinar",
        valor: Number(paraNumero(valor)) || 0,
        prazoDias: dataAgendada ? diasEntreHojeE(dataAgendada) : 0,
        formaPagamento: formaPagamento || "Combinado diretamente com o cliente",
        dataAgendada: dataAgendada || undefined,
        horaAgendada: dataAgendada ? horaAgendada || undefined : undefined,
        respostasQuestionario,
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
        {templates.length > 1 && (
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              1. Que tipo de serviço é?
            </label>
            <p className="mt-0.5 text-xs text-neutral-400">
              Define o modelo de contrato usado se o cliente aceitar.
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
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
                  <p className="mt-0.5 text-xs text-neutral-500">{t.descricaoCurta}</p>
                </label>
              ))}
            </div>
          </div>
        )}

        <CampoQuestionario
          numero={2}
          pergunta="Qual o nome do cliente?"
          valor={clienteNome}
          onChange={setClienteNome}
          placeholder="Nome ou razão social"
          required={false}
        />

        <CampoQuestionario
          numero={3}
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
            4. Quanto vai cobrar (R$)?
          </label>
          <CampoDinheiro
            valor={valor}
            onChange={setValor}
            placeholder="1.500,00"
            className="mt-1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            5. Quando vai fazer?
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
          numero={6}
          pergunta="E-mail do cliente (opcional)"
          valor={clienteEmail}
          onChange={setClienteEmail}
          placeholder="cliente@exemplo.com"
          comVoz={false}
          required={false}
        />

        <CampoQuestionario
          numero={7}
          pergunta="Como vai funcionar o pagamento?"
          ajuda="Se deixar em branco, usamos 'combinado diretamente com o cliente'."
          valor={formaPagamento}
          onChange={setFormaPagamento}
          placeholder="Ex.: 50% na aprovação e 50% na entrega, via Pix"
          required={false}
        />

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            8. Título do orçamento (opcional)
          </label>
          <p className="mt-0.5 text-xs text-neutral-400">
            É o nome que o cliente vê no WhatsApp e no topo da proposta. Se
            deixar em branco, usamos: &ldquo;
            {sugerirTitulo(escopo, templateSelecionado?.nome)}&rdquo;.
          </p>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Manutenção mensal do jardim"
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        {/* Mesmas perguntas do formulário de contrato: assim o contrato
            gerado a partir deste orçamento nasce igualmente detalhado
            (antes essas respostas só existiam no caminho manual). */}
        {templateSelecionado && (
          <QuestionarioPersonalizacao
            categoria={templateSelecionado.categoria}
            respostas={respostasQuestionario}
            onChange={(chave, valor) =>
              setRespostasQuestionario((atual) => ({ ...atual, [chave]: valor }))
            }
          />
        )}

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        {/* No computador o botão fica no fluxo normal do formulário. */}
        <button
          type="submit"
          disabled={enviando}
          className="hidden rounded-md bg-emerald-700 px-5 py-3 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:inline-block sm:w-auto"
        >
          {enviando ? "Gerando orçamento…" : "Gerar orçamento"}
        </button>
      </div>

      {/* Celular: barra fixa com o valor e o botão sempre à vista. Sem
          ela, o botão de gerar ficava depois de oito perguntas mais o
          questionário — longe demais para quem está de pé, na rua. */}
      <div
        className="fixed inset-x-0 bottom-[56px] z-30 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 sm:hidden"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-500">Valor do orçamento</p>
          <p className="truncate text-lg font-bold text-neutral-900">
            {valor ? `R$ ${valor}` : "a definir"}
          </p>
        </div>
        <button
          type="submit"
          disabled={enviando}
          className="min-h-[48px] shrink-0 rounded-md bg-emerald-700 px-5 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {enviando ? "Gerando…" : "Gerar orçamento"}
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
