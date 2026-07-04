import { firebaseConfigurado } from "@/lib/firebaseAdmin";
import { listarConvites, listarWorkspacesComEstatisticas } from "@/lib/convites";
import { ConvitesTable } from "./ConvitesTable";
import { criarConviteAction } from "./actions";

export default async function AdminDashboardPage() {
  const multiTenant = firebaseConfigurado();

  if (!multiTenant) {
    return (
      <div>
        <h1 className="text-lg font-semibold text-neutral-900">Administrador</h1>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Convites e workspaces só existem quando o Firestore está
          configurado (FIREBASE_SERVICE_ACCOUNT_BASE64) — ver README,
          seção &ldquo;Publicar de verdade&rdquo;. Sem isso, o app roda no
          modo memória com um único workspace de demonstração, e não há
          nada para administrar aqui.
        </p>
      </div>
    );
  }

  const [convites, workspaces] = await Promise.all([
    listarConvites(),
    listarWorkspacesComEstatisticas(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-neutral-900">Administrador</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Convites gerados, quem já usou e todos os workspaces ativos.
        </p>
      </div>

      <section className="rounded-xl border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-neutral-900">Criar novo convite</h2>
        <form action={criarConviteAction} className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            name="nomeConvidado"
            required
            placeholder="Nome de quem vai receber o convite"
            className="w-64 rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Gerar convite
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-neutral-900">
          Convites ({convites.length})
        </h2>
        <div className="mt-3">
          <ConvitesTable convites={convites} />
        </div>
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-neutral-900">
          Workspaces ativos ({workspaces.length})
        </h2>
        {workspaces.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">
            Nenhum workspace criado ainda — ninguém usou um convite pra
            entrar.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-neutral-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-3 py-2">Nome</th>
                  <th className="px-3 py-2">E-mail</th>
                  <th className="px-3 py-2">Plano</th>
                  <th className="px-3 py-2 text-right">Clientes</th>
                  <th className="px-3 py-2 text-right">Contratos</th>
                  <th className="px-3 py-2 text-right">Faturas</th>
                  <th className="px-3 py-2 text-right">Orçamentos</th>
                </tr>
              </thead>
              <tbody>
                {workspaces.map((w) => (
                  <tr key={w.prestador.id} className="border-t border-neutral-100">
                    <td className="px-3 py-2 font-medium text-neutral-900">
                      {w.prestador.nome}
                    </td>
                    <td className="px-3 py-2 text-neutral-600">
                      {w.prestador.email || "—"}
                    </td>
                    <td className="px-3 py-2 text-neutral-600">
                      {w.prestador.planoAtivo === "pro" ? "Pro" : "Gratuito"}
                    </td>
                    <td className="px-3 py-2 text-right text-neutral-900">{w.totalClientes}</td>
                    <td className="px-3 py-2 text-right text-neutral-900">{w.totalContratos}</td>
                    <td className="px-3 py-2 text-right text-neutral-900">{w.totalFaturas}</td>
                    <td className="px-3 py-2 text-right text-neutral-900">{w.totalPropostas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
