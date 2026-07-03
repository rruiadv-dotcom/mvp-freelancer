import { PageHeader } from "@/components/SummaryCard";
import { getPrestadorAtual } from "@/lib/mockStore";
import { firebaseConfigurado } from "@/lib/firebaseAdmin";
import { sairDoWorkspaceAction } from "./actions";

export default async function ConfiguracoesPage() {
  const prestador = await getPrestadorAtual();
  const multiTenant = firebaseConfigurado();

  return (
    <div>
      <PageHeader
        title="Configurações"
        description="Dados do prestador usados nos contratos e nas integrações."
      />

      <div className="max-w-lg space-y-6">
        <section className="rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-neutral-900">Dados cadastrais</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Linha label="Nome" valor={prestador.nome} />
            <Linha label="CPF" valor={prestador.cpf} />
            <Linha label="CNPJ (MEI)" valor={prestador.cnpjMei ?? "—"} />
            <Linha label="E-mail" valor={prestador.email} />
            <Linha label="Cidade / UF" valor={`${prestador.cidade} / ${prestador.uf}`} />
          </dl>
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-neutral-900">
            Integração com o Asaas
          </h2>
          {prestador.asaasSubcontaId ? (
            <p className="mt-2 text-sm text-emerald-700">
              ✓ Subconta conectada ({prestador.asaasSubcontaId})
            </p>
          ) : (
            <div className="mt-2 rounded-lg border border-dashed border-neutral-300 p-3">
              <p className="text-sm text-neutral-600">
                Ainda não conectada. Quando a integração real for feita (ver
                lib/asaas.ts), este é o botão que dispara a criação da
                subconta white label para este prestador.
              </p>
              <button
                disabled
                className="mt-3 cursor-not-allowed rounded-md bg-neutral-200 px-4 py-2 text-sm font-medium text-neutral-500"
                title="Ainda não implementado neste MVP"
              >
                Conectar conta Asaas (em breve)
              </button>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-neutral-900">Plano</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Plano atual:{" "}
            <span className="font-medium text-neutral-900">
              {prestador.planoAtivo === "pro" ? "Pro (R$ 29,90/mês)" : "Gratuito"}
            </span>
          </p>
        </section>

        {multiTenant && (
          <section className="rounded-xl border border-neutral-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-900">Workspace</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Você está usando um workspace isolado de testes, criado por
              código de convite. Sair não apaga os dados — só desconecta
              este navegador dele.
            </p>
            <form action={sairDoWorkspaceAction} className="mt-3">
              <button
                type="submit"
                className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Sair deste workspace
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}

function Linha({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="flex justify-between border-b border-neutral-100 pb-2">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="font-medium text-neutral-900">{valor}</dd>
    </div>
  );
}
