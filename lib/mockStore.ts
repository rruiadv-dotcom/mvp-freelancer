import "server-only";
import { createHash, randomBytes } from "crypto";
import {
  Cliente,
  Compromisso,
  Contrato,
  EventoAssinatura,
  Fatura,
  ItemAgenda,
  Prestador,
  Proposta,
  ResumoPainel,
  StatusContrato,
  StatusProposta,
} from "./types";
import { renderContractText } from "./renderContract";
import { getTemplateById } from "./contractTemplates";
import { montarDetalhesTexto } from "./questionarioContrato";
import { getDb, firebaseConfigurado } from "./firebaseAdmin";
import { getTenantId, TENANT_DEMO_ID } from "./tenant";

/**
 * CAMADA DE DADOS — MODO DUPLO (memória OU Firestore)
 * =====================================================================
 * Este arquivo continua sendo o ÚNICO lugar que "sabe" onde os dados
 * moram — nenhuma página fala direto com o Firestore. A diferença agora
 * é que existem DOIS backends possíveis por trás das mesmas funções:
 *
 *   - MODO MEMÓRIA (padrão, sem nenhuma variável de ambiente): um único
 *     workspace de demonstração inteiro em memória, exatamente como o
 *     app sempre funcionou. É o que roda com `npm run dev` sem
 *     configurar nada — não quebra o fluxo local de quem ainda não criou
 *     um projeto Firebase.
 *
 *   - MODO FIRESTORE (quando FIREBASE_SERVICE_ACCOUNT_BASE64 está
 *     configurada — ver lib/firebaseAdmin.ts): dados reais e
 *     persistentes, um workspace isolado por pessoa que entrar em
 *     /entrar com um código de convite (ver lib/tenant.ts). Cada
 *     workspace vira o documento `prestadores/{tenantId}` no Firestore,
 *     com subcoleções `clientes`, `contratos`, `faturas`, `compromissos`
 *     e `propostas`.
 *
 * Para reduzir o risco de os dois modos "desalinharem" com o tempo, a
 * lógica de negócio (validações, montagem de objetos, efeitos colaterais
 * como criar cliente ao aceitar orçamento) é escrita UMA VEZ SÓ, e só a
 * camada de leitura/escrita (a interface Persistencia, logo abaixo) tem
 * uma implementação para cada modo.
 */

// Prazo de validade do link público de assinatura, contado a partir do
// envio (ou da reemissão). Ver enviarParaAssinatura/reemitirLinkAssinatura.
export const DIAS_VALIDADE_LINK_ASSINATURA = 15;

// Texto exato do aceite mostrado na tela de assinatura — guardado junto
// com a assinatura (AssinaturaEletronica.termoAceito) para que mudanças
// futuras na redação não apaguem o que a pessoa aceitou de fato.
export const TERMO_ACEITE_ASSINATURA =
  "Declaro que li o contrato acima, que os dados informados são meus e verdadeiros, " +
  "e manifesto minha concordância com os termos, assinando eletronicamente este documento.";

// IDs e tokens gerados com o gerador criptográfico do Node (crypto), e
// não com Math.random(): os tokens viram links públicos de assinatura e
// de proposta (documentos jurídicos e dados pessoais), então precisam
// ser imprevisíveis de verdade.
function gerarId(prefixo: string) {
  return `${prefixo}_${randomBytes(6).toString("hex")}`;
}

function gerarToken() {
  return randomBytes(16).toString("hex");
}

// Data (só a parte da data, sem hora) N dias a partir de hoje — usada nos
// dados de exemplo do modo memória, pra Agenda sempre mostrar algo
// relevante independentemente de quando o app for aberto.
function dataDaquiA(dias: number): string {
  // Usa os componentes LOCAIS da data (não toISOString/UTC) — entre 21h e
  // meia-noite no fuso do Brasil, o dia em UTC já é "amanhã".
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function registrarEvento(
  contrato: Contrato,
  evento: EventoAssinatura
): EventoAssinatura[] {
  return [...(contrato.auditoriaAssinatura ?? []), evento];
}

// ---------------------------------------------------------------------
// Validações de entrada — as Server Actions são endpoints HTTP públicos,
// então nenhuma regra pode viver só nos formulários do navegador.
// ---------------------------------------------------------------------
function validarValor(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) {
    throw new Error("Valor inválido — informe um número maior ou igual a zero.");
  }
  return valor;
}

function validarPrazo(prazo: number): number {
  if (!Number.isFinite(prazo) || prazo < 0) {
    throw new Error("Prazo inválido — informe um número de dias maior ou igual a zero.");
  }
  return Math.floor(prazo);
}

function exigirTexto(valor: string, campo: string): string {
  const limpo = (valor ?? "").trim();
  if (!limpo) throw new Error(`Preencha o campo "${campo}".`);
  return limpo;
}

function renderizarTextoContrato(params: {
  templateId: string;
  prestadorNome: string;
  prestadorDoc: string;
  clienteNome: string;
  clienteDoc?: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  respostasQuestionario?: Record<string, string>;
}): string {
  const categoria = getTemplateById(params.templateId)?.categoria ?? "outro";
  return renderContractText({
    templateId: params.templateId,
    prestadorNome: params.prestadorNome,
    prestadorDoc: params.prestadorDoc,
    clienteNome: params.clienteNome,
    clienteDoc: params.clienteDoc ?? "—",
    escopo: params.escopo,
    valor: params.valor,
    prazoDias: params.prazoDias,
    formaPagamento: params.formaPagamento,
    detalhesTexto: montarDetalhesTexto(categoria, params.respostasQuestionario),
  });
}

// Monta um Contrato completo (incluindo o texto já renderizado) a partir
// dos dados do prestador e do cliente — usada tanto para criação manual
// quanto para geração automática a partir de uma proposta aceita, nos
// dois backends.
function montarContrato(params: {
  id: string;
  prestadorId: string;
  prestadorNome: string;
  prestadorDoc: string;
  clienteId: string;
  clienteNome: string;
  clienteDoc?: string;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  status: StatusContrato;
  dataAgendada?: string;
  horaAgendada?: string;
  criadoEmOverride?: string;
  respostasQuestionario?: Record<string, string>;
}): Contrato {
  const agora = params.criadoEmOverride ?? new Date().toISOString();
  return {
    id: params.id,
    prestadorId: params.prestadorId,
    clienteId: params.clienteId,
    clienteNome: params.clienteNome,
    categoria: getTemplateById(params.templateId)?.categoria ?? "outro",
    templateId: params.templateId,
    titulo: params.titulo,
    escopo: params.escopo,
    valor: params.valor,
    prazoDias: params.prazoDias,
    formaPagamento: params.formaPagamento,
    status: params.status,
    textoContrato: renderizarTextoContrato({
      templateId: params.templateId,
      prestadorNome: params.prestadorNome,
      prestadorDoc: params.prestadorDoc,
      clienteNome: params.clienteNome,
      clienteDoc: params.clienteDoc,
      escopo: params.escopo,
      valor: params.valor,
      prazoDias: params.prazoDias,
      formaPagamento: params.formaPagamento,
      respostasQuestionario: params.respostasQuestionario,
    }),
    respostasQuestionario: params.respostasQuestionario,
    linkAssinaturaToken: gerarToken(),
    dataAgendada: params.dataAgendada,
    horaAgendada: params.horaAgendada,
    criadoEm: agora,
    atualizadoEm: agora,
  };
}

// ---------------------------------------------------------------------
// Interface comum de persistência — cada backend (memória / Firestore)
// implementa isto uma vez; toda a lógica de negócio abaixo é escrita só
// contra esta interface, sem saber (nem precisar saber) qual dos dois
// está por trás.
// ---------------------------------------------------------------------
interface Persistencia {
  getPrestador(): Promise<Prestador>;
  salvarPrestador(p: Prestador): Promise<void>;
  listClientes(): Promise<Cliente[]>;
  getCliente(id: string): Promise<Cliente | undefined>;
  salvarCliente(c: Cliente): Promise<void>;
  excluirCliente(id: string): Promise<void>;
  listContratos(): Promise<Contrato[]>;
  getContrato(id: string): Promise<Contrato | undefined>;
  salvarContrato(c: Contrato): Promise<void>;
  listFaturas(): Promise<Fatura[]>;
  getFatura(id: string): Promise<Fatura | undefined>;
  salvarFatura(f: Fatura): Promise<void>;
  listCompromissos(): Promise<Compromisso[]>;
  getCompromisso(id: string): Promise<Compromisso | undefined>;
  salvarCompromisso(c: Compromisso): Promise<void>;
  excluirCompromisso(id: string): Promise<void>;
  listPropostas(): Promise<Proposta[]>;
  getProposta(id: string): Promise<Proposta | undefined>;
  salvarProposta(p: Proposta): Promise<void>;
}

