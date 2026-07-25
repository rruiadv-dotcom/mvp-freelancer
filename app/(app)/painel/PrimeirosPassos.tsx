import Link from "next/link";

/**
 * O que o painel mostra num workspace recém-criado. Antes, quem entrava
 * com um convite caía numa tela de zeros com mensagens passivas
 * ("Nenhum contrato ainda."), sem nenhuma indicação de por onde começar —
 * justamente para o perfil de usuário que menos descobre sozinho.
 */
export function PrimeirosPassos({ cadastroCompleto }: { cadastroCompleto: boolean }) {
  const passos = [
    {
      titulo: "Complete seus dados",
      descricao:
        "Nome, CPF ou CNPJ e cidade entram no texto dos contratos e recibos que você emitir.",
      href: "/configuracoes",
      acao: "Preencher agora",
      feito: cadastroCompleto,
    },
    {
      titulo: "Faça seu primeiro orçamento",
      descricao:
        "Responda umas poucas perguntas — falando ou digitando — e o app monta o orçamento.",
      href: "/propostas/novo",
      acao: "Criar orçamento",
      feito: false,
    },
    {
      titulo: "Mande no WhatsApp do cliente",
      descricao:
        "Ele abre o link, aceita, e o contrato pode ser gerado com os mesmos dados.",
      href: "/propostas",
      acao: "Ver orçamentos",
      feito: false,
    },
  ];

  return (
    <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <h2 className="text-base font-semibold text-emerald-900">
        Bem-vindo! Vamos começar em 3 passos
      </h2>
      <p className="mt-1 text-sm text-emerald-800">
        Leva uns cinco minutos até você ter o primeiro orçamento na mão do
        cliente.
      </p>

      <ol className="mt-4 space-y-3">
        {passos.map((passo, i) => (
          <li
            key={passo.titulo}
            className="flex flex-col gap-2 rounded-xl bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  passo.feito
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {passo.feito ? "✓" : i + 1}
              </span>
              <div>
                <p className="text-sm font-medium text-neutral-900">{passo.titulo}</p>
                <p className="mt-0.5 text-xs text-neutral-500">{passo.descricao}</p>
              </div>
            </div>
            <Link
              href={passo.href}
              className={`shrink-0 rounded-md px-3 py-2 text-center text-sm font-medium ${
                passo.feito
                  ? "border border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                  : "bg-emerald-700 text-white hover:bg-emerald-800"
              }`}
            >
              {passo.feito ? "Revisar" : passo.acao}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
