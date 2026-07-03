"use server";

import { revalidatePath } from "next/cache";
import { marcarFaturaComoPaga } from "@/lib/mockStore";

export async function marcarFaturaComoPagaAction(id: string) {
  await marcarFaturaComoPaga(id);
  revalidatePath("/faturas");
  revalidatePath("/painel");
}
