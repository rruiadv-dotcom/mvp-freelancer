import { entrarComoAdminAction } from "./actions";

// Login do painel de administrador — só você deveria ter essa senha (ver
// ADMIN_PASSWORD no README). Fica fora do grupo (protegido) de propósito,
// senão o guard do layout protegido criaria um redirecionamento em
// círculo (redireciona pra cá, que redirecionaria de volta pra cá).
export default async function AdminEntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-neutral-900 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm font-semibold text-neutral-900">
            Administrador
          </p>
        </div>
        <h1 className="text-lg font-semibold text-neutral-900">
          Entrar no painel de administrador
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Acesso restrito — lista de workspaces, uso e convites.
        </p>

        {erro === "senha_invalida" && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Senha incorreta. Tente novamente.
          </p>
        )}
        {erro === "nao_configurado" && (
          <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            A variável ADMIN_PASSWORD ainda não foi configurada neste
            ambiente — defina-a nas variáveis de ambiente da Vercel (ou no
            .env.local) para liberar o acesso.
          </p>
        )}

        <form action={entrarComoAdminAction} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Senha
            </label>
            <input
              type="password"
              name="senha"
              autoFocus
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