// =======================================================================
// MODO MEMÓRIA — implementação de fallback, um único workspace demo
// =======================================================================

export const PRESTADOR_DEMO: Prestador = {
  id: TENANT_DEMO_ID,
  nome: "Rodrigo Rui",
  cpf: "000.000.000-00",
  cnpjMei: "00.000.000/0001-00",
  email: "rrui.adv@gmail.com",
  telefone: "(11) 90000-0000",
  cidade: "São Paulo",
  uf: "SP",
  asaasSubcontaId: undefined, // ainda não conectado — ver lib/asaas.ts
  planoAtivo: "gratuito",
};

// Usada só para popular os dados de exemplo abaixo (com id/data fixos, e
// já com assinatura simulada em alguns casos).
function criarContratoSeed(params: {
  id: string;
  clienteId: string;
  clienteNome: string;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  status: StatusContrato;
  criadoEm: string;
  assinado?: boolean;
  dataAgendada?: string;
}): Contrato {
  const base = montarContrato({
    id: params.id,
    prestadorId: PRESTADOR_DEMO.id,
    prestadorNome: PRESTADOR_DEMO.nome,
    prestadorDoc: PRESTADOR_DEMO.cnpjMei ?? PRESTADOR_DEMO.cpf,
    clienteId: params.clienteId,
    clienteNome: params.clienteNome,
    templateId: params.templateId,
    titulo: params.titulo,
    escopo: params.escopo,
    valor: params.valor,
    prazoDias: params.prazoDias,
    formaPagamento: params.formaPagamento,
    status: params.status,
    dataAgendada: params.dataAgendada,
    criadoEmOverride: params.criadoEm,
  });

  return {
    ...base,
    // Mesmo nos dados de exemplo o hash é calculado de verdade sobre o
    // texto do contrato: assim a página /verificar funciona na
    // demonstração e o que se vê aqui é o mesmo que acontece em produção
    // (antes era a string fixa "sha256:demo-...", que não verificava nada).
    assinatura: params.assinado
      ? {
          nomeDeclarado: params.clienteNome,
          documentoDeclarado: "—",
          emailDeclarado: "cliente@example.com",
          ip: "203.0.113.10",
          navegador: "Mozilla/5.0 (dados de exemplo)",
          termoAceito: TERMO_ACEITE_ASSINATURA,
          dataHoraISO: params.criadoEm,
          hashDocumento:
            "sha256:" +
            createHash("sha256").update(base.textoContrato, "utf8").digest("hex"),
        }
      : undefined,
    auditoriaAssinatura: params.assinado
      ? [
          { tipo: "link_gerado" as const, dataHoraISO: params.criadoEm },
          {
            tipo: "link_aberto" as const,
            dataHoraISO: params.criadoEm,
            ip: "203.0.113.10",
          },
          {
            tipo: "assinado" as const,
            dataHoraISO: params.criadoEm,
            ip: "203.0.113.10",
            navegador: "Mozilla/5.0 (dados de exemplo)",
          },
        ]
      : undefined,
  };
}

// Tudo dentro desta função só é executado uma vez por processo (ver o
// bloco "Estado compartilhado" logo abaixo) — ela apenas DESCREVE os
// dados de exemplo. Isso evita que os arrays sejam recriados do zero a
// cada recarregamento de módulo do Next.js em desenvolvimento (Fast
// Refresh / Turbopack), o que fazia com que orçamentos e contratos
// criados na hora "sumissem" ao navegar para uma rota ainda não
// compilada nesta sessão do servidor.
function montarSeedInicial() {
  const clientes: Cliente[] = [
    {
      id: "cli_1",
      prestadorId: PRESTADOR_DEMO.id,
      nome: "Condomínio Jardins do Vale",
      documento: "12.345.678/0001-90",
      email: "sindico@jardinsdovale.com.br",
      telefone: "(11) 98888-1111",
      criadoEm: "2026-05-10T12:00:00.000Z",
    },
    {
      id: "cli_2",
      prestadorId: PRESTADOR_DEMO.id,
      nome: "Fernanda Lima",
      documento: "123.456.789-00",
      email: "fernanda.lima@gmail.com",
      criadoEm: "2026-06-02T12:00:00.000Z",
    },
    {
      id: "cli_3",
      prestadorId: PRESTADOR_DEMO.id,
      nome: "Restaurante Raiz Orgânica",
      documento: "98.765.432/0001-10",
      email: "contato@raizorganica.com.br",
      telefone: "(21) 97777-2222",
      criadoEm: "2026-06-18T12:00:00.000Z",
    },
  ];

  const contratos: Contrato[] = [
    criarContratoSeed({
      id: "ctr_1",
      clienteId: "cli_1",
      clienteNome: "Condomínio Jardins do Vale",
      templateId: "jardinagem",
      titulo: "Paisagismo da área comum — Jardins do Vale",
      escopo:
        "Replantio dos canteiros da entrada, poda das árvores do playground e troca da grama do salão de festas.",
      valor: 1800,
      prazoDias: 20,
      formaPagamento: "50% na assinatura e 50% na entrega, via Pix",
      status: "concluido",
      criadoEm: "2026-05-12T14:00:00.000Z",
      assinado: true,
      dataAgendada: dataDaquiA(-14),
    }),
    criarContratoSeed({
      id: "ctr_2",
      clienteId: "cli_2",
      clienteNome: "Fernanda Lima",
      templateId: "jardinagem",
      titulo: "Manutenção mensal de jardim residencial",
      escopo:
        "Poda de arbustos, corte de grama, adubação dos canteiros e limpeza geral do jardim, 1x por mês.",
      valor: 640,
      prazoDias: 30,
      formaPagamento: "Pagamento único via Pix na assinatura",
      status: "assinado",
      criadoEm: "2026-06-05T09:30:00.000Z",
      assinado: true,
      dataAgendada: dataDaquiA(1),
    }),
    criarContratoSeed({
      id: "ctr_3",
      clienteId: "cli_3",
      clienteNome: "Restaurante Raiz Orgânica",
      templateId: "jardinagem",
      titulo: "Instalação de horta orgânica",
      escopo:
        "Montagem de 6 canteiros elevados, sistema de irrigação por gotejamento e plantio inicial de temperos e hortaliças.",
      valor: 4200,
      prazoDias: 25,
      formaPagamento: "3x via Pix (assinatura, entrega parcial, entrega final)",
      status: "aguardando_assinatura",
      criadoEm: "2026-06-20T11:15:00.000Z",
      dataAgendada: dataDaquiA(4),
    }),
    criarContratoSeed({
      id: "ctr_4",
      clienteId: "cli_3",
      clienteNome: "Restaurante Raiz Orgânica",
      templateId: "jardinagem",
      titulo: "Poda de árvores e limpeza do terreno",
      escopo:
        "Poda das árvores do estacionamento, remoção de galhos secos e limpeza do terreno ao fundo do restaurante.",
      valor: 1500,
      prazoDias: 30,
      formaPagamento: "Mensal, via Pix, todo dia 5",
      status: "rascunho",
      criadoEm: "2026-06-28T16:45:00.000Z",
      dataAgendada: dataDaquiA(0),
    }),
  ];

  // Exemplos abrangendo vários meses de 2026, pra que os cartões "Quanto
  // você faturou" (por mês e por ano) e "Faturado este mês" do painel já
  // mostrem números representativos assim que o app é aberto pela
  // primeira vez, sem precisar cadastrar nada.
  const faturas: Fatura[] = [
    {
      id: "fat_1",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_1",
      clienteNome: "Condomínio Jardins do Vale",
      valor: 1800,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: true,
      numeroNfse: "2026/000098",
      vencimento: "2026-05-16T00:00:00.000Z",
      emitidaEm: "2026-05-14T10:00:00.000Z",
      pagaEm: "2026-05-15T08:12:00.000Z",
    },
    {
      id: "fat_2",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-02-05T00:00:00.000Z",
      emitidaEm: "2026-02-03T09:00:00.000Z",
      pagaEm: "2026-02-05T09:20:00.000Z",
    },
    {
      id: "fat_3",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-03-05T00:00:00.000Z",
      emitidaEm: "2026-03-03T09:00:00.000Z",
      pagaEm: "2026-03-05T08:50:00.000Z",
    },
    {
      id: "fat_4",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-04-05T00:00:00.000Z",
      emitidaEm: "2026-04-03T09:00:00.000Z",
      pagaEm: "2026-04-05T09:05:00.000Z",
    },
    {
      id: "fat_5",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-05-05T00:00:00.000Z",
      emitidaEm: "2026-05-03T09:00:00.000Z",
      pagaEm: "2026-05-05T09:00:00.000Z",
    },
    {
      id: "fat_6",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-06-05T00:00:00.000Z",
      emitidaEm: "2026-06-03T09:00:00.000Z",
      pagaEm: "2026-06-05T09:10:00.000Z",
    },
    {
      id: "fat_7",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_2",
      clienteNome: "Fernanda Lima",
      valor: 640,
      status: "paga",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: false,
      vencimento: "2026-07-05T00:00:00.000Z",
      emitidaEm: "2026-07-01T09:00:00.000Z",
      pagaEm: "2026-07-01T09:30:00.000Z",
    },
    {
      id: "fat_8",
      prestadorId: PRESTADOR_DEMO.id,
      contratoId: "ctr_3",
      clienteNome: "Restaurante Raiz Orgânica",
      valor: 4200,
      status: "pendente",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: true,
      vencimento: "2026-07-20T00:00:00.000Z",
      emitidaEm: "2026-07-01T09:00:00.000Z",
    },
  ];

  // Compromissos avulsos da Agenda — independentes de Contrato.
  const compromissos: Compromisso[] = [
    {
      id: "comp_1",
      prestadorId: PRESTADOR_DEMO.id,
      titulo: "Ligar pro Sítio Boa Vista sobre o orçamento",
      data: dataDaquiA(2),
      hora: "14:00",
      clienteNome: "Sítio Boa Vista",
      observacoes: "Confirmar se fecham antes do fim da semana.",
      criadoEm: "2026-06-30T10:00:00.000Z",
      atualizadoEm: "2026-06-30T10:00:00.000Z",
    },
  ];

  const propostas: Proposta[] = [
    {
      id: "prop_1",
      prestadorId: PRESTADOR_DEMO.id,
      clienteNome: "Sítio Boa Vista",
      clienteEmail: "contato@sitioboavista.com.br",
      categoria: "jardinagem",
      templateId: "jardinagem",
      titulo: "Manutenção de jardim — proposta inicial",
      escopo:
        "Corte de grama, poda de cercas-vivas e revisão do sistema de irrigação da área externa.",
      valor: 1200,
      prazoDias: 30,
      formaPagamento: "Mensal, via Pix, todo dia 10",
      status: "enviada",
      linkPropostaToken: gerarToken(),
      criadoEm: "2026-06-29T15:00:00.000Z",
      atualizadoEm: "2026-06-29T15:00:00.000Z",
    },
  ];

  return { clientes, contratos, faturas, compromissos, propostas };
}

