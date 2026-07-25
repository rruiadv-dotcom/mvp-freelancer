import { PageHeader } from "@/components/SummaryCard";
import { AvisoCadastroIncompleto } from "@/components/AvisoCadastroIncompleto";
import { CONTRACT_TEMPLATES } from "@/lib/contractTemplates";
import { camposCadastraisFaltando, getPrestadorAtual } from "@/lib/mockStore";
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
  const [agenda, params, prestador] = await Promise.all([
    listAgenda(),
    searchParams,
    getPrestadorAtual(),
  ]);
  const faltandoCadastro = camposCadastraisFaltando(prestador);

  return (
    <div>
      <PageHeader
        title="Novo orçamento"
        description="Responda as perguntas abaixo — falando ou digitando — para gerar o orçamento e enviar pro cliente."
      />
      <AvisoCadastroIncompleto faltando={faltandoCadastro} contexto="O orçamento e o contrato gerado a partir dele" />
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
