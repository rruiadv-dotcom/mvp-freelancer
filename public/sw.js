// Service worker mínimo — existe só para o app satisfazer o critério de
// "instalável" em mais navegadores (alguns exigem um service worker
// registrado, mesmo sem cache offline nenhum). De propósito, este arquivo
// NÃO guarda nada em cache: um MVP em desenvolvimento ativo muda de versão
// com frequência, e um service worker que faz cache agressivo é a causa
// clássica de usuário ficar preso numa versão antiga do app depois de um
// deploy novo. Se um dia quisermos suporte offline de verdade, é aqui que
// entra uma estratégia de cache (com invalidação por versão).
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Sem "fetch" handler de cache — deixa tudo passar direto pra rede, como
// se o service worker não existisse pra fins de conteúdo.
