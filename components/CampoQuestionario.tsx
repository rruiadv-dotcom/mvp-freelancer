"use client";

import { useReconhecimentoVoz } from "@/lib/useReconhecimentoVoz";

/**
 * Um "campo de questionário": pergunta numerada + botão GRANDE de falar
 * como ação principal (como o áudio do WhatsApp, que esse público já sabe
 * usar) + campo de texto como alternativa, para quem preferir digitar ou
 * corrigir o que foi reconhecido.
 *
 * Quando o campo já tem texto, aparecem DUAS opções — "Regravar"
 * (substitui) e "Continuar falando" (acrescenta). Antes o botão só
 * acrescentava: quem falava de novo para corrigir terminava com as duas
 * versões grudadas na mesma frase, sem jeito de refazer.
 */
export function CampoQuestionario({
  numero,
  pergunta,
  ajuda,
  valor,
  onChange,
  placeholder,
  multilinha = false,
  comVoz = true,
  required = true,
}: {
  numero: number;
  pergunta: string;
  ajuda?: string;
  valor: string;
  onChange: (valor: string) => void;
  placeholder?: string;
  multilinha?: boolean;
  comVoz?: boolean;
  required?: boolean;
}) {
  const { suportado, ouvindo, erro, ouvir } = useReconhecimentoVoz();

  const temTexto = valor.trim() !== "";

  function regravar() {
    ouvir((texto) => onChange(texto));
  }

  function continuarFalando() {
    ouvir((texto) => onChange(valor ? `${valor} ${texto}` : texto));
  }

  const inputClasses =
    "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600";

  const classeBotaoVoz = ouvindo
    ? "border-red-400 bg-red-50 text-red-700"
    : "border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100";

  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700">
        {numero}. {pergunta}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {ajuda && <p className="mt-0.5 text-xs text-neutral-400">{ajuda}</p>}

      {comVoz && suportado && (
        <div className="mt-2">
          {!temTexto ? (
            <button
              type="button"
              onClick={regravar}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${classeBotaoVoz}`}
            >
              <span className="text-lg" aria-hidden>
                {ouvindo ? "🎙️" : "🎤"}
              </span>
              {ouvindo ? "Ouvindo… fale agora" : "Toque para responder por voz"}
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={regravar}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${classeBotaoVoz}`}
              >
                <span aria-hidden>{ouvindo ? "🎙️" : "🎤"}</span>
                {ouvindo ? "Ouvindo…" : "Regravar"}
              </button>
              <button
                type="button"
                onClick={continuarFalando}
                disabled={ouvindo}
                className="flex-1 rounded-xl border-2 border-neutral-300 px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                Continuar falando
              </button>
            </div>
          )}
          {temTexto && !ouvindo && (
            <p className="mt-1 text-[11px] text-neutral-400">
              &ldquo;Regravar&rdquo; apaga o que está escrito e começa de novo.
            </p>
          )}
        </div>
      )}

      {erro && (
        <p className="mt-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
          {erro}
        </p>
      )}

      <div className="mt-2">
        {comVoz && suportado && (
          <p className="mb-1 text-xs text-neutral-400">ou digite aqui:</p>
        )}
        {multilinha ? (
          <textarea
            required={required}
            rows={3}
            value={valor}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={inputClasses}
          />
        ) : (
          <input
            required={required}
            value={valor}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className={inputClasses}
          />
        )}
      </div>
    </div>
  );
}
