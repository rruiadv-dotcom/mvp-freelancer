import Link from "next/link";
import { Pendencia } from "@/lib/pendencias";

const COR_URGENCIA: Record<Pendencia["urgencia"], string> = {
  alta: "border-l-4 border-l-amber-500",
  media: "border-l-4 border-l-neutral-300",
  baixa: "border-l-4 border-l-neutral-200",
};

// Abre o painel com o que está parado esperando uma ação — em vez de
// contadores que o usuário precisa interpretar sozinho. Ver
// lib/pendencias.ts para a regra de cada item.
export function PrecisaDeVoce({ pendencias }: { pendencias: Pendencia[] }) {
  if (pendencias.length === 0) {
    return (
      <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-sm font-medium text-emerald-900">
          ✓ Nada parado esperando você agora.
        </p>
        <p className="mt-0.5 text-xs text-emerald-700">
          Quando um cliente aceitar um orçamento ou assinar um contrato, o
          aviso aparece aqui.
        </p>
      </div>
    );
  }

  const visiveis = pendencias.slice(0, 5);
  const restantes = pendencias.length - visiveis.length;

  return (
    <div className="mb-6 rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-sm font-semibold text-neutral-900">Precisa de você</h2>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
          {pendencias.length}
        </span>
      </div>

      <ul className="space-y-2">
        {visiveis.map((p) => (
          <li key={p.chave}>
            <Link
              href={p.href}
              className={`flex items-center justify-between gap-3 rounded-lg bg-neutral-50 p-3 hover:bg-neutral-100 ${
                COR_URGENCIA[p.urgencia]
              }`}
            >
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-900">
                  <span className="truncate">{p.titulo}</span>
                  {p.novo && (
                    <span className="shrink-0 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                      novo
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">{p.detalhe}</p>
              </div>
              <span className="shrink-0 whitespace-nowrap text-xs font-medium text-emerald-700">
                {p.acao} ›
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {restantes > 0 && (
        <p className="mt-2 text-xs text-neutral-400">
          e mais {restantes} {restantes === 1 ? "item" : "itens"}.
        </p>
      )}
    </div>
  );
}
