"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarCliente, criarContrato, listClientes } from "@/lib/mockStore";

export async function criarContratoAction(formData: FormData) {
  const clienteExistente = String(formData.get("clienteId") ?? "");
  const clienteNovoNome = String(formData.get("clienteNovoNome") ?? "").trim();
  const clienteNovoDoc = String(formData.get("clienteNovoDoc") ?? "").trim();
  const clienteNovoEmail = String(formData.get("clienteNovoEmail") ?? "").trim();
  const clienteNovoTelefone = String(formData.get("clienteNovoTelefone") ?? "").trim();

  let clienteId = clienteExistente;

  // Se o usuário optou por "cliente novo" em vez de escolher um existente
  if (clienteId === "__novo__" && clienteNovoNome) {
    const cliente = await criarCliente({
      nome: clienteNovoNome,
      documento: clienteNovoDoc || "—",
      email: clienteNovoEmail || "—",
      telefone: clienteNovoTelefone || undefined,
    });
    clienteId = cliente.id;
  }

  if (!clienteId || clienteId === "__novo__") {
    throw new Error("Selecione ou cadastre um cliente para continuar.");
  }

  const dataAgendada = String(formData.get("dataAgendada") ?? "").trim();
  const horaAgendada = String(formData.get("horaAgendada") ?? "").trim();

  // Respostas do questionário de personalização (ver
  // components/QuestionarioPersonalizacao.tsx e
  // lib/questionarioContrato.ts) — chegam serializadas em JSON num campo
  // escondido do formulário, já que são dinâmicas conforme a categoria.
  let respostasQuestionario: Record<string, string> | undefined;
  const respostasJson = String(formData.get("respostasQuestionarioJson") ?? "");
  if (respostasJson) {
    try {
      const parsed = JSON.parse(respostasJson);
      if (parsed && typeof parsed === "object") respostasQuestionario = parsed;
    } catch {
      // JSON inválido não deve travar a criação do contrato — só ignora
      // as respostas extras nesse caso.
    }
  }

  const contrato = await criarContrato({
    clienteId,
    templateId: String(formData.get("templateId")),
    titulo: String(formData.get("titulo")),
    escopo: String(formData.get("escopo")),
    valor: Number(formData.get("valor")),
    prazoDias: Number(formData.get("prazoDias")),
    formaPagamento: String(formData.get("formaPagamento")),
    dataAgendada: dataAgendada || undefined,
    horaAgendada: dataAgendada ? horaAgendada || undefined : undefined,
    respostasQuestionario,
  });

  revalidatePath("/contratos");
  revalidatePath("/painel");
  redirect(`/contratos/${contrato.id}`);
}

export async function getClientesParaSelect() {
  return listClientes();
}
