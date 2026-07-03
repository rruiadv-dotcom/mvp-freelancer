import { ItemAgenda } from "@/lib/types";

/**
 * Mostra, dentro do próprio formulário de orçamento (novo ou em edição),
 * o que já está marcado na Agenda no dia escolhido — para o prestador não
 * correr o risco de combinar dois serviços no mesmo horário sem perceber.
 *
 * Não bloqueia o envio do orçamento em nenhuma hipótese: é só um aviso.
 * Às vezes faz sentido mesmo ter dois compromissos perto um do outro (um
 * serviço rápido antes de outro, por exemplo), então quem decide continua
 * sendo o prestador — o app só evita que ele esqueça o que já tinha
 * marcado.
 *
 * `itens` já deve vir filtrado para o dia escolhido (ver uso em
 * QuestionarioForm.tsx e EditarProposta.tsx) e ordenado por horário.
 */
export function AvisoConflitoAgenda({
  itens,
  horaEscolhida,
}: {
  itens: ItemAgenda[];
  horaEscolhida?: string;
}) {
  if (itens.length === 0) return null;

  const conflito = horaEscolhida
    ? itens.find((it) => it.hora === horaEscolhida)
    : undefined;

  return (
    <div
      className={`mt-2 rounded-lg border p-3 ${
        conflito
          ? "border-red-300 bg-red-50"
          : "border-amber-300 bg-amber-50"
      }`}
    >
      <p
        className={`text-xs font-semibold ${
          conflito ? "text-red-800" : "text-amber-800"
        }`}
      >
        {conflito
          ? "⚠️ Você já tem algo marcado bem nesse horário"
          : `Já tem ${itens.length === 1 ? "1 compromisso" : `${itens.length} compromissos`} marcado${
              itens.length === 1 ? "" : "s"
            } nesse dia`}
      </p>
      <ul className="mt-1.5 space-y-1">
        {itens.map((it) => {
          const ehConflito = horaEscolhida && it.hora === horaEscolhida;
          return (
            <li
              key={it.chave}
              className={`text-xs ${
                ehConflito ? "font-semibold text-red-800" : "text-neutral-700"
              }`}
            >
              {it.hora ? `${it.hora} — ` : "Sem horário definido — "}
              {it.titulo}
              {it.clienteNome ? ` (${it.clienteNome})` : ""}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
