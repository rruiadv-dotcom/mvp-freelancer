import { PageHeader } from "@/components/SummaryCard";
import { getPrestadorAtual } from "@/lib/mockStore";
import { firebaseConfigurado } from "@/lib/firebaseAdmin";
import { sairDoWorkspaceAction, atualizarPrestadorAction } from "./actions";

export default async function ConfiguracoesPage() {
  const prestador = await getPrestadorAtual();
  const multiTenant = firebaseConfigurado();
  const cadastroIncompleto =
    !prestador.cpf?.trim() || !prestador.cidade?.trim() || !prestador.uf?.trim();

  return (
    <div>
      <PageHeader
        title="Configurações"
        description="Dados do prestador usados nos contratos e nas integrações."
      />

      <div className="max-w-lg space-y-6">
        <section className="rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-neutral-900">Dados cadastrais</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Esses dados aparecem no texto dos contratos e dos recibos gerados
            pelo app — vale a pena preencher antes de mandar o primeiro
            contrato pra um cliente de verdade.
          </p>
          {cadastroIncompleto && (
            <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Faltam dados aqui (CPF/CNPJ, cidade ou UF). Enquanto isso, os
              contratos e recibos gerados vão sair com esses campos em
              branco.
            </p>
          )}
          <form action={atualizarPrestadorAction} className="mt-4 space-y-3 text-sm">
            <Campo label="Nome ou razão social" name="nome" defaultValue={prestador.nome} />
            <div className="grid grid-cols-2 gap-3">
              <Campo label="CPF" name="cpf" defaultValue={prestador.cpf} placeholder="000.000.000-00" />
              <Campo
                label="CNPJ (MEI, opcional)"
                name="cnpjMei"
                defaultValue={prestador.cnpjMei ?? ""}
                placeholder="00.000.000/0001-00"
              />
            </div>
            <Campo label="E-mail" name="email" type="email" defaultValue={prestador.email} />
            <Campo label="Telefone" name="telefone" defaultValue={prestador.telefone} placeholder="(11) 90000-0000" />
            <div className="grid grid-cols-[1fr_80px] gap-3">
              <Campo label="Cidade" name="cidade" defaultValue={prestador.cidade} />
              <Campo label="UF" name="uf" defaultValue={prestador.uf} placeholder="SP" maxLength={2} />
            </div>
            <button
              type="submit"
              className="mt-2 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Salvar dados
            </button>
          </form>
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

function Campo({
  label,
  name,
  defaultValue,
  type = "text",
  placeholder,
  maxLength,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-500">{label}</span>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-500 focus:outline-none"
      />
    </label>
  );
}
