import { entrarComConviteAction } from "./actions";

// Página PÚBLICA — é por aqui que alguém sem workspace ainda (ver
// lib/tenant.ts) entra com um código de convite e ganha um workspace
// novo e vazio, isolado dos demais. Só existe de verdade quando o
// Firestore está configurado (ver lib/firebaseAdmin.ts) — no modo
// memória, todo mundo compartilha o único workspace de demonstração e
// esta tela não é necessária (mas fica acessível, com o aviso abaixo).
export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; codigo?: string }>;
}) {
  const { erro, codigo } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm font-semibold text-neutral-900">Freela Contratos</p>
        </div>
        <h1 className="text-lg font-semibold text-neutral-900">
          Entrar com código de convite
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Cada código cria um workspace novo e vazio, separado dos demais —
          use para testar o app com seus próprios dados.
        </p>

        {erro === "codigo_invalido" && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Código inválido. Confira e tente de novo.
          </p>
        )}
        {erro === "codigo_usado" && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Este convite já foi utilizado — cada convite serve pra criar
            só um workspace. Peça um novo convite.
          </p>
        )}
        {erro === "codigo_revogado" && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Este convite foi revogado. Peça um novo convite.
          </p>
        )}
        {erro === "sem_firestore" && (
          <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Este ambiente ainda não tem o Firestore configurado
            (FIREBASE_SERVICE_ACCOUNT_BASE64), então não é possível criar
            workspaces novos por aqui — ver README, seção "Publicar de
            verdade".
          </p>
        )}

        <form action={entrarComConviteAction} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Código de convite
            </label>
            <input
              type="text"
              name="codigo"
              autoFocus
              defaultValue={codigo ?? ""}
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm uppercase focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
