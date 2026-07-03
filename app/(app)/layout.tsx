import { redirect } from "next/navigation";
import { Shell } from "@/components/Shell";
import { getPrestadorAtual } from "@/lib/mockStore";
import { firebaseConfigurado } from "@/lib/firebaseAdmin";
import { getTenantId } from "@/lib/tenant";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Só existe workspace para checar quando o Firestore está configurado
  // (ver lib/firebaseAdmin.ts) — no modo memória, sempre existe o único
  // workspace de demonstração, sem precisar de cookie nenhum.
  if (firebaseConfigurado()) {
    const tenantId = await getTenantId();
    if (!tenantId) redirect("/entrar");
  }

  const prestador = await getPrestadorAtual();

  return <Shell prestador={prestador}>{children}</Shell>;
}
