import { PageHeader } from "@/components/SummaryCard";
import { AvisoCadastroIncompleto } from "@/components/AvisoCadastroIncompleto";
import { CONTRACT_TEMPLATES } from "@/lib/contractTemplates";
import { camposCadastraisFaltando, getPrestadorAtual } from "@/lib/mockStore";
import { listClientes } from "@/lib/mockStore";
import { NovoContratoForm } from "./NovoContratoForm";

export default async function NovoContratoPage({
  searchParams,
}: {
  searchParams: Promise<{
    clienteId?: string;
    clienteNome?: string;
    clienteTelefone?: string;
    titulo?: string;
    escopo?: string;
    dataAgendada?: string;
    horaAgendada?: string;
  }>;
}) {
  const [clientes, params, prestador] = await Promise.all([
    listClientes(),
    searchParams,
    getPrestadorAtual(),
  ]);
  const faltandoCadastro = camposCadastraisFaltando(prestador);
  const {
    clienteId,
    clienteNome,
    clienteTelefone,
    titulo,
    escopo,
    dataAgendada,
    horaAgendada,
  } = params;

  // Se vier um nome de cliente pronto (ex.: atalho a partir de um
  // compromisso da Agenda) e já existir um cliente cadastrado com esse
  // nome, usa ele em vez de abrir o formulário de "cliente novo".
  const clienteCorrespondente = clienteNome
    ? clientes.find((c) => c.nome.toLowerCase() === clienteNome.toLowerCase())
    : undefined;

  return (
    <div>
      <PageHeader
        title="Novo contrato"
        description="Escolha um modelo, preencha os dados e gere o contrato. Ele começa como rascunho — você revisa antes de enviar para assinatura."
      />
      <AvisoCadastroIncompleto faltando={faltandoCadastro} contexto="O contrato" />
      <NovoContratoForm
        clientes={clientes}
        templates={CONTRACT_TEMPLATES}
        clienteIdInicial={
          clienteId ?? clienteCorrespondente?.id ?? (clienteNome ? "__novo__" : undefined)
        }
        clienteNovoNomeInicial={clienteCorrespondente ? undefined : clienteNome}
        clienteNovoTelefoneInicial={clienteCorrespondente ? undefined : clienteTelefone}
        tituloInicial={titulo}
        escopoInicial={escopo}
        dataAgendadaInicial={dataAgendada}
        horaAgendadaInicial={horaAgendada}
      />
    </div>
  );
}
