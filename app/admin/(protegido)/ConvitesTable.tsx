"use client";

import { useState, useTransition } from "react";
import { Convite } from "@/lib/types";
import { revogarConviteAction } from "./actions";

function statusConvite(c: Convite): { texto: string; cor: string } {
  if (c.revogado) return { texto: "Revogado", cor: "bg-neutral-200 text-neutral-600" };
  if (c.usadoEm) return { texto: "Usado", cor: "bg-emerald-100 text-emerald-800" };
  return { texto: "Disponível", cor: "bg-amber-100 text-amber-800" };
}

function formatarData(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(
    new Date(iso)
  );
}

export function ConvitesTable({ convites }: { convites: Convite[] }) {
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function copiarLink(id: string) {
    const url = `${window.location.origin}/entrar?codigo=${id}`;
    await navigator.clipboard.writeText(url);
    setCopiadoId(id);
    setTimeout(() => setCopiadoId((atual) => (atual === id ? null : atual)), 2000);
  }

  function revogar(id: string) {
    if (!confirm("Revogar este convite? Quem ainda não usou não vai mais conseguir.")) return;
    startTransition(async () => {
      await revogarConviteAction(id);
    });
  }

  if (convites.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        Nenhum convite criado ainda — use o formulário acima.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-neutral-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
          <tr>
            <th className="px-3 py-2">Convidado</th>
            <th className="px-3 py-2">Código</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Criado em</th>
            <th className="px-3 py-2">Usado em</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {convites.map((c) => {
            const status = statusConvite(c);
            return (
              <tr key={c.id} className="border-t border-neutral-100">
                <td className="px-3 py-2 font-medium text-neutral-900">{c.nomeConvidado}</td>
                <td className="px-3 py-2 font-mono text-xs text-neutral-600">{c.id}</td>
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.cor}`}>
                    {status.texto}
                  </span>
                </td>
                <td className="px-3 py-2 text-xs text-neutral-500">{formatarData(c.criadoEm)}</td>
                <td className="px-3 py-2 text-xs text-neutral-500">
                  {c.usadoEm ? formatarData(c.usadoEm) : "—"}
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-2">
                    {!c.usadoEm && !c.revogado && (
                      <>
                        <button
                          onClick={() => copiarLink(c.id)}
                          className="rounded-md border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                        >
                          {copiadoId === c.id ? "Copiado!" : "Copiar link"}
                        </button>
                        <button
                          disabled={isPending}
                          onClick={() => revogar(c.id)}
                          className="rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          Revogar
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
