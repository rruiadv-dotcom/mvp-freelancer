import { PageHeader } from "@/components/SummaryCard";
import { listAgenda } from "@/lib/mockStore";
import { CalendarioAgenda } from "./CalendarioAgenda";

export default async function AgendaPage() {
  const itens = await listAgenda();

  return (
    <div>
      <PageHeader
        title="Agenda"
        description="Seus compromissos, mês a mês — vinculados a um contrato ou não."
      />
      <CalendarioAgenda itens={itens} />
    </div>
  );
}
