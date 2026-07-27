"use client";

import { useEffect, useState } from "react";
import { InstallAppButton } from "./InstallAppButton";

/**
 * Faixa dispensável convidando a instalar o app na tela inicial. O botão
 * de instalar existia só dentro da barra lateral — que no celular nem
 * aparece —, então na prática ninguém instalava. Instalar é o que faz o
 * produto virar um ícone na tela do telefone em vez de um endereço que a
 * pessoa precisa lembrar de digitar.
 *
 * Uma vez dispensada, não volta nesta sessão. (Guardar a escolha entre
 * sessões exigiria armazenamento local, que este projeto evita por ora.)
 */
export function ConviteInstalacao() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    // Só faz sentido em tela de celular e fora do modo já instalado.
    const ehCelular = window.matchMedia("(max-width: 767px)").matches;
    const jaInstalado =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone;
    setVisivel(ehCelular && !jaInstalado);
  }, []);

  if (!visivel) return null;

  return (
    <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 md:hidden">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-emerald-900">
            Deixe o app na tela do celular
          </p>
          <p className="mt-0.5 text-xs text-emerald-800">
            Fica com ícone próprio e abre direto, sem digitar endereço.
          </p>
        </div>
        <button
          onClick={() => setVisivel(false)}
          aria-label="Dispensar"
          className="shrink-0 rounded-md px-2 text-lg leading-none text-emerald-700"
        >
          ×
        </button>
      </div>
      <div className="mt-2">
        <InstallAppButton />
      </div>
    </div>
  );
}
