"use client";

export interface OpcaoFiltro {
  valor: string;
  label: string;
  total: number;
}

/**
 * Busca + filtros por status, usados no topo de todas as listagens.
 * Antes nenhuma lista tinha busca nem filtro: achar um contrato entre
 * dezenas era rolagem cega, e os contadores do painel não levavam a
 * lugar nenhum.
 */
export function BarraFiltro({
  busca,
  onBusca,
  placeholder,
  opcoes,
  filtroAtivo,
  onFiltro,
  totalVisivel,
  totalGeral,
}: {
  busca: string;
  onBusca: (v: string) => void;
  placeholder: string;
  opcoes?: OpcaoFiltro[];
  filtroAtivo?: string;
  onFiltro?: (v: string) => void;
  totalVisivel: number;
  totalGeral: number;
}) {
  const filtrando = busca.trim() !== "" || (filtroAtivo && filtroAtivo !== "todos");

  return (
    <div className="mb-4 space-y-3">
      <div className="relative">
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          aria-hidden
        >
          🔎
        </span>
        <input
          type="search"
          value={busca}
          onChange={(e) => onBusca(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-md border border-neutral-300 py-3 pl-9 pr-3 text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
        />
      </div>

      {opcoes && opcoes.length > 0 && onFiltro && (
        <div className="flex flex-wrap gap-1.5">
          {opcoes.map((o) => {
            const ativo = (filtroAtivo ?? "todos") === o.valor;
            return (
              <button
                key={o.valor}
                type="button"
                onClick={() => onFiltro(o.valor)}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  ativo
                    ? "bg-emerald-700 text-white"
                    : "border border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                {o.label} ({o.total})
              </button>
            );
          })}
        </div>
      )}

      {filtrando && (
        <p className="text-xs text-neutral-500">
          Mostrando {totalVisivel} de {totalGeral}.
        </p>
      )}
    </div>
  );
}
