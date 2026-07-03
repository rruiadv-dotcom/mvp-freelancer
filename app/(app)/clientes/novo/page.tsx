import { PageHeader } from "@/components/SummaryCard";
import { criarClienteAction } from "./actions";

export default function NovoClientePage() {
  return (
    <div>
      <PageHeader title="Novo cliente" />
      <form action={criarClienteAction} className="max-w-md space-y-4">
        <Campo name="nome" label="Nome / razão social" required />
        <Campo name="documento" label="CPF ou CNPJ" required />
        <Campo name="email" label="E-mail" type="email" required />
        <Campo name="telefone" label="Telefone (opcional)" />
        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Salvar cliente
        </button>
      </form>
    </div>
  );
}

function Campo({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      />
    </div>
  );
}
