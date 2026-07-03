"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assinarContratoAction } from "./actions";

export function AssinaturaForm({ token }: { token: string }) {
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
    } catch {
      setErro("Não foi possível assinar. Tente novamente.");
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
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        <input
          required
          placeholder="CPF ou CNPJ"
          value={documento}
          onChange={(e) => setDocumento(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
      </div>
      <input
        required
        type="email"
        placeholder="E-mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      />
      <label className="flex items-start gap-2 text-sm text-neutral-600">
        <input
          type="checkbox"
          checked={concordo}
          onChange={(e) => setConcordo(e.target.checked)}
          className="mt-0.5"
        />
        Li o contrato acima e concordo com os termos, assinando
        eletronicamente nos termos informados abaixo.
      </label>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <button
        type="submit"
        disabled={!podeAssinar || enviando}
        className="w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {enviando ? "Assinando…" : "Assinar contrato"}
      </button>
    </form>
  );
}