// Por quê pendurado em "globalThis": em desenvolvimento, o Next.js/
// Turbopack recarrega módulos a cada alteração de arquivo (Fast Refresh)
// e também na primeira vez que uma rota ainda não visitada é compilada.
// Se os arrays fossem `const` direto no topo do módulo, cada um desses
// recarregamentos criaria uma cópia NOVA e vazia dos dados. Guardando o
// estado em `globalThis`, ele sobrevive a esses recarregamentos — só é
// recriado de verdade quando o processo do servidor reinicia.
const globalParaStore = globalThis as unknown as {
  __freelaMockStore?: ReturnType<typeof montarSeedInicial>;
};

const memoria =
  globalParaStore.__freelaMockStore ??
  (globalParaStore.__freelaMockStore = montarSeedInicial());

const persistenciaMemoria: Persistencia = {
  async getPrestador() {
    return PRESTADOR_DEMO;
  },
  async salvarPrestador(p) {
    // PRESTADOR_DEMO é o único "workspace" no modo memória — atualiza os
    // campos in-place pra manter a mesma referência usada nos dados seed.
    Object.assign(PRESTADOR_DEMO, p);
  },
  async listClientes() {
    return memoria.clientes;
  },
  async getCliente(id) {
    return memoria.clientes.find((c) => c.id === id);
  },
  async salvarCliente(c) {
    const i = memoria.clientes.findIndex((x) => x.id === c.id);
    if (i >= 0) memoria.clientes[i] = c;
    else memoria.clientes.unshift(c);
  },
  async excluirCliente(id) {
    const i = memoria.clientes.findIndex((c) => c.id === id);
    if (i !== -1) memoria.clientes.splice(i, 1);
  },
  async listContratos() {
    return memoria.contratos;
  },
  async getContrato(id) {
    return memoria.contratos.find((c) => c.id === id);
  },
  async salvarContrato(c) {
    const i = memoria.contratos.findIndex((x) => x.id === c.id);
    if (i >= 0) memoria.contratos[i] = c;
    else memoria.contratos.unshift(c);
  },
  async listFaturas() {
    return memoria.faturas;
  },
  async getFatura(id) {
    return memoria.faturas.find((f) => f.id === id);
  },
  async salvarFatura(f) {
    const i = memoria.faturas.findIndex((x) => x.id === f.id);
    if (i >= 0) memoria.faturas[i] = f;
    else memoria.faturas.unshift(f);
  },
  async listCompromissos() {
    return memoria.compromissos;
  },
  async getCompromisso(id) {
    return memoria.compromissos.find((c) => c.id === id);
  },
  async salvarCompromisso(c) {
    const i = memoria.compromissos.findIndex((x) => x.id === c.id);
    if (i >= 0) memoria.compromissos[i] = c;
    else memoria.compromissos.unshift(c);
  },
  async excluirCompromisso(id) {
    const i = memoria.compromissos.findIndex((c) => c.id === id);
    if (i !== -1) memoria.compromissos.splice(i, 1);
  },
  async listPropostas() {
    return memoria.propostas;
  },
  async getProposta(id) {
    return memoria.propostas.find((p) => p.id === id);
  },
  async salvarProposta(p) {
    const i = memoria.propostas.findIndex((x) => x.id === p.id);
    if (i >= 0) memoria.propostas[i] = p;
    else memoria.propostas.unshift(p);
  },
};

// =======================================================================
// MODO FIRESTORE — um workspace real por tenantId, sob prestadores/{id}
// =======================================================================

function criarPersistenciaFirestore(tenantId: string): Persistencia {
  const base = getDb().collection("prestadores").doc(tenantId);

  return {
    async getPrestador() {
      const snap = await base.get();
      if (!snap.exists) {
        throw new Error(
          "Workspace não encontrado no Firestore. Entre novamente em /entrar."
        );
      }
      return snap.data() as Prestador;
    },
    async salvarPrestador(p) {
      // Sobrescreve o documento inteiro (não merge) — atualizarPrestador()
      // já monta o objeto Prestador completo a partir do atual antes de
      // chamar isto, então um .set() simples evita o problema de
      // ignoreUndefinedProperties (ver lib/firebaseAdmin.ts) fazer um
      // merge silenciosamente não apagar um campo que o usuário limpou.
      await base.set(p);
    },
    async listClientes() {
      const snap = await base.collection("clientes").get();
      return snap.docs.map((d) => d.data() as Cliente);
    },
    async getCliente(id) {
      const snap = await base.collection("clientes").doc(id).get();
      return snap.exists ? (snap.data() as Cliente) : undefined;
    },
    async salvarCliente(c) {
      await base.collection("clientes").doc(c.id).set(c);
    },
    async excluirCliente(id) {
      await base.collection("clientes").doc(id).delete();
    },
    async listContratos() {
      const snap = await base.collection("contratos").get();
      return snap.docs.map((d) => d.data() as Contrato);
    },
    async getContrato(id) {
      const snap = await base.collection("contratos").doc(id).get();
      return snap.exists ? (snap.data() as Contrato) : undefined;
    },
    async salvarContrato(c) {
      await base.collection("contratos").doc(c.id).set(c);
    },
    async listFaturas() {
      const snap = await base.collection("faturas").get();
      return snap.docs.map((d) => d.data() as Fatura);
    },
    async getFatura(id) {
      const snap = await base.collection("faturas").doc(id).get();
      return snap.exists ? (snap.data() as Fatura) : undefined;
    },
    async salvarFatura(f) {
      await base.collection("faturas").doc(f.id).set(f);
    },
    async listCompromissos() {
      const snap = await base.collection("compromissos").get();
      return snap.docs.map((d) => d.data() as Compromisso);
    },
    async getCompromisso(id) {
      const snap = await base.collection("compromissos").doc(id).get();
      return snap.exists ? (snap.data() as Compromisso) : undefined;
    },
    async salvarCompromisso(c) {
      await base.collection("compromissos").doc(c.id).set(c);
    },
    async excluirCompromisso(id) {
      await base.collection("compromissos").doc(id).delete();
    },
    async listPropostas() {
      const snap = await base.collection("propostas").get();
      return snap.docs.map((d) => d.data() as Proposta);
    },
    async getProposta(id) {
      const snap = await base.collection("propostas").doc(id).get();
      return snap.exists ? (snap.data() as Proposta) : undefined;
    },
    async salvarProposta(p) {
      await base.collection("propostas").doc(p.id).set(p);
    },
  };
}

