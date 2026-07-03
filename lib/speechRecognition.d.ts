// Tipos mínimos para a Web Speech API (reconhecimento de voz do navegador).
// O TypeScript/lib.dom não inclui esses tipos por padrão, e não há um
// pacote @types oficial amplamente adotado — por isso declaramos aqui só
// o necessário para o botão de "responder por voz" do questionário
// (ver components/CampoQuestionario.tsx). Suportado nativamente no Chrome
// e no Edge; em navegadores sem suporte, o botão de voz simplesmente não
// aparece (ver useReconhecimentoVoz.ts).

export {};

declare global {
  interface SpeechRecognitionResult {
    readonly length: number;
    [index: number]: { transcript: string };
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    start(): void;
    stop(): void;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onend: (() => void) | null;
    onerror: ((event: Event) => void) | null;
  }

  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}
