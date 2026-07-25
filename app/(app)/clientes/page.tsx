import Link from "next/link";
import { PageHeader } from "@/components/SummaryCard";
import { listClientes } from "@/lib/mockStore";
import { ListaClientes } from "./ListaClientes";

export default async function ClientesPage() {
  const clientes = await listClientes();

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Pessoas e empresas para quem você presta serviço."
        action={
          <Link
            href="/clientes/novo"
            className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Novo cliente
          </Link>
        }
      />

      <ListaClientes clientes={clientes} />
    </div>
  );
}
