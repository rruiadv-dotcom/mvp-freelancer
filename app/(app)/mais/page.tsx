import Link from "next/link";
import { PageHeader } from "@/components/SummaryCard";
import { InstallAppButton } from "@/components/InstallAppButton";
import { getPrestadorAtual } from "@/lib/mockStore";

// Destino da aba "Mais" da barra inferior do celular — reúne o que não
// coube nos quatro atalhos principais, mais os dados do prestador (que no
// celular tinham sumido por completo, já que o bloco da barra lateral é
// escondido em telas pequenas).
const ITENS = [
  {
    href: "/clientes",
    icon: "👤",
    titulo: "Clientes",
    descricao: "Quem você atende, histórico e contatos",
  },
  {
    href: "/faturas",
    icon: "💳",
    titulo: "Faturas",
    descricao: "Cobranças, recibos e o que está em aberto",
  },
  {
    href: "/configuracoes",
    icon: "⚙️",
    titulo: "Configurações",
    descricao: "Seus dados, plano e workspace",
  },
];

export default async function MaisPage() {
  const prestador = await getPrestadorAtual();

  return (
    <div>
      <PageHeader title="Mais" />

      <div className="mb-4 rounded-xl border border-neutral-200 bg-white p-4">
        <p className="truncate text-base font-medium text-neutral-900">
          {prestador.nome}
        </p>
        {prestador.email && (
          <p className="truncate text-sm text-neutral-500">{prestador.email}</p>
        )}
        <span className="mt-2 inline-block rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-700">
          Plano {prestador.planoAtivo === "pro" ? "Pro" : "Gratuito"}
        </span>
      </div>

      <ul className="space-y-2">
        {ITENS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-[64px] items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4 hover:bg-neutral-50"
            >
              <span className="text-2xl" aria-hidden>
                {item.icon}
              </span>
              <span className="flex-1">
                <span className="block text-base font-medium text-neutral-900">
                  {item.titulo}
                </span>
                <span className="block text-sm text-neutral-500">
                  {item.descricao}
                </span>
              </span>
              <span className="text-neutral-400" aria-hidden>
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <InstallAppButton />
      </div>
    </div>
  );
}
