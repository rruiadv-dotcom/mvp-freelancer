"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assinarContratoAction } from "./actions";

export function AssinaturaForm({
  token,
  termo,
}: {
  token: string;
  termo: string;
}) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [concordo, setConcordo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const podeAssinar = nome.trim() && documento.trim() && email.trim() && concordo;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!podeAssinar) return;
    setEnviando(true);
    setErro(null);
    try {
      await assinarContratoAction(token, {
        nomeDeclarado: nome,
        documentoDeclarado: documento,
        emailDeclarado: email,
      });
      router.refresh();
    } catch (e) {
      // A mensagem do servidor explica o motivo real (link vencido, já
      // assinado, contrato indisponível) — mostrar isso é melhor do que um
      // "tente novamente" genérico que não diz o que houve.
      setErro(
        e instanceof Error && e.message
          ? e.message
          : "Não foi possível assinar. Tente novamente."
      );
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm font-medium text-neutral-900">
        Confirme seus dados para assinar
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          required
          placeholder="Nome completo"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
        />
        <input
          required
          placeholder="CPF ou CNPJ"
          value={documento}
          onChange={(e) => setDocumento(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
        />
      </div>
      <input
        required
        type="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-md border border-neutral-300 px-3 py-3 text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
      />
      {/* O texto aceito aqui é o mesmo guardado junto da assinatura
          (AssinaturaEletronica.termoAceito), para provar depois o que foi
          efetivamente aceito, mesmo que esta tela mude de redação. */}
      <label className="flex items-start gap-3 text-sm leading-relaxed text-neutral-600">
        <input
          type="checkbox"
          checked={concordo}
          onChange={(e) => setConcordo(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        {termo}
      </label>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <button
        type="submit"
        disabled={!podeAssinar || enviando}
        className="w-full rounded-md bg-emerald-700 px-4 py-3.5 text-base font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {enviando ? "Assinando…" : "Assinar contrato"}
      </button>
    </form>
  );
}
