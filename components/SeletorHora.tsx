"use client";

const HORAS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTOS = ["00", "30"];

/**
 * Seletor de horário simplificado: em vez do input nativo type="time"
 * (que deixa escolher qualquer minuto e obriga digitar/rolar dois
 * blocos), aqui só dá pra escolher a hora cheia e o minuto 00 ou 30 —
 * cobre o que quase todo compromisso de prestador de serviço precisa,
 * sem risco de marcar "14:07" sem querer.
 */
export function SeletorHora({
  value,
  onChange,
  className = "",
  name,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  // Opcional: quando informado, sincroniza o valor combinado num input
  // escondido com esse "name" — pra funcionar dentro de um <form
  // action={...}> nativo (FormData), sem precisar de estado controlado
  // no componente pai (ver NovoContratoForm.tsx).
  name?: string;
}) {
  const [horaAtual, minutoAtual] = value ? value.split(":") : ["", ""];

  function mudar(hora: string, minuto: string) {
    if (!hora) {
      onChange("");
      return;
    }
    onChange(`${hora}:${minuto}`);
  }

  return (
    <div className={`flex gap-1.5 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <select
        value={horaAtual}
        onChange={(e) => mudar(e.target.value, minutoAtual || "00")}
        className="flex-1 rounded-md border border-neutral-300 px-2 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      >
        <option value="">Hora</option>
        {HORAS.map((h) => (
          <option key={h} value={h}>
            {h}h
          </option>
        ))}
      </select>
      <select
        value={minutoAtual || "00"}
        onChange={(e) => mudar(horaAtual, e.target.value)}
        disabled={!horaAtual}
        className="w-20 rounded-md border border-neutral-300 px-2 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 disabled:opacity-50"
      >
        {MINUTOS.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
}
