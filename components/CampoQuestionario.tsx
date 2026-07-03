"use client";

import { useReconhecimentoVoz } from "@/lib/useReconhecimentoVoz";

/**
 * Um "campo de questionário": pergunta numerada + botão GRANDE de falar
 * como ação principal (como o áudio do WhatsApp, que esse público já sabe
 * usar) + campo de texto como alternativa, para quem preferir digitar ou
 * corrigir o que foi reconhecido. Usado em
 * app/(app)/propostas/novo/QuestionarioForm.tsx.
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
  const { suportado, ouvindo, ouvir } = useReconhecimentoVoz();

  function ditar() {
    ouvir((texto) => {
      onChange(valor ? `${valor} ${texto}` : texto);
    });
  }

  const inputClasses =
    "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600";

  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700">
        {numero}. {pergunta}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {ajuda && <p className="mt-0.5 text-xs text-neutral-400">{ajuda}</p>}

      {comVoz && suportado && (
        <button
          type="button"
          onClick={ditar}
          className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
            ouvindo
              ? "border-red-400 bg-red-50 text-red-700"
              : "border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          <span className="text-lg" aria-hidden>
            {ouvindo ? "🎙️" : "🎤"}
          </span>
          {ouvindo ? "Ouvindo… fale agora" : "Toque para responder por voz"}
        </button>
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
