import { redirect } from "next/navigation";

async function cadastrar() {
  "use server";
  // MVP: apenas encaminha para o painel. Na versão conectada, aqui é
  // onde criamos o Prestador no Firestore e a subconta no Asaas
  // (ver lib/asaas.ts -> criarSubcontaParaPrestador).
  redirect("/painel");
}

export default function CadastroPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-neutral-900">
          Criar conta
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Tela de exemplo com os campos que o prestador preencheria no
          cadastro real.
        </p>
        <form action={cadastrar} className="mt-6 space-y-4">
          <Campo label="Nome completo" defaultValue="Rodrigo Rui" />
          <Campo label="CPF" defaultValue="000.000.000-00" />
          <Campo label="CNPJ (MEI), se houver" defaultValue="00.000.000/0001-00" />
          <Campo label="E-mail" type="email" defaultValue="rrui.adv@gmail.com" />
          <Campo label="Cidade / UF" defaultValue="São Paulo / SP" />
          <button
            type="submit"
            className="w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Criar conta
          </button>
        </form>
      </div>
    </div>
  );
}

function Campo({
  label,
  defaultValue,
  type = "text",
}: {
  label: string;
  defaultValue?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      />
    </div>
  );
}