// Cria um workspace novo e vazio no Firestore — chamada pela página
// /entrar (ver app/entrar/actions.ts) depois de validar o código de
// convite. Não existe equivalente no modo memória (lá só existe o único
// workspace de demonstração, fixo).
export async function criarWorkspace(
  tenantId: string,
  dados?: { nome?: string; email?: string }
): Promise<void> {
  if (!firebaseConfigurado()) {
    throw new Error(
      "Criar novos workspaces exige o Firestore configurado — ver FIREBASE_SERVICE_ACCOUNT_BASE64 no README."
    );
  }
  const novoPrestador: Prestador = {
    id: tenantId,
    nome: dados?.nome?.trim() || "Meu negócio",
    cpf: "",
    email: dados?.email?.trim() || "",
    telefone: "",
    cidade: "",
    uf: "",
    planoAtivo: "gratuito",
  };
  await getDb().collection("prestadores").doc(tenantId).set(novoPrestador);
}

// Resolve qual Persistencia usar na requisição atual: se o Firestore
// estiver configurado, lê o cookie de workspace (ver lib/tenant.ts) e
// aponta pro Firestore; senão, cai no modo memória (workspace único).
async function persistencia(): Promise<Persistencia> {
  if (firebaseConfigurado()) {
    const tenantId = await getTenantId();
    if (!tenantId) {
      throw new Error(
        "Nenhum workspace ativo. Acesse /entrar com um código de convite."
      );
    }
    return criarPersistenciaFirestore(tenantId);
  }
  return persistenciaMemoria;
}

// Localiza um Contrato/Proposta por token SEM depender de cookie de
// workspace — é o caminho usado pelas páginas públicas (/assinar/[token]
// e /proposta/[token]), que quem abre é o CLIENTE do prestador, sem
// nenhum workspace próprio. No modo Firestore, isso exige uma busca
// "collection group" (varre a subcoleção de todos os workspaces de uma
// vez — ver nota sobre índices em lib/firebaseAdmin.ts). No modo
// memória, como só existe um workspace, é uma busca comum.
async function localizarContratoPorTokenGlobal(
  token: string
): Promise<{ p: Persistencia; contrato: Contrato } | undefined> {
  if (firebaseConfigurado()) {
    const snap = await getDb()
      .collectionGroup("contratos")
      .where("linkAssinaturaToken", "==", token)
      .limit(1)
      .get();
    if (snap.empty) return undefined;
    const doc = snap.docs[0];
    const tenantId = doc.ref.parent.parent?.id;
    if (!tenantId) return undefined;
    return { p: criarPersistenciaFirestore(tenantId), contrato: doc.data() as Contrato };
  }
  const achado = await persistenciaMemoria.listContratos();
  const contrato = achado.find((c) => c.linkAssinaturaToken === token);
  return contrato ? { p: persistenciaMemoria, contrato } : undefined;
}

async function localizarPropostaPorTokenGlobal(
  token: string
): Promise<{ p: Persistencia; proposta: Proposta } | undefined> {
  if (firebaseConfigurado()) {
    const snap = await getDb()
      .collectionGroup("propostas")
      .where("linkPropostaToken", "==", token)
      .limit(1)
      .get();
    if (snap.empty) return undefined;
    const doc = snap.docs[0];
    const tenantId = doc.ref.parent.parent?.id;
    if (!tenantId) return undefined;
    return { p: criarPersistenciaFirestore(tenantId), proposta: doc.data() as Proposta };
  }
  const lista = await persistenciaMemoria.listPropostas();
  const proposta = lista.find((pr) => pr.linkPropostaToken === token);
  return proposta ? { p: persistenciaMemoria, proposta } : undefined;
}

// ---------------------------------------------------------------------
// API da camada de dados (o que as páginas efetivamente chamam) —
// idêntica à de antes; por trás, cada função decide (via persistencia())
// se fala com a memória ou com o Firestore.
// ---------------------------------------------------------------------

export async function getPrestadorAtual(): Promise<Prestador> {
  const p = await persistencia();
  return p.getPrestador();
}

// Atualiza os dados cadastrais do prestador atual (ver formulário em
// app/(app)/configuracoes). Sem isso, um workspace novo criado via
// /entrar nunca tinha como preencher CPF/CNPJ/cidade/UF — e esses campos
// vazios vazavam pro texto do contrato e do recibo (ver
// lib/renderContract.ts e app/(app)/faturas/[id]/recibo/page.tsx).
export async function atualizarPrestador(dados: {
  nome: string;
  cpf: string;
  cnpjMei: string;
  email: string;
  telefone: string;
  cidade: string;
  uf: string;
}): Promise<Prestador> {
  const p = await persistencia();
  const atual = await p.getPrestador();
  const atualizado: Prestador = {
    ...atual,
    nome: dados.nome.trim() || atual.nome,
    cpf: dados.cpf.trim(),
    cnpjMei: dados.cnpjMei.trim() || undefined,
    email: dados.email.trim(),
    telefone: dados.telefone.trim(),
    cidade: dados.cidade.trim(),
    uf: dados.uf.trim().toUpperCase().slice(0, 2),
  };
  await p.salvarPrestador(atualizado);
  return atualizado;
}

/**
 * Quais dados cadastrais do prestador ainda faltam. Esses campos entram
 * direto no texto do contrato e do recibo (qualificação das partes), e
 * antes só eram cobrados dentro de /configuracoes — tela em que um
 * workspace novo normalmente nunca entra. Agora o aviso é mostrado no
 * momento em que a falta importa (ver AvisoCadastroIncompleto).
 */
export function camposCadastraisFaltando(prestador: Prestador): string[] {
  const faltando: string[] = [];
  if (!prestador.nome?.trim() || prestador.nome.trim() === "Meu negócio") {
    faltando.push("seu nome ou razão social");
  }
  if (!prestador.cpf?.trim() && !prestador.cnpjMei?.trim()) faltando.push("CPF ou CNPJ");
  if (!prestador.cidade?.trim()) faltando.push("cidade");
  if (!prestador.uf?.trim()) faltando.push("UF");
  return faltando;
}

export async function listContratos(): Promise<Contrato[]> {
  const p = await persistencia();
  const lista = await p.listContratos();
  return [...lista].sort(
    (a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm)
  );
}

export async function getContrato(id: string): Promise<Contrato | undefined> {
  // Sempre escopado ao workspace atual (cookie). A antiga busca global
  // por id (sem cookie) permitia a qualquer visitante ler contratos de
  // QUALQUER workspace conhecendo só o id — a página pública de proposta,
  // único caso legítimo, agora usa getContratoDaPropostaPorToken().
  const p = await persistencia();
  return p.getContrato(id);
}

// Contrato já gerado a partir de uma proposta, localizado pelo TOKEN da
// proposta (link público) — sem cookie, mas restrito ao contrato daquela
// proposta específica, dentro do workspace dono dela.
export async function getContratoDaPropostaPorToken(
  token: string
): Promise<Contrato | undefined> {
  const achado = await localizarPropostaPorTokenGlobal(token);
  if (!achado?.proposta.contratoGeradoId) return undefined;
  return achado.p.getContrato(achado.proposta.contratoGeradoId);
}

export async function getContratoPorToken(
  token: string
): Promise<Contrato | undefined> {
  const achado = await localizarContratoPorTokenGlobal(token);
  return achado?.contrato;
}

export async function listClientes(): Promise<Cliente[]> {
  const p = await persistencia();
  const lista = await p.listClientes();
  return [...lista].sort((a, b) => a.nome.localeCompare(b.nome));
}

export async function getCliente(id: string): Promise<Cliente | undefined> {
  const p = await persistencia();
  return p.getCliente(id);
}

// Nenhum fluxo grava o status "atrasada" — ele é DERIVADO na leitura:
// fatura pendente com vencimento no passado aparece como atrasada, sem
// precisar de job agendado nem de escrita extra.
function comStatusDerivado(f: Fatura): Fatura {
  if (f.status === "pendente" && +new Date(f.vencimento) < Date.now()) {
    return { ...f, status: "atrasada" };
  }
  return f;
}

