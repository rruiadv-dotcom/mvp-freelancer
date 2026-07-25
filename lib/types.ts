// Tipos centrais do MVP. Espelham (de forma simplificada) o que viraria
// coleções no Firestore mais adiante — ver lib/firebase.ts.

export type StatusContrato =
  | "rascunho"
  | "aguardando_assinatura"
  | "assinado"
  | "concluido"
  | "cancelado";

export type StatusFatura = "pendente" | "paga" | "atrasada" | "cancelada";

// Como o prestador recebeu (ou vai receber) o pagamento deste contrato.
// "pix_asaas": cobrança gerada e intermediada pela plataforma (ver lib/asaas.ts).
// "outro": o prestador já recebeu por fora (dinheiro, transferência, outro
// meio) e só está registrando a quitação — nenhuma cobrança é gerada.
export type FormaRecebimento = "pix_asaas" | "outro";

export type StatusProposta = "enviada" | "aceita" | "recusada";

export type CategoriaServico =
  | "jardinagem"
  | "design"
  | "consultoria"
  | "desenvolvimento"
  | "marketing"
  | "aulas_particulares";

export interface Prestador {
  id: string;
  nome: string;
  cpf: string;
  cnpjMei?: string;
  email: string;
  telefone: string;
  cidade: string;
  uf: string;
  // Preenchido depois de configurar a subconta Asaas (ver lib/asaas.ts)
  asaasSubcontaId?: string;
  planoAtivo: "gratuito" | "pro";
}

export interface Cliente {
  id: string;
  prestadorId: string;
  nome: string;
  documento: string; // CPF ou CNPJ
  email: string;
  telefone?: string;
  criadoEm: string; // ISO date
}

export interface AssinaturaEletronica {
  nomeDeclarado: string;
  documentoDeclarado: string;
  emailDeclarado: string;
  ip: string;
  dataHoraISO: string;
  hashDocumento: string;
}

export interface Contrato {
  id: string;
  prestadorId: string;
  clienteId: string;
  clienteNome: string;
  categoria: CategoriaServico;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number; // em reais
  prazoDias: number;
  formaPagamento: string;
  status: StatusContrato;
  textoContrato: string; // contrato já renderizado a partir do template
  // Respostas do questionário de personalização (ver
  // lib/questionarioContrato.ts) — perguntas específicas da categoria do
  // serviço, cujas respostas viram um bloco de "detalhamento adicional"
  // no texto do contrato, em vez de depender só do campo livre "escopo".
  respostasQuestionario?: Record<string, string>;
  linkAssinaturaToken: string;
  assinatura?: AssinaturaEletronica;
  // Data (ISO, só a parte da data) em que o serviço foi combinado para
  // acontecer. Opcional — alimenta a Agenda (ver app/(app)/agenda).
  dataAgendada?: string;
  // Horário ("HH:MM") desse mesmo compromisso, opcional.
  horaAgendada?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface Fatura {
  id: string;
  prestadorId: string;
  contratoId: string;
  clienteNome: string;
  valor: number;
  status: StatusFatura;
  formaRecebimento: FormaRecebimento;
  // true = o prestador optou por emitir nota fiscal para este serviço.
  // false = optou por não emitir (ex.: já resolveu por fora e não quer NF).
  notaFiscalSolicitada: boolean;
  // Campos que futuramente vêm da integração real com o Asaas
  asaasCobrancaId?: string;
  asaasNotaFiscalId?: string;
  pixCopiaECola?: string;
  numeroNfse?: string;
  vencimento: string;
  emitidaEm: string;
  pagaEm?: string;
}

export interface ResumoPainel {
  contratosAtivos: number;
  aguardandoAssinatura: number;
  faturasEmitidas: number;
  valorAReceber: number;
  propostasEmAberto: number;
}

// Compromisso "avulso" na Agenda — independente de Contrato. Serve tanto
// para coisas ligadas a um serviço (uma reunião, uma entrega) quanto para
// qualquer outro lembrete do dia a dia do prestador. É gerenciado 100% na
// própria aba Agenda (criar, editar, excluir), sem precisar passar por um
// Contrato.
export interface Compromisso {
  id: string;
  prestadorId: string;
  titulo: string;
  data: string; // "YYYY-MM-DD"
  hora?: string; // "HH:MM", opcional
  clienteId?: string;
  clienteNome?: string;
  clienteTelefone?: string;
  observacoes?: string;
  // Vínculos opcionais, só pra rastreabilidade — nenhum dos dois é exigido.
  contratoId?: string;
  // Preenchido quando este compromisso nasceu automaticamente da aceitação
  // de uma proposta (ver aceitarProposta em lib/mockStore.ts). Se o
  // prestador depois gerar o contrato a partir dessa proposta, este
  // compromisso avulso é removido — o contrato passa a ser a fonte da
  // data na Agenda.
  propostaId?: string;
  criadoEm: string;
  atualizadoEm: string;
}

// Formato unificado usado pela Agenda e pelo Painel: junta os contratos
// com dataAgendada e os compromissos avulsos numa lista só, ordenada por
// data. Ver listAgenda() em lib/mockStore.ts.
export interface ItemAgenda {
  chave: string;
  origem: "contrato" | "avulso";
  contratoId?: string;
  compromissoId?: string;
  titulo: string;
  data: string;
  hora?: string;
  clienteNome?: string;
  clienteTelefone?: string;
  observacoes?: string;
  valor?: number;
  statusContrato?: StatusContrato;
}

// Convite rastreável pra criar um workspace novo (ver lib/convites.ts e
// /admin). Cada convite é nomeado e de uso único — ao contrário do antigo
// esquema de "um código estático compartilhado por todo mundo"
// (INVITE_CODES), agora dá pra ver quem usou cada um, quando, e revogar
// antes do uso se precisar.
export interface Convite {
  id: string; // também é o código que a pessoa digita em /entrar
  nomeConvidado: string;
  criadoEm: string;
  usadoEm?: string;
  tenantId?: string; // preenchido no primeiro (e único) uso
  revogado: boolean;
}

export interface Proposta {
  id: string;
  prestadorId: string;
  clienteId?: string;
  clienteNome: string;
  clienteEmail?: string;
  categoria: CategoriaServico;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  status: StatusProposta;
  // Mesmas respostas do questionário de personalização usadas no
  // Contrato (ver lib/questionarioContrato.ts). Ficam guardadas aqui
  // para que o contrato gerado a partir desta proposta nasça tão
  // detalhado quanto um contrato criado manualmente.
  respostasQuestionario?: Record<string, string>;
  linkPropostaToken: string;
  // Preenchido quando o PRESTADOR decide gerar o contrato a partir desta
  // proposta já aceita (ação manual — ver gerarContratoDaProposta em
  // lib/mockStore.ts). Aceitar a proposta não gera o contrato sozinho.
  contratoGeradoId?: string;
  // Mesma ideia do Contrato.dataAgendada — quando o contrato é gerado, essa
  // data é copiada para ele.
  dataAgendada?: string;
  // Horário ("HH:MM") desse mesmo compromisso, opcional.
  horaAgendada?: string;
  criadoEm: string;
  atualizadoEm: string;
}
