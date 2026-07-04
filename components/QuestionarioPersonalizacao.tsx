"use client";

import { PERGUNTAS_POR_CATEGORIA } from "@/lib/questionarioContrato";
import { CategoriaServico } from "@/lib/types";

// Perguntas extras específicas da categoria do serviço escolhida — as
// respostas viram um bloco de "detalhamento adicional" no contrato (ver
// lib/questionarioContrato.ts), deixando o texto mais específico do que
// só o campo livre de escopo. Nada aqui é obrigatório: o que ficar em
// branco simplesmente não aparece no documento final.
export function QuestionarioPersonalizacao({
  categoria,
  respostas,
  onChange,
}: {
  categoria: CategoriaServico;
  respostas: Record<string, string>;
  onChange: (chave: string, valor: string) => void;
}) {
  const perguntas = PERGUNTAS_POR_CATEGORIA[categoria] ?? [];
  if (perguntas.length === 0) return null;

  return (
    <fieldset className="rounded-lg border border-dashed border-neutral-300 p-3">
      <legend className="px-1 text-xs font-medium text-neutral-600">
        Detalhes específicos deste serviço (opcional — deixa o contrato menos genérico)
      </legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {perguntas.map((p) => (
          <label key={p.chave} className="block">
            <span className="mb-1 block text-xs text-neutral-600">{p.pergunta}</span>
            <input
              type="text"
              value={respostas[p.chave] ?? ""}
              onChange={(e) => onChange(p.chave, e.target.value)}
              placeholder={p.placeholder}
              className="w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
