import { redirect } from "next/navigation";

// Não existe login com e-mail/senha ainda — o acesso real é por código de
// convite em /entrar (ver lib/tenant.ts). A antiga tela de demonstração
// aceitava qualquer coisa e redirecionava pro painel, o que confundia (e
// no modo Firestore criava um vai-e-volta painel -> /entrar). Quando o
// Firebase Authentication for conectado (ver lib/firebase.ts), esta rota
// volta a existir como tela de verdade.
export default function LoginPage() {
  redirect("/entrar");
}