export async function listFaturas(): Promise<Fatura[]> {
  const p = await persistencia();
  const lista = await p.listFaturas();
  return [...lista]
    .map(comStatusDerivado)
    .sort((a, b) => +new Date(b.emitidaEm) - +new Date(a.emitidaEm));
}

export async function getFatura(id: string): Promise<Fatura | undefined> {
  const p = await persistencia();
  const fatura = await p.getFatura(id);
  return fatura ? comStatusDerivado(fatura) : undefined;
}

export async function listPropostas(): Promise<Proposta[]> {
  const p = await persistencia();
  const lista = await p.listPropostas();
  return [...lista].sort(
    (a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm)
  );
}

export async function getProposta(id: string): Promise<Proposta | undefined> {
  const p = await persistencia();
  return p.getProposta(id);
}

export async function getPropostaPorToken(
  token: string
): Promise<Proposta | undefined> {
  const achado = await localizarPropostaPorTokenGlobal(token);
  return achado?.proposta;
}

/**
 * Lista unificada da Agenda: junta (1) os contratos com uma data marcada
 * e (2) os compromissos avulsos. Inclui passado e futuro. Só exclui
 * contratos cancelados.
 */
export async function listAgenda(): Promise<ItemAgenda[]> {
  const p = await persistencia();
  const [contratos, compromissos, clientes] = await Promise.all([
    p.listContratos(),
    p.listCompromissos(),
    p.listClientes(),
  ]);

  const itensContrato: ItemAgenda[] = contratos
    .filter((c) => Boolean(c.dataAgendada) && c.status !== "cancelado")
    .map((c) => {
      const cliente = clientes.find((cl) => cl.id === c.clienteId);
      return {
        chave: `ctr_${c.id}`,
        origem: "contrato" as const,
        contratoId: c.id,
        titulo: c.titulo,
        data: c.dataAgendada as string,
        hora: c.horaAgendada,
        clienteNome: c.clienteNome,
        clienteTelefone: cliente?.telefone,
        valor: c.valor,
        statusContrato: c.status,
      };
    });

  const itensAvulsos: ItemAgenda[] = compromissos.map((co) => ({
    chave: `comp_${co.id}`,
    origem: "avulso" as const,
    compromissoId: co.id,
    contratoId: co.contratoId,
    titulo: co.titulo,
    data: co.data,
    hora: co.hora,
    clienteNome: co.clienteNome,
    clienteTelefone: co.clienteTelefone,
    observacoes: co.observacoes,
  }));

  return [...itensContrato, ...itensAvulsos].sort((a, b) =>
    (a.data + (a.hora ?? "99:99")).localeCompare(b.data + (b.hora ?? "99:99"))
  );
}

export async function getCompromisso(
  id: string
): Promise<Compromisso | undefined> {
  const p = await persistencia();
  return p.getCompromisso(id);
}

