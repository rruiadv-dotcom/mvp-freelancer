import { redirect } from "next/navigation";

// Ver comentário em ../login/page.tsx — cadastro real ainda não existe;
// o caminho de entrada é o código de convite em /entrar.
export default function CadastroPage() {
  redirect("/entrar");
}
