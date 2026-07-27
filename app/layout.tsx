import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PWARegister } from "@/components/PWARegister";

// Observação: usamos a stack de fontes do sistema (ver globals.css) em vez
// de next/font/google. Isso evita depender de acesso à rede do Google
// Fonts no momento do build/dev — importante para builds offline ou em
// ambientes com rede restrita — sem perda perceptível de qualidade visual.

export const metadata: Metadata = {
  title: "Freela Contratos — MVP",
  description:
    "Contratos, assinatura eletrônica, nota fiscal e cobrança Pix para freelancers e MEIs.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
  // Ocupa a tela inteira em aparelhos com entalhe/barra de gestos; as
  // áreas seguras são respeitadas via env(safe-area-inset-*) onde importa
  // (ver a barra fixa em components/Shell.tsx).
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-neutral-900">
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
