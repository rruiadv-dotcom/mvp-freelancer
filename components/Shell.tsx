"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Prestador } from "@/lib/types";
import { InstallAppButton } from "./InstallAppButton";

// Menu completo — usado na barra lateral do computador e na página /mais.
export const NAV_COMPLETO = [
  { href: "/painel", label: "Painel", icon: "🏠" },
  { href: "/agenda", label: "Agenda", icon: "📅" },
  { href: "/propostas", label: "Orçamentos", icon: "📝" },
  { href: "/contratos", label: "Contratos", icon: "📄" },
  { href: "/clientes", label: "Clientes", icon: "👤" },
  { href: "/faturas", label: "Faturas", icon: "💳" },
  { href: "/configuracoes", label: "Configurações", icon: "⚙️" },
];

// No celular, a barra fica FIXA no rodapé (zona do polegar) com os quatro
// destinos mais usados + "Mais". Antes era uma faixa no topo que rolava
// para o lado: "Faturas" e "Configurações" ficavam fora da tela e só
// apareciam para quem descobrisse que precisava arrastar a barra.
const NAV_CELULAR = [
  { href: "/painel", label: "Painel", icon: "🏠" },
  { href: "/agenda", label: "Agenda", icon: "📅" },
  { href: "/propostas", label: "Orçamentos", icon: "📝" },
  { href: "/contratos", label: "Contratos", icon: "📄" },
  { href: "/mais", label: "Mais", icon: "☰" },
];

// Rotas que a aba "Mais" representa — para ela acender quando o usuário
// está numa dessas telas.
const ROTAS_EM_MAIS = ["/mais", "/clientes", "/faturas", "/configuracoes"];

function estaAtiva(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export function Shell({
  prestador,
  children,
}: {
  prestador: Prestador;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      {/* Barra lateral: só no computador. */}
      <aside className="hidden border-neutral-200 bg-neutral-50 md:block md:w-56 md:shrink-0 md:border-r print:hidden">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-neutral-900">
              Freela Contratos
            </p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 px-2 pb-4">
          {NAV_COMPLETO.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                estaAtiva(pathname, item.href)
                  ? "bg-emerald-700 text-white"
                  : "text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 pb-3">
          <InstallAppButton />
        </div>
        <div className="border-t border-neutral-200 px-4 py-3">
          <p className="truncate text-sm font-medium text-neutral-900">
            {prestador.nome}
          </p>
          <p className="truncate text-xs text-neutral-500">{prestador.email}</p>
          <span className="mt-2 inline-block rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
            Plano {prestador.planoAtivo === "pro" ? "Pro" : "Gratuito"}
          </span>
        </div>
      </aside>

      {/* Cabeçalho enxuto do celular, só com a identidade do app. */}
      <header className="flex items-center gap-2 border-b border-neutral-200 bg-white px-4 py-3 md:hidden print:hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-700 text-xs font-bold text-white">
          FC
        </div>
        <p className="text-sm font-semibold text-neutral-900">Freela Contratos</p>
      </header>

      <main className="flex-1 bg-white print:w-full">
        {/* pb-24 no celular reserva o espaço da barra fixa do rodapé. */}
        <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-4 md:px-8 md:py-8 md:pb-8 print:max-w-none print:p-0">
          {children}
        </div>
      </main>

      {/* Barra fixa do celular. O padding inferior extra usa a área segura
          do aparelho (barra de gestos do iPhone), senão os botões ficam
          embaixo dela e não dá para tocar. */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-neutral-200 bg-white md:hidden print:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {NAV_CELULAR.map((item) => {
          const ativa =
            item.href === "/mais"
              ? ROTAS_EM_MAIS.some((r) => estaAtiva(pathname, r))
              : estaAtiva(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-medium transition-colors ${
                ativa ? "text-emerald-700" : "text-neutral-500"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
