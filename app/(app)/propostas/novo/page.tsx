import { PageHeader } from "@/components/SummaryCard";
import { CONTRACT_TEMPLATES } from "@/lib/contractTemplates";
import { listAgenda } from "@/lib/mockStore";
import { QuestionarioForm } from "./QuestionarioForm";

export default async function NovaPropostaPage({
  searchParams,
}: {
  searchParams: Promise<{
    clienteNome?: string;
    escopo?: string;
    dataAgendada?: string;
    horaAgendada?: string;
  }>;
}) {
  const [agenda, params] = await Promise.all([listAgenda(), searchParams]);

  return (
    <div>
      <PageHeader
        title="Novo orçamento"
        description="Responda as perguntas abaixo — falando ou digitando — para gerar o orçamento e enviar pro cliente."
      />
      <QuestionarioForm
        templates={CONTRACT_TEMPLATES}
        agenda={agenda}
        clienteNomeInicial={params.clienteNome}
        escopoInicial={params.escopo}
        dataAgendadaInicial={params.dataAgendada}
        horaAgendadaInicial={params.horaAgendada}
      />
    </div>
  );
}
