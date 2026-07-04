"use client";

import { useEffect, useState } from "react";

// Evento que o Chrome/Edge/Android disparam quando o site cumpre os
// critérios de instalação (manifest.json + service worker + HTTPS — ver
// public/manifest.json e public/sw.js). Não existe tipo nativo pra ele no
// TypeScript do DOM ainda, então declaramos o mínimo que usamos.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function estaStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const modoStandalone = window.matchMedia?.("(display-mode: standalone)").matches;
  // iOS Safari não tem matchMedia display-mode, mas expõe isso:
  const iosStandalone = (window.navigator as { standalone?: boolean }).standalone;
  return Boolean(modoStandalone || iosStandalone);
}

function ehIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window);
}

// Botão "Instalar app" — some sozinho se o app já estiver instalado, ou
// se o navegador não suportar o prompt nativo. No iOS (que não tem esse
// evento), mostra a instrução manual via Compartilhar, já que é o único
// jeito de instalar por lá.
export function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [instalado, setInstalado] = useState(false);
  const [mostrarInstrucaoIOS, setMostrarInstrucaoIOS] = useState(false);

  useEffect(() => {
    if (estaStandalone()) {
      setInstalado(true);
      return;
    }

    const aoTerPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const aoInstalar = () => {
      setInstalado(true);
      setPromptEvent(null);
    };

    window.addEventListener("beforeinstallprompt", aoTerPrompt);
    window.addEventListener("appinstalled", aoInstalar);

    if (ehIOS()) setMostrarInstrucaoIOS(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", aoTerPrompt);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  if (instalado) return null;

  if (promptEvent) {
    return (
      <button
        type="button"
        onClick={async () => {
          await promptEvent.prompt();
          const escolha = await promptEvent.userChoice;
          if (escolha.outcome === "accepted") setInstalado(true);
          setPromptEvent(null);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
      >
        <span aria-hidden>⬇️</span> Instalar app
      </button>
    );
  }

  if (mostrarInstrucaoIOS) {
    return (
      <p className="rounded-md border border-dashed border-neutral-300 px-3 py-2 text-[11px] leading-snug text-neutral-500">
        Pra instalar no iPhone/iPad: toque em{" "}
        <span aria-hidden>⬆️</span> Compartilhar e depois em &ldquo;Adicionar
        à Tela de Início&rdquo;.
      </p>
    );
  }

  return null;
}
