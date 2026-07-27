"use client";

/**
 * Campo de valor em reais pensado para o celular.
 *
 * O `type="number"` que havia antes abre teclados diferentes em cada
 * aparelho e trata a vírgula de forma imprevisível no padrão brasileiro —
 * num app cujo dado mais crítico é quanto se vai cobrar, isso vira erro de
 * digitação. Aqui o campo é texto com `inputMode="decimal"` (teclado
 * numérico em todo aparelho), aceita vírgula ou ponto, e mostra o "R$"
 * fixo à esquerda para não restar dúvida sobre a unidade.
 */
export function CampoDinheiro({
  valor,
  onChange,
  id,
  name,
  placeholder = "0,00",
  className = "",
}: {
  valor: string;
  onChange: (valor: string) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  className?: string;
}) {
  function aoDigitar(texto: string) {
    // Mantém só dígitos, vírgula e ponto; normaliza para uma vírgula.
    const limpo = texto.replace(/[^\d.,]/g, "").replace(/\.(?=.*[.,])/g, "");
    onChange(limpo);
  }

  return (
    <div className={`relative ${className}`}>
      <span
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-neutral-500"
        aria-hidden
      >
        R$
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={valor}
        onChange={(e) => aoDigitar(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-neutral-300 py-3 pl-10 pr-3 text-base focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:py-2 sm:text-sm"
      />
      {/* Valor normalizado (ponto decimal) para o envio do formulário. */}
      {name && <input type="hidden" name={name} value={paraNumero(valor)} />}
    </div>
  );
}

// "1.500,50" ou "1500,50" -> "1500.50" (formato que o servidor espera)
export function paraNumero(valor: string): string {
  if (!valor) return "";
  return valor.replace(/\./g, "").replace(",", ".");
}
