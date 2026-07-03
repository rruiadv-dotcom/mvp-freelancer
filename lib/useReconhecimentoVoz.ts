"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hook para ditar texto por voz usando a Web Speech API do navegador
 * (SpeechRecognition). Não depende de nenhuma API paga nem de backend —
 * roda inteiramente no navegador do usuário. Suportado no Chrome e no
 * Edge; em navegadores sem suporte (ex.: Firefox), `suportado` vem
 * `false` e o componente que usa o hook deve simplesmente esconder o
 * botão de microfone.
 */
export function useReconhecimentoVoz() {
  // Calculado uma vez, na primeira renderização no cliente (o initializer
  // do useState não roda no servidor). Evita ter que chamar setState de
  // dentro de um useEffect só para "descobrir" o suporte do navegador.
  const [suportado] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);
  });
  const [ouvindo, setOuvindo] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!suportado) return;
    const SpeechRecognitionCtor =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [suportado]);

  function ouvir(aoReconhecer: (texto: string) => void) {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    recognition.onresult = (event) => {
      const ultimo = event.results[event.results.length - 1];
      const texto = ultimo?.[0]?.transcript ?? "";
      if (texto) aoReconhecer(texto);
    };
    recognition.onend = () => setOuvindo(false);
    recognition.onerror = () => setOuvindo(false);

    setOuvindo(true);
    recognition.start();
  }

  function parar() {
    recognitionRef.current?.stop();
  }

  return { suportado, ouvindo, ouvir, parar };
}