export async function criarCompromisso(dados: {
  titulo: string;
  data: string;
  hora?: string;
  clienteId?: string;
  clienteNome?: string;
  clienteTelefone?: string;
  observacoes?: string;
  contratoId?: string;
  propostaId?: string;
}): Promise<Compromisso> {
  const p = await persistencia();
  const prestador = await p.getPrestador();
  const agora = new Date().toISOString();
  const novo: Compromisso = {
    id: gerarId("comp"),
    prestadorId: prestador.id,
    titulo: dados.titulo,
    data: dados.data,
    hora: dados.hora,
    clienteId: dados.clienteId,
    clienteNome: dados.clienteNome,
    clienteTelefone: dados.clienteTelefone,
    observacoes: dados.observacoes,
    contratoId: dados.contratoId,
    propostaId: dados.propostaId,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  await p.salvarCompromisso(novo);
  return novo;
}

export async function atualizarCompromisso(
  id: string,
  dados: {
    titulo: string;
    data: string;
    hora?: string;
    clienteNome?: string;
    clienteTelefone?: string;
    observacoes?: string;
  }
): Promise<void> {
  const p = await persistencia();
  const existente = await p.getCompromisso(id);
  if (!existente) throw new Error("Compromisso não encontrado");
  await p.salvarCompromisso({
    ...existente,
    titulo: dados.titulo,
    data: dados.data,
    hora: dados.hora,
    clienteNome: dados.clienteNome,
    clienteTelefone: dados.clienteTelefone,
    observacoes: dados.observacoes,
    atualizadoEm: new Date().toISOString(),
  });
}

export async function excluirCompromisso(id: string): Promise<void> {
  const p = await persistencia();
  const existente = await p.getCompromisso(id);
  if (!existente) throw new Error("Compromisso não encontrado");
  await p.excluirCompromisso(id);
}

export async function getResumoPainel(): Promise<ResumoPainel> {
  const p = await persistencia();
  const [contratos, faturas, propostas] = await Promise.all([
    p.listContratos(),
    p.listFaturas(),
    p.listPropostas(),
  ]);

  const contratosAtivos = contratos.filter((c) =>
    ["aguardando_assinatura", "assinado"].includes(c.status)
  ).length;
  const aguardandoAssinatura = contratos.filter(
    (c) => c.status === "aguardando_assinatura"
  ).length;
  const faturasEmitidas = faturas.length;
  const valorAReceber = faturas
    .filter((f) => f.status === "pendente" || f.status === "atrasada")
    .reduce((soma, f) => soma + f.valor, 0);
  const propostasEmAberto = propostas.filter(
    (p) => p.status === "enviada"
  ).length;

  return {
    contratosAtivos,
    aguardandoAssinatura,
    faturasEmitidas,
    valorAReceber,
    propostasEmAberto,
  };
}

// ---------------------------------------------------------------------
// Mutações (Server Actions chamam estas funções — ver app/**/actions.ts)
// ---------------------------------------------------------------------

export async function criarCliente(dados: {
  nome: string;
  documento: string;
  email: string;
  telefone?: string;
}): Promise<Cliente> {
  const p = await persistencia();
  const prestador = await p.getPrestador();
  const novo: Cliente = {
    id: gerarId("cli"),
    prestadorId: prestador.id,
    nome: exigirTexto(dados.nome, "nome do cliente"),
    documento: dados.documento?.trim() || "—",
    email: dados.email?.trim() || "—",
    telefone: dados.telefone?.trim() || undefined,
    criadoEm: new Date().toISOString(),
  };
  await p.salvarCliente(novo);
  return novo;
}

/**
 * Corrige os dados de um cliente já cadastrado. Sem isto, um telefone
 * digitado errado no cadastro deixava todos os atalhos de WhatsApp
 * daquele cliente quebrados para sempre — não havia nenhuma tela de
 * edição no app.
 *
 * O nome também é propagado para os contratos e faturas existentes, que
 * guardam uma cópia de `clienteNome` para exibição.
 */
export async function atualizarCliente(
  id: string,
  dados: { nome: string; documento: string; email: string; telefone?: string }
): Promise<Cliente> {
  const p = await persistencia();
  const atual = await p.getCliente(id);
  if (!atual) throw new Error("Cliente não encontrado");

  const atualizado: Cliente = {
    ...atual,
    nome: exigirTexto(dados.nome, "nome do cliente"),
    documento: dados.documento?.trim() || "—",
    email: dados.email?.trim() || "—",
    telefone: dados.telefone?.trim() || undefined,
  };
  await p.salvarCliente(atualizado);

  if (atualizado.nome !== atual.nome) {
    const [contratos, faturas] = await Promise.all([
      p.listContratos(),
      p.listFaturas(),
    ]);
    await Promise.all([
      ...contratos
        .filter((c) => c.clienteId === id)
        .map((c) => p.salvarContrato({ ...c, clienteNome: atualizado.nome })),
      ...faturas
        .filter((f) => contratos.some((c) => c.id === f.contratoId && c.clienteId === id))
        .map((f) => p.salvarFatura({ ...f, clienteNome: atualizado.nome })),
    ]);
  }

  return atualizado;
}

/**
 * Exclui um cliente — só quando ele não tem nenhum contrato ou orçamento
 * ligado a ele. Apagar um cliente com histórico deixaria contratos e
 * faturas órfãos (e o histórico é justamente a prova do serviço
 * prestado), então nesses casos o app recusa e explica.
 */
export async function excluirCliente(id: string): Promise<void> {
  const p = await persistencia();
  const cliente = await p.getCliente(id);
  if (!cliente) throw new Error("Cliente não encontrado");

  const [contratos, propostas] = await Promise.all([
    p.listContratos(),
    p.listPropostas(),
  ]);
  const temContrato = contratos.some((c) => c.clienteId === id);
  const temProposta = propostas.some((pr) => pr.clienteId === id);
  if (temContrato || temProposta) {
    throw new Error(
      "Este cliente tem contratos ou orçamentos no histórico e por isso não pode ser excluído. Você pode corrigir os dados dele."
    );
  }
  await p.excluirCliente(id);
}

export async function criarContrato(dados: {
  clienteId: string;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  dataAgendada?: string;
  horaAgendada?: string;
  respostasQuestionario?: Record<string, string>;
}): Promise<Contrato> {
  const p = await persistencia();
  const [prestador, cliente] = await Promise.all([
    p.getPrestador(),
    p.getCliente(dados.clienteId),
  ]);
  if (!cliente) throw new Error("Cliente não encontrado");

  const novo = montarContrato({
    id: gerarId("ctr"),
    prestadorId: prestador.id,
    prestadorNome: prestador.nome,
    prestadorDoc: prestador.cnpjMei ?? prestador.cpf,
    clienteId: cliente.id,
    clienteNome: cliente.nome,
    clienteDoc: cliente.documento,
    templateId: dados.templateId,
    titulo: exigirTexto(dados.titulo, "título"),
    escopo: exigirTexto(dados.escopo, "escopo"),
    valor: validarValor(dados.valor),
    prazoDias: validarPrazo(dados.prazoDias),
    formaPagamento: dados.formaPagamento,
    status: "rascunho",
    dataAgendada: dados.dataAgendada,
    horaAgendada: dados.horaAgendada,
    respostasQuestionario: dados.respostasQuestionario,
  });
  await p.salvarContrato(novo);
  return novo;
}

/**
 * Edita os dados de um contrato ENQUANTO ele ainda está em rascunho.
 * Como o texto do contrato é gerado a partir destes mesmos campos, ele é
 * re-renderizado aqui.
 */
export async function atualizarContrato(
  id: string,
  dados: {
    titulo: string;
    escopo: string;
    valor: number;
    prazoDias: number;
    formaPagamento: string;
    respostasQuestionario?: Record<string, string>;
  }
): Promise<Contrato> {
  const p = await persistencia();
  const [prestador, contrato] = await Promise.all([
    p.getPrestador(),
    p.getContrato(id),
  ]);
  if (!contrato) throw new Error("Contrato não encontrado");
  if (contrato.status !== "rascunho") {
    throw new Error(
      "Só é possível editar o contrato enquanto ele está em rascunho."
    );
  }
  const cliente = await p.getCliente(contrato.clienteId);
  // Mantém as respostas anteriores se esta chamada não mandar nenhuma
  // (ex.: uma edição futura que só mexe em outros campos).
  const respostasQuestionario =
    dados.respostasQuestionario ?? contrato.respostasQuestionario;

  const atualizado: Contrato = {
    ...contrato,
    titulo: exigirTexto(dados.titulo, "título"),
    escopo: exigirTexto(dados.escopo, "escopo"),
    valor: validarValor(dados.valor),
    prazoDias: validarPrazo(dados.prazoDias),
    formaPagamento: dados.formaPagamento,
    respostasQuestionario,
    textoContrato: renderizarTextoContrato({
      templateId: contrato.templateId,
      prestadorNome: prestador.nome,
      prestadorDoc: prestador.cnpjMei ?? prestador.cpf,
      clienteNome: contrato.clienteNome,
      clienteDoc: cliente?.documento,
      escopo: dados.escopo,
      valor: dados.valor,
      prazoDias: dados.prazoDias,
      formaPagamento: dados.formaPagamento,
      respostasQuestionario,
    }),
    atualizadoEm: new Date().toISOString(),
  };
  await p.salvarContrato(atualizado);
  return atualizado;
}

export async function enviarParaAssinatura(id: string): Promise<void> {
  const p = await persistencia();
  const contrato = await p.getContrato(id);
  if (!contrato) throw new Error("Contrato não encontrado");
  if (contrato.status !== "rascunho") {
    throw new Error(
      "Só é possível enviar para assinatura um contrato em rascunho."
    );
  }
  const agora = new Date();
  await p.salvarContrato({
    ...contrato,
    status: "aguardando_assinatura",
    linkAssinaturaExpiraEm: new Date(
      agora.getTime() + DIAS_VALIDADE_LINK_ASSINATURA * 86400000
    ).toISOString(),
    auditoriaAssinatura: registrarEvento(contrato, {
      tipo: "link_gerado",
      dataHoraISO: agora.toISOString(),
    }),
    atualizadoEm: agora.toISOString(),
  });
}

/**
 * Reemite o link público: gera um token NOVO (o anterior deixa de
 * funcionar na hora) e reinicia o prazo de validade. É o caminho para
 * quando o link expirou, ou quando o prestador desconfia que ele foi
 * repassado para quem não devia.
 */
export async function reemitirLinkAssinatura(id: string): Promise<Contrato> {
  const p = await persistencia();
  const contrato = await p.getContrato(id);
  if (!contrato) throw new Error("Contrato não encontrado");
  if (contrato.assinatura) {
    throw new Error("Este contrato já foi assinado — o link não pode ser reemitido.");
  }
  if (contrato.status !== "aguardando_assinatura") {
    throw new Error("Só é possível reemitir o link de um contrato aguardando assinatura.");
  }
  const agora = new Date();
  const atualizado: Contrato = {
    ...contrato,
    linkAssinaturaToken: gerarToken(),
    linkAssinaturaExpiraEm: new Date(
      agora.getTime() + DIAS_VALIDADE_LINK_ASSINATURA * 86400000
    ).toISOString(),
    auditoriaAssinatura: registrarEvento(contrato, {
      tipo: "link_reemitido",
      dataHoraISO: agora.toISOString(),
    }),
    atualizadoEm: agora.toISOString(),
  };
  await p.salvarContrato(atualizado);
  return atualizado;
}

/**
 * Registra que o link público foi ABERTO (quem, quando, de onde). É
 * chamada uma vez por visita, pela própria página pública — ver
 * app/assinar/[token]/RegistrarAbertura.tsx. Só registra enquanto o
 * contrato ainda não foi assinado, e no máximo uma vez a cada 5 minutos
 * por IP, para o histórico não virar ruído se a pessoa recarregar.
 */
export async function registrarAberturaLink(
  token: string,
  dados: { ip: string; navegador?: string }
): Promise<void> {
  const achado = await localizarContratoPorTokenGlobal(token);
  if (!achado || achado.contrato.assinatura) return;

  const agora = Date.now();
  const jaRegistrado = (achado.contrato.auditoriaAssinatura ?? []).some(
    (e) =>
      e.tipo === "link_aberto" &&
      e.ip === dados.ip &&
      agora - +new Date(e.dataHoraISO) < 5 * 60 * 1000
  );
  if (jaRegistrado) return;

  await achado.p.salvarContrato({
    ...achado.contrato,
    auditoriaAssinatura: registrarEvento(achado.contrato, {
      tipo: "link_aberto",
      dataHoraISO: new Date(agora).toISOString(),
      ip: dados.ip,
      navegador: dados.navegador,
    }),
  });
}

// O link expirou? (contratos antigos, sem prazo gravado, seguem válidos)
export function linkAssinaturaExpirado(contrato: Contrato): boolean {
  if (!contrato.linkAssinaturaExpiraEm) return false;
  return +new Date(contrato.linkAssinaturaExpiraEm) < Date.now();
}

// Cria, muda ou remove a data (e hora) marcada na Agenda para um contrato
// — pode ser usada em qualquer contrato a qualquer momento.
export async function atualizarDataAgendada(
  id: string,
  dataAgendada: string | undefined,
  horaAgendada?: string
): Promise<void> {
  const p = await persistencia();
  const contrato = await p.getContrato(id);
  if (!contrato) throw new Error("Contrato não encontrado");
  await p.salvarContrato({
    ...contrato,
    dataAgendada,
    horaAgendada: dataAgendada ? horaAgendada : undefined,
    atualizadoEm: new Date().toISOString(),
  });
}

export async function assinarContrato(
  token: string,
  dados: {
    nomeDeclarado: string;
    documentoDeclarado: string;
    emailDeclarado: string;
    ip: string;
    navegador?: string;
  }
): Promise<Contrato> {
  const achado = await localizarContratoPorTokenGlobal(token);
  if (!achado) throw new Error("Link de assinatura inválido");

  // Regras que NÃO podem viver só na tela: um contrato só é assinável
  // enquanto está aguardando assinatura, e uma assinatura já registrada
  // nunca é sobrescrita (é o registro jurídico do aceite original).
  if (achado.contrato.assinatura) {
    throw new Error("Este contrato já foi assinado.");
  }
  if (achado.contrato.status !== "aguardando_assinatura") {
    throw new Error("Este contrato não está disponível para assinatura.");
  }
  if (linkAssinaturaExpirado(achado.contrato)) {
    throw new Error(
      "O prazo deste link de assinatura venceu. Peça ao prestador para enviar um link novo."
    );
  }

  const agora = new Date().toISOString();
  const atualizado: Contrato = {
    ...achado.contrato,
    auditoriaAssinatura: registrarEvento(achado.contrato, {
      tipo: "assinado",
      dataHoraISO: agora,
      ip: dados.ip,
      navegador: dados.navegador,
    }),
    assinatura: {
      nomeDeclarado: exigirTexto(dados.nomeDeclarado, "nome"),
      documentoDeclarado: exigirTexto(dados.documentoDeclarado, "documento"),
      emailDeclarado: exigirTexto(dados.emailDeclarado, "e-mail"),
      ip: dados.ip,
      navegador: dados.navegador,
      termoAceito: TERMO_ACEITE_ASSINATURA,
      dataHoraISO: agora,
      // Hash REAL (SHA-256) do texto do contrato no momento da assinatura
      // — é o que permite provar depois que o texto não mudou.
      hashDocumento:
        "sha256:" +
        createHash("sha256")
          .update(achado.contrato.textoContrato, "utf8")
          .digest("hex"),
    },
    status: "assinado",
    atualizadoEm: agora,
  };
  await achado.p.salvarContrato(atualizado);
  return atualizado;
}

/**
 * VERIFICAÇÃO PÚBLICA DE INTEGRIDADE (ver /verificar)
 * ---------------------------------------------------------------------
 * Recebe o hash impresso no documento, localiza o contrato assinado
 * correspondente e RECALCULA o hash do texto guardado, comparando os
 * dois. Serve para um terceiro (o cliente, um advogado, um juiz) conferir
 * que o texto não foi alterado depois da assinatura, sem precisar de
 * acesso ao app.
 *
 * Devolve de propósito apenas o mínimo necessário para a conferência —
 * nunca o texto do contrato nem dados de contato das partes.
 */
export interface ResultadoVerificacao {
  encontrado: boolean;
  integro?: boolean;
  tituloContrato?: string;
  assinadoPor?: string;
  documentoAssinante?: string;
  dataHoraISO?: string;
}

export async function verificarDocumentoPorHash(
  hashInformado: string
): Promise<ResultadoVerificacao> {
  const hash = hashInformado.trim().toLowerCase().replace(/^sha256:/, "");
  if (hash.length < 16) return { encontrado: false };

  let contrato: Contrato | undefined;

  if (firebaseConfigurado()) {
    const snap = await getDb()
      .collectionGroup("contratos")
      .where("assinatura.hashDocumento", "==", `sha256:${hash}`)
      .limit(1)
      .get();
    contrato = snap.empty ? undefined : (snap.docs[0].data() as Contrato);
  } else {
    const todos = await persistenciaMemoria.listContratos();
    contrato = todos.find(
      (c) => c.assinatura?.hashDocumento?.toLowerCase() === `sha256:${hash}`
    );
  }

  if (!contrato?.assinatura) return { encontrado: false };

  const hashRecalculado = createHash("sha256")
    .update(contrato.textoContrato, "utf8")
    .digest("hex");

  return {
    encontrado: true,
    integro: hashRecalculado === hash,
    tituloContrato: contrato.titulo,
    assinadoPor: contrato.assinatura.nomeDeclarado,
    documentoAssinante: contrato.assinatura.documentoDeclarado,
    dataHoraISO: contrato.assinatura.dataHoraISO,
  };
}

/**
 * Conclui um contrato assinado e gera a fatura correspondente. Ver
 * comentário original sobre os dois caminhos (Pix via Asaas x "já
 * recebi por fora") — comportamento idêntico ao de antes, só que agora a
 * escrita passa pela Persistencia do backend certo.
 */
export async function concluirContrato(
  id: string,
  opcoes: { formaRecebimento: "pix_asaas" | "outro"; notaFiscalSolicitada: boolean }
): Promise<void> {
  const p = await persistencia();
  const [prestador, contrato] = await Promise.all([
    p.getPrestador(),
    p.getContrato(id),
  ]);
  if (!contrato) throw new Error("Contrato não encontrado");
  if (contrato.status !== "assinado") {
    throw new Error("Só é possível concluir um contrato assinado.");
  }

  // Idempotência: um duplo clique (ou duas abas) não pode gerar duas
  // faturas do valor cheio para o mesmo contrato.
  const faturasExistentes = await p.listFaturas();
  if (faturasExistentes.some((f) => f.contratoId === contrato.id)) {
    throw new Error("Este contrato já tem uma fatura gerada.");
  }

  await p.salvarContrato({
    ...contrato,
    status: "concluido",
    atualizadoEm: new Date().toISOString(),
  });

  const agora = new Date().toISOString();
  // IMPORTANTE: nenhum número de NFS-e é gerado aqui. O número só passa a
  // existir quando a emissão real acontecer via lib/asaas.ts
  // (emitirNotaFiscal) — inventar um número aleatório fazia o recibo e a
  // tela de faturas exibirem uma nota fiscal que não existe.

  if (opcoes.formaRecebimento === "outro") {
    await p.salvarFatura({
      id: gerarId("fat"),
      prestadorId: prestador.id,
      contratoId: contrato.id,
      clienteNome: contrato.clienteNome,
      valor: contrato.valor,
      status: "paga",
      formaRecebimento: "outro",
      notaFiscalSolicitada: opcoes.notaFiscalSolicitada,
      vencimento: agora,
      emitidaEm: agora,
      pagaEm: agora,
    });
  } else {
    await p.salvarFatura({
      id: gerarId("fat"),
      prestadorId: prestador.id,
      contratoId: contrato.id,
      clienteNome: contrato.clienteNome,
      valor: contrato.valor,
      status: "pendente",
      formaRecebimento: "pix_asaas",
      notaFiscalSolicitada: opcoes.notaFiscalSolicitada,
      vencimento: new Date(Date.now() + 7 * 86400000).toISOString(),
      emitidaEm: agora,
    });
  }
}

/**
 * Cancela um contrato que ainda não foi assinado (rascunho ou aguardando
 * assinatura). Depois de assinado, cancelar deixaria o registro jurídico
 * num estado contraditório — o caminho é concluir (ou tratar o distrato
 * fora do app, por enquanto). O link público de assinatura de um contrato
 * cancelado deixa de aceitar assinatura (ver assinarContrato).
 */
export async function cancelarContrato(id: string): Promise<void> {
  const p = await persistencia();
  const contrato = await p.getContrato(id);
  if (!contrato) throw new Error("Contrato não encontrado");
  if (!["rascunho", "aguardando_assinatura"].includes(contrato.status)) {
    throw new Error(
      "Só é possível cancelar um contrato que ainda não foi assinado."
    );
  }
  await p.salvarContrato({
    ...contrato,
    status: "cancelado",
    atualizadoEm: new Date().toISOString(),
  });
}

export async function marcarFaturaComoPaga(id: string): Promise<void> {
  const p = await persistencia();
  const fatura = await p.getFatura(id);
  if (!fatura) throw new Error("Fatura não encontrada");
  if (fatura.status === "paga") return;
  await p.salvarFatura({
    ...fatura,
    status: "paga",
    pagaEm: new Date().toISOString(),
  });
}

export async function criarProposta(dados: {
  clienteNome: string;
  clienteEmail?: string;
  templateId: string;
  titulo: string;
  escopo: string;
  valor: number;
  prazoDias: number;
  formaPagamento: string;
  dataAgendada?: string;
  horaAgendada?: string;
  respostasQuestionario?: Record<string, string>;
}): Promise<Proposta> {
  const p = await persistencia();
  const prestador = await p.getPrestador();
  const agora = new Date().toISOString();
  const nova: Proposta = {
    id: gerarId("prop"),
    prestadorId: prestador.id,
    clienteNome: dados.clienteNome,
    clienteEmail: dados.clienteEmail,
    categoria: getTemplateById(dados.templateId)?.categoria ?? "outro",
    templateId: dados.templateId,
    titulo: exigirTexto(dados.titulo, "título"),
    escopo: exigirTexto(dados.escopo, "escopo"),
    valor: validarValor(dados.valor),
    prazoDias: validarPrazo(dados.prazoDias),
    formaPagamento: dados.formaPagamento,
    status: "enviada",
    respostasQuestionario: dados.respostasQuestionario,
    linkPropostaToken: gerarToken(),
    dataAgendada: dados.dataAgendada,
    horaAgendada: dados.horaAgendada,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  await p.salvarProposta(nova);
  return nova;
}

/**
 * Edita os dados de uma proposta ENQUANTO ela ainda está "enviada".
 */
export async function atualizarProposta(
  id: string,
  dados: {
    clienteNome: string;
    clienteEmail?: string;
    titulo: string;
    escopo: string;
    valor: number;
    prazoDias: number;
    formaPagamento: string;
    dataAgendada?: string;
    horaAgendada?: string;
    respostasQuestionario?: Record<string, string>;
  }
): Promise<Proposta> {
  const p = await persistencia();
  const proposta = await p.getProposta(id);
  if (!proposta) throw new Error("Proposta não encontrada");
  if (proposta.status !== "enviada") {
    throw new Error(
      "Só é possível editar uma proposta que ainda não foi respondida."
    );
  }

  const atualizada: Proposta = {
    ...proposta,
    clienteNome: exigirTexto(dados.clienteNome, "nome do cliente"),
    clienteEmail: dados.clienteEmail,
    titulo: exigirTexto(dados.titulo, "título"),
    escopo: exigirTexto(dados.escopo, "escopo"),
    valor: validarValor(dados.valor),
    prazoDias: validarPrazo(dados.prazoDias),
    formaPagamento: dados.formaPagamento,
    respostasQuestionario:
      dados.respostasQuestionario ?? proposta.respostasQuestionario,
    dataAgendada: dados.dataAgendada,
    horaAgendada: dados.dataAgendada ? dados.horaAgendada : undefined,
    atualizadoEm: new Date().toISOString(),
  };
  await p.salvarProposta(atualizada);
  return atualizada;
}

/**
 * Aplica um novo status a uma proposta cuidando dos efeitos colaterais:
 * ao virar "aceita", garante que existe um Cliente cadastrado e cria o
 * compromisso avulso na Agenda (se havia data combinada); ao SAIR de
 * "aceita", remove esse mesmo compromisso avulso. Escrita uma única vez,
 * contra a interface Persistencia — funciona igual nos dois backends.
 * Recebe a Persistencia já resolvida (o chamador decide se veio do
 * cookie do workspace atual ou de uma busca por token entre workspaces).
 */
async function aplicarStatusProposta(
  p: Persistencia,
  proposta: Proposta,
  novoStatus: StatusProposta
): Promise<Proposta> {
  if (novoStatus === "aceita") {
    let cliente = proposta.clienteId
      ? await p.getCliente(proposta.clienteId)
      : undefined;

    if (!cliente) {
      const todos = await p.listClientes();
      cliente = todos.find(
        (c) => c.nome.toLowerCase() === proposta.clienteNome.toLowerCase()
      );
    }

    if (!cliente) {
      const prestador = await p.getPrestador();
      cliente = {
        id: gerarId("cli"),
        prestadorId: prestador.id,
        nome: proposta.clienteNome,
        documento: "—",
        email: proposta.clienteEmail ?? "—",
        criadoEm: new Date().toISOString(),
      };
      await p.salvarCliente(cliente);
    }

    const compromissosAtuais = await p.listCompromissos();
    const jaTemCompromisso = compromissosAtuais.some(
      (c) => c.propostaId === proposta.id
    );
    if (proposta.dataAgendada && !jaTemCompromisso) {
      const prestador = await p.getPrestador();
      const agora = new Date().toISOString();
      await p.salvarCompromisso({
        id: gerarId("comp"),
        prestadorId: prestador.id,
        titulo: proposta.titulo,
        data: proposta.dataAgendada,
        hora: proposta.horaAgendada,
        clienteId: cliente.id,
        clienteNome: cliente.nome,
        clienteTelefone: cliente.telefone,
        observacoes: "Combinado a partir de um orçamento aceito.",
        propostaId: proposta.id,
        criadoEm: agora,
        atualizadoEm: agora,
      });
    }

    const atualizada: Proposta = {
      ...proposta,
      clienteId: cliente.id,
      status: novoStatus,
      atualizadoEm: new Date().toISOString(),
    };
    await p.salvarProposta(atualizada);
    return atualizada;
  }

  const compromissosAtuais = await p.listCompromissos();
  const existente = compromissosAtuais.find((c) => c.propostaId === proposta.id);
  if (existente) await p.excluirCompromisso(existente.id);

  const atualizada: Proposta = {
    ...proposta,
    status: novoStatus,
    atualizadoEm: new Date().toISOString(),
  };
  await p.salvarProposta(atualizada);
  return atualizada;
}

// Cliente aceita a proposta pelo link público — busca entre TODOS os
// workspaces (ver localizarPropostaPorTokenGlobal), já que quem abre o
// link não tem cookie de workspace nenhum.
export async function aceitarProposta(token: string): Promise<Proposta> {
  const achado = await localizarPropostaPorTokenGlobal(token);
  if (!achado) throw new Error("Link de proposta inválido");
  if (achado.proposta.status !== "enviada") {
    throw new Error("Esta proposta já foi respondida.");
  }
  return aplicarStatusProposta(achado.p, achado.proposta, "aceita");
}

export async function recusarProposta(token: string): Promise<Proposta> {
  const achado = await localizarPropostaPorTokenGlobal(token);
  if (!achado) throw new Error("Link de proposta inválido");
  if (achado.proposta.status !== "enviada") {
    throw new Error("Esta proposta já foi respondida.");
  }
  return aplicarStatusProposta(achado.p, achado.proposta, "recusada");
}

/**
 * Gera o contrato a partir de uma proposta já aceita, usando os MESMOS
 * dados da proposta. Disparada manualmente pelo prestador — dentro do
 * app, com cookie de workspace (ou modo memória).
 */
export async function gerarContratoDaProposta(
  propostaId: string
): Promise<Contrato> {
  const p = await persistencia();
  const [prestador, proposta] = await Promise.all([
    p.getPrestador(),
    p.getProposta(propostaId),
  ]);
  if (!proposta) throw new Error("Proposta não encontrada");
  if (proposta.status !== "aceita") {
    throw new Error("Só é possível gerar contrato de uma proposta aceita.");
  }

  if (proposta.contratoGeradoId) {
    const existente = await p.getContrato(proposta.contratoGeradoId);
    if (existente) return existente;
  }

  const cliente = proposta.clienteId
    ? await p.getCliente(proposta.clienteId)
    : undefined;
  if (!cliente) throw new Error("Cliente da proposta não encontrado");

  const contrato = montarContrato({
    id: gerarId("ctr"),
    prestadorId: prestador.id,
    prestadorNome: prestador.nome,
    prestadorDoc: prestador.cnpjMei ?? prestador.cpf,
    clienteId: cliente.id,
    clienteNome: cliente.nome,
    clienteDoc: cliente.documento,
    templateId: proposta.templateId,
    titulo: proposta.titulo,
    escopo: proposta.escopo,
    valor: proposta.valor,
    prazoDias: proposta.prazoDias,
    formaPagamento: proposta.formaPagamento,
    status: "rascunho",
    dataAgendada: proposta.dataAgendada,
    horaAgendada: proposta.horaAgendada,
    // Propaga o detalhamento respondido no orçamento — antes ele se
    // perdia aqui, e quem seguia o caminho recomendado (orçamento ->
    // contrato) acabava com um contrato mais pobre do que quem criava o
    // contrato direto, sem nunca saber que faltou algo.
    respostasQuestionario: proposta.respostasQuestionario,
  });
  await p.salvarContrato(contrato);

  await p.salvarProposta({
    ...proposta,
    contratoGeradoId: contrato.id,
    atualizadoEm: new Date().toISOString(),
  });

  // Remove o compromisso avulso criado na hora da aceitação (se existia)
  // — a data agora mora no contrato, que já aparece na Agenda sozinho.
  const compromissosAtuais = await p.listCompromissos();
  const existenteCompromisso = compromissosAtuais.find(
    (c) => c.propostaId === proposta.id
  );
  if (existenteCompromisso) await p.excluirCompromisso(existenteCompromisso.id);

  return contrato;
}

/**
 * Altera manualmente o status de uma proposta — a única trava é não
 * permitir mexer depois que já existe um contrato gerado a partir dela.
 */
export async function definirStatusManualProposta(
  id: string,
  novoStatus: "aceita" | "recusada"
): Promise<Proposta> {
  const p = await persistencia();
  const proposta = await p.getProposta(id);
  if (!proposta) throw new Error("Proposta não encontrada");
  if (proposta.contratoGeradoId) {
    throw new Error(
      "Não é possível alterar: já existe um contrato gerado a partir desta proposta."
    );
  }
  if (proposta.status === novoStatus) return proposta;
  return aplicarStatusProposta(p, proposta, novoStatus);
}
