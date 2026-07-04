"use client";

import { useEffect } from "react";

// Registra o service worker mínimo (ver public/sw.js) assim que o app
// carrega, em qualquer página — inclusive as públicas (/entrar,
// /proposta/[token], /assinar/[token]). Não renderiza nada; é só o
// "ligar" do PWA. O botão visível de instalar fica em
// components/InstallAppButton.tsx, dentro do Shell (só pro app logado).
export function PWARegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Falha em registrar não deve quebrar o app — só significa que o
        // navegador não vai oferecer instalação nesta sessão.
      });
    }
  }, []);

  return null;
}
