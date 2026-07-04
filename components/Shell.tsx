"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Prestador } from "@/lib/types";
import { InstallAppButton } from "./InstallAppButton";

const NAV = [
  { href: "/painel", label: "Painel", icon: "🏠" },
  { href: "/agenda", label: "Agenda", icon: "📅" },
  { href: "/propostas", label: "Orçamentos", icon: "📝" },
  { href: "/contratos", label: "Contratos", icon: "📄" },
  { href: "/clientes", label: "Clientes", icon: "👤" },
  { href: "/faturas", label: "Faturas", icon: "💳" },
  { href: "/configuracoes", label: "Configurações", icon: "⚙️" },
];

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
      <aside className="border-b md:w-56 md:shrink-0 md:border-b-0 md:border-r border-neutral-200 bg-neutral-50 print:hidden">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-neutral-900">
              Freela Contratos
            </p>
            <p className="text-xs text-neutral-500">MVP — dados de exemplo</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible md:px-2 md:pb-4">
          {NAV.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-700 text-white"
                    : "text-neutral-700 hover:bg-neutral-200"
                }`}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-2 pb-2 md:px-4 md:pb-3">
          <InstallAppButton />
        </div>
        <div className="hidden md:block border-t border-neutral-200 px-4 py-3">
          <p className="truncate text-sm font-medium text-neutral-900">
            {prestador.nome}
          </p>
          <p className="truncate text-xs text-neutral-500">{prestador.email}</p>
          <span className="mt-2 inline-block rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
            Plano {prestador.planoAtivo === "pro" ? "Pro" : "Gratuito"}
          </span>
        </div>
      </aside>
      <main className="flex-1 bg-white print:w-full">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-8 print:max-w-none print:p-0">
          {children}
        </div>
      </main>
    </div>
  );
}
