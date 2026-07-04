import { redirect } from "next/navigation";
import { sessaoAdminValida } from "@/lib/adminAuth";
import { sairDoAdminAction } from "./actions";

// Guarda tudo que fica dentro do grupo (protegido) — ou seja, /admin
// (o dashboard em si). O login (/admin/entrar) fica FORA deste grupo de
// propósito, pra não entrar num redirecionamento em círculo.
export default async function AdminProtegidoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const valido = await sessaoAdminValida();
  if (!valido) redirect("/admin/entrar");

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-900 text-sm font-bold text-white">
              FC
            </div>
            <p className="text-sm font-semibold text-neutral-900">
              Administrador
            </p>
          </div>
          <form action={sairDoAdminAction}>
            <button
              type="submit"
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>
    </div>
  );
}
