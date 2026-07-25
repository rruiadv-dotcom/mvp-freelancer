"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hook para ditar texto por voz usando a Web Speech API do navegador
 * (SpeechRecognition). Não depende de nenhuma API paga nem de backend —
 * roda inteiramente no navegador do usuário. Suportado no Chrome e no
 * Edge; em navegadores sem suporte (ex.: Firefox), `suportado` vem
 * `false` e o componente que usa o hook deve simplesmente esconder o
 * botão de microfone.
 *
 * Erros são DEVOLVIDOS em português, não engolidos: antes, negar o
 * microfone (ou estar sem internet) apenas desligava o estado "ouvindo",
 * então a pessoa tocava no botão, nada acontecia e não havia nenhuma
 * explicação na tela — para um público que depende da voz, isso derrubava
 * a funcionalidade principal do app sem deixar pista do motivo.
 */

const MENSAGEM_ERRO: Record<string, string> = {
  "not-allowed":
    "O microfone está bloqueado para este site. Toque no cadeado ao lado do endereço e permita o microfone.",
  "service-not-allowed":
    "O microfone está bloqueado para este site. Toque no cadeado ao lado do endereço e permita o microfone.",
  "audio-capture":
    "Não encontrei um microfone neste aparelho. Confira se ele está conectado e liberado.",
  network:
    "O reconhecimento de voz precisa de internet e a conexão falhou. Você pode digitar normalmente.",
  "no-speech": "Não consegui ouvir nada. Toque de novo e fale mais perto do aparelho.",
  aborted: "A gravação foi interrompida. Toque para tentar de novo.",
};

export function useReconhecimentoVoz() {
  // Calculado uma vez, na primeira renderização no cliente (o initializer
  // do useState não roda no servidor). Evita ter que chamar setState de
  // dentro de um useEffect só para "descobrir" o suporte do navegador.
  const [suportado] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.SpeechRecognition ?? window.webkitSpeechRecognition);
  });
  const [ouvindo, setOuvindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  // Marca se a fala chegou a ser reconhecida nesta gravação — serve para
  // avisar "não ouvi nada" quando a gravação termina sem resultado.
  const capturouRef = useRef(false);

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

    setErro(null);
    capturouRef.current = false;

    recognition.onresult = (event) => {
      const ultimo = event.results[event.results.length - 1];
      const texto = ultimo?.[0]?.transcript ?? "";
      if (texto) {
        capturouRef.current = true;
        aoReconhecer(texto);
      }
    };
    recognition.onend = () => {
      setOuvindo(false);
      if (!capturouRef.current) {
        setErro((atual) => atual ?? MENSAGEM_ERRO["no-speech"]);
      }
    };
    recognition.onerror = (event) => {
      setOuvindo(false);
      const codigo = (event as unknown as { error?: string })?.error ?? "";
      setErro(
        MENSAGEM_ERRO[codigo] ??
          "Não consegui usar o microfone agora. Você pode digitar normalmente."
      );
    };

    try {
      setOuvindo(true);
      recognition.start();
    } catch {
      // start() lança se já houver uma gravação em andamento.
      setOuvindo(false);
      setErro("Já existe uma gravação em andamento. Espere um instante e tente de novo.");
    }
  }

  function parar() {
    recognitionRef.current?.stop();
  }

  function limparErro() {
    setErro(null);
  }

  return { suportado, ouvindo, erro, ouvir, parar, limparErro };
}
