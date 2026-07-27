"use client";

import { useState, useTransition } from "react";
import { Contrato } from "@/lib/types";
import { linkWhatsApp } from "@/lib/whatsapp";
import {
  mensagemCobrarPagamento,
  mensagemContratoPronto,
  mensagemServicoConcluido,
} from "@/lib/renderMensagens";
import {
  cancelarContratoAction,
  concluirContratoAction,
  enviarParaAssinaturaAction,
  reemitirLinkAssinaturaAction,
} from "./actions";

export function ContratoAcoes({
  contrato,
  linkAssinatura,
  clienteTelefone,
  linkExpirado,
  diasParaExpirar,
}: {
  contrato: Contrato;
  linkAssinatura: string;
  clienteTelefone?: string;
  linkExpirado: boolean;
  diasParaExpirar?: number;
}) {
  const [isPending, startTransition] = useTransition();
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false);
  const [mostrarConclusao, setMostrarConclusao] = useState(false);
  const [formaRecebimento, setFormaRecebimento] = useState<"pix_asaas" | "outro">(
    "pix_asaas"
  );
  const [notaFiscalSolicitada, setNotaFiscalSolicitada] = useState(true);

  const linkAssinaturaCompleto =
    typeof window !== "undefined"
      ? window.location.origin + linkAssinatura
      : linkAssinatura;

  function copiarLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(linkAssinaturaCompleto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  }

  function rodar(acao: () => Promise<unknown>, mensagemErro: string) {
    setErro(null);
    startTransition(async () => {
      try {
        await acao();
      } catch {
        setErro(mensagemErro);
      }
    });
  }

  function concluir() {
    rodar(
      () =>
        concluirContratoAction(contrato.id, {
          formaRecebimento,
          notaFiscalSolicitada,
        }),
      "Não foi possível concluir o contrato. Recarregue a página e tente de novo."
    );
  }

  function reemitirLink() {
    rodar(
      () => reemitirLinkAssinaturaAction(contrato.id),
      "Não foi possível gerar um link novo. Tente de novo."
    );
  }

  function cancelar() {
    setConfirmandoCancelamento(false);
    rodar(
      () => cancelarContratoAction(contrato.id),
      "Não foi possível cancelar o contrato. Tente de novo."
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        Ações
      </p>

      {erro && <p className="text-sm text-red-600">{erro}</p>}

      {contrato.status === "rascunho" && (
        <button
          disabled={isPending}
          onClick={() =>
            rodar(
              () => enviarParaAssinaturaAction(contrato.id),
              "Não foi possível enviar para assinatura. Tente de novo."
            )
          }
          className="w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          Enviar para assinatura
        </button>
      )}

      {contrato.status === "aguardando_assinatura" && (
        <div className="space-y-2">
          {linkExpirado ? (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3">
              <p className="text-sm font-medium text-amber-900">
                O prazo deste link venceu.
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                Por segurança o link tem validade. Gere um novo para enviar ao
                cliente — o contrato continua o mesmo.
              </p>
              <button
                disabled={isPending}
                onClick={reemitirLink}
                className="mt-2 w-full rounded-md bg-amber-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-60"
              >
                {isPending ? "Gerando…" : "Gerar link novo"}
              </button>
            </div>
          ) : (
            diasParaExpirar !== undefined && (
              <p className="text-xs text-neutral-500">
                Este link vale por mais {diasParaExpirar}{" "}
                {diasParaExpirar === 1 ? "dia" : "dias"}.
              </p>
            )
          )}
          <a
            href={linkWhatsApp(
              mensagemContratoPronto(contrato, linkAssinaturaCompleto),
              clienteTelefone
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <span aria-hidden>📱</span> Enviar no WhatsApp para assinar
          </a>
          <button
            onClick={copiarLink}
            className="w-full rounded-md border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            {copiado ? "Link copiado!" : "Ou copiar o link"}
          </button>
          {!linkExpirado && (
            <button
              disabled={isPending}
              onClick={reemitirLink}
              className="w-full rounded-md border border-neutral-300 px-4 py-2.5 text-xs font-medium text-neutral-500 hover:bg-neutral-50 disabled:opacity-60"
            >
              Gerar link novo (invalida o anterior)
            </button>
          )}
        </div>
      )}

      {contrato.status === "assinado" && !mostrarConclusao && (
        <button
          onClick={() => setMostrarConclusao(true)}
          className="w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Concluir contrato
        </button>
      )}

      {contrato.status === "assinado" && mostrarConclusao && (
        <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
          <div>
            <p className="text-xs font-medium text-neutral-700">
              Como você recebeu (ou vai receber) o pagamento?
            </p>
            <div className="mt-1.5 space-y-1.5">
              <label className="flex items-start gap-2 text-sm text-neutral-700">
                <input
                  type="radio"
                  name="formaRecebimento"
                  checked={formaRecebimento === "pix_asaas"}
                  onChange={() => setFormaRecebimento("pix_asaas")}
                  className="mt-0.5"
                />
                Cobrar via Pix pela plataforma (Asaas)
              </label>
              <label className="flex items-start gap-2 text-sm text-neutral-700">
                <input
                  type="radio"
                  name="formaRecebimento"
                  checked={formaRecebimento === "outro"}
                  onChange={() => setFormaRecebimento("outro")}
                  className="mt-0.5"
                />
                Já recebi por fora (dinheiro, transferência, etc.) — só quitar
              </label>
            </div>
          </div>

          <label className="flex items-start gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={notaFiscalSolicitada}
              onChange={(e) => setNotaFiscalSolicitada(e.target.checked)}
              className="mt-0.5"
            />
            Emitir nota fiscal para este serviço
          </label>

          <div className="flex gap-2 pt-1">
            <button
              disabled={isPending}
              onClick={concluir}
              className="flex-1 rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {isPending ? "Concluindo…" : "Confirmar conclusão"}
            </button>
            <button
              disabled={isPending}
              onClick={() => setMostrarConclusao(false)}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-white"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {["rascunho", "aguardando_assinatura"].includes(contrato.status) &&
        (confirmandoCancelamento ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500">Cancelar este contrato?</span>
            <button
              disabled={isPending}
              onClick={cancelar}
              className="min-h-[40px] rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              Sim, cancelar
            </button>
            <button
              disabled={isPending}
              onClick={() => setConfirmandoCancelamento(false)}
              className="min-h-[40px] rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Voltar
            </button>
          </div>
        ) : (
          <button
            disabled={isPending}
            onClick={() => setConfirmandoCancelamento(true)}
            className="w-full rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Cancelar contrato
          </button>
        ))}

      {contrato.status === "cancelado" && (
        <p className="text-sm text-neutral-500">
          Contrato cancelado — o link de assinatura deixou de funcionar.
        </p>
      )}

      {contrato.status === "concluido" && (
        <div className="space-y-2">
          <p className="text-sm text-neutral-500">
            Contrato concluído. Veja a fatura correspondente em{" "}
            <span className="font-medium text-neutral-700">Faturas</span>.
          </p>
          <a
            href={linkWhatsApp(mensagemServicoConcluido(contrato), clienteTelefone)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <span aria-hidden>📱</span> Avisar cliente que terminei
          </a>
          <a
            href={linkWhatsApp(mensagemCobrarPagamento(contrato), clienteTelefone)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            <span aria-hidden>📱</span> Cobrar pagamento
          </a>
        </div>
      )}
    </div>
  );
}
