"use server";

import { revalidatePath } from "next/cache";
import {
  atualizarContrato,
  atualizarDataAgendada,
  cancelarContrato,
  concluirContrato,
  enviarParaAssinatura,
  reemitirLinkAssinatura,
} from "@/lib/mockStore";

export async function enviarParaAssinaturaAction(id: string) {
  await enviarParaAssinatura(id);
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/contratos");
  revalidatePath("/painel");
}

export async function concluirContratoAction(
  id: string,
  opcoes: { formaRecebimento: "pix_asaas" | "outro"; notaFiscalSolicitada: boolean }
) {
  // Em produção, quando formaRecebimento === "pix_asaas", este é o ponto
  // onde chamamos lib/asaas.ts para gerar a cobrança Pix vinculada à
  // subconta do prestador e, se notaFiscalSolicitada, emitir a NFS-e
  // vinculada a essa cobrança. Quando formaRecebimento === "outro", não
  // há chamada nenhuma à Asaas — é só um registro de quitação.
  // Ver ARQUITETURA.md e o plano de negócio, seção 10.
  await concluirContrato(id, opcoes);
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/contratos");
  revalidatePath("/painel");
  revalidatePath("/faturas");
}

export async function reemitirLinkAssinaturaAction(id: string) {
  const contrato = await reemitirLinkAssinatura(id);
  revalidatePath(`/contratos/${id}`);
  return { token: contrato.linkAssinaturaToken };
}

export async function cancelarContratoAction(id: string) {
  await cancelarContrato(id);
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/contratos");
  revalidatePath("/agenda");
  revalidatePath("/painel");
}

export async function atualizarContratoAction(
  id: string,
  dados: {
    titulo: string;
    escopo: string;
    valor: number;
    prazoDias: number;
    formaPagamento: string;
    respostasQuestionario?: Record<string, string>;
  }
) {
  await atualizarContrato(id, dados);
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/contratos");
}

export async function atualizarDataAgendadaAction(
  id: string,
  dataAgendada: string | undefined,
  horaAgendada?: string
) {
  await atualizarDataAgendada(id, dataAgendada, horaAgendada);
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/agenda");
  revalidatePath("/painel");
}
