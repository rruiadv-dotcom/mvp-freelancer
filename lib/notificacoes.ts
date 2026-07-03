/**
 * STUB — lembretes automáticos (notificação + WhatsApp) ainda não estão
 * implementados nesta versão mock. A Agenda (app/(app)/agenda) já mostra
 * "hoje / amanhã / essa semana" dentro do app; o que falta é AVISAR o
 * prestador sem ele precisar abrir o app.
 *
 * Dois caminhos possíveis para a versão conectada, que podem conviver:
 *
 * 1) Notificação push (web push / Firebase Cloud Messaging)
 *    - Funciona com o app instalado como PWA.
 *    - Grátis, mas depende do usuário ter aceitado notificações e do
 *      navegador/celular manter o PWA "vivo" em segundo plano — nem
 *      sempre confiável no Android, e mais limitado ainda no iOS.
 *
 * 2) Mensagem de lembrete por WhatsApp (WhatsApp Business API, via
 *    provedor como Twilio, Zenvia, ou diretamente pela Meta)
 *    - Mais cara (custo por mensagem) e exige aprovação de conta comercial
 *      e de "templates" de mensagem.
 *    - Mas é o canal que esse público realmente vê — muito mais confiável
 *      que notificação de um app de gestão pouco usado no dia a dia.
 *
 * Para o público-alvo (prestadores informais, pouca familiaridade com
 * apps), a opção 2 tende a ter taxa de abertura muito maior — vale
 * priorizar quando for viabilizar o custo. Ver plano de negócio para
 * comparação de custo por prestador/mês.
 */

export async function agendarLembrete(_dados: {
  contratoId: string;
  dataAgendada: string;
  canal: "push" | "whatsapp";
}): Promise<void> {
  throw new Error(
    "TODO: lib/notificacoes.ts — implementar push (FCM) e/ou WhatsApp Business API antes de usar em produção."
  );
}
