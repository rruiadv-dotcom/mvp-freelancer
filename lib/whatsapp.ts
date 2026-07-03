/**
 * Gera um link "wa.me" que abre o WhatsApp (no celular ou no WhatsApp Web)
 * já com uma mensagem pronta. Não depende de nenhuma API paga nem de
 * backend — é só um link, funciona hoje mesmo. É o caminho mais simples
 * para o prestador falar com o cliente sem precisar aprender uma
 * ferramenta nova: ele já sabe usar WhatsApp.
 *
 * Se o telefone do cliente não estiver cadastrado, o link abre o WhatsApp
 * sem destinatário (o prestador escolhe a conversa manualmente) — melhor
 * do que não oferecer o atalho.
 */
export function linkWhatsApp(mensagem: string, telefone?: string): string {
  const numero = telefone ? normalizarTelefoneBR(telefone) : undefined;
  const base = numero ? `https://wa.me/${numero}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(mensagem)}`;
}

function normalizarTelefoneBR(telefone: string): string {
  const digitos = telefone.replace(/\D/g, "");
  if (!digitos) return "";
  // Já vem com código do país (ex.: 5511999998888)
  if (digitos.startsWith("55") && digitos.length >= 12) return digitos;
  return `55${digitos}`;
}
