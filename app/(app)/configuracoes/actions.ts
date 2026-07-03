"use server";

import { redirect } from "next/navigation";
import { sairDoWorkspace } from "@/lib/tenant";

export async function sairDoWorkspaceAction() {
  await sairDoWorkspace();
  redirect("/entrar");
}
