import Link from "next/link";
import { redirect } from "next/navigation";

async function entrar() {
  "use server";
  // MVP: sem autenticação real ainda. Quando o Firebase Authentication
  // for conectado (ver lib/firebase.ts), esta função passa a validar
  // e-mail/senha de verdade antes do redirect.
  redirect("/painel");
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-700 text-sm font-bold text-white">
            FC
          </div>
          <p className="text-sm font-semibold text-neutral-900">Freela Contratos</p>
        </div>
        <h1 className="text-lg font-semibold text-neutral-900">Entrar</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Tela de exemplo — o login ainda não está conectado a uma
          autenticação real.
        </p>
        <form action={entrar} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              E-mail
            </label>
            <input
              type="email"
              defaultValue="rrui.adv@gmail.com"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">
              Senha
            </label>
            <input
              type="password"
              defaultValue="demo"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Entrar
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-neutral-500">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-medium text-emerald-700 hover:underline">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}
