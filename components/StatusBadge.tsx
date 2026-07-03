import { StatusContrato, StatusFatura, StatusProposta } from "@/lib/types";

const CONTRATO_LABEL: Record<StatusContrato, string> = {
  rascunho: "Rascunho",
  aguardando_assinatura: "Aguardando assinatura",
  assinado: "Assinado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

const CONTRATO_COR: Record<StatusContrato, string> = {
  rascunho: "bg-neutral-100 text-neutral-700 ring-neutral-300",
  aguardando_assinatura: "bg-amber-50 text-amber-700 ring-amber-300",
  assinado: "bg-blue-50 text-blue-700 ring-blue-300",
  concluido: "bg-emerald-50 text-emerald-700 ring-emerald-300",
  cancelado: "bg-red-50 text-red-700 ring-red-300",
};

const FATURA_LABEL: Record<StatusFatura, string> = {
  pendente: "Pendente",
  paga: "Paga",
  atrasada: "Atrasada",
  cancelada: "Cancelada",
};

const FATURA_COR: Record<StatusFatura, string> = {
  pendente: "bg-amber-50 text-amber-700 ring-amber-300",
  paga: "bg-emerald-50 text-emerald-700 ring-emerald-300",
  atrasada: "bg-red-50 text-red-700 ring-red-300",
  cancelada: "bg-neutral-100 text-neutral-700 ring-neutral-300",
}

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}

export function StatusContratoBadge({ status }: { status: StatusContrato }) {
  return <Badge label={CONTRATO_LABEL[status]} className={CONTRATO_COR[status]} />;
}

export function StatusFaturaBadge({ status }: { status: StatusFatura }) {
  return <Badge label={FATURA_LABEL[status]} className={FATURA_COR[status]} />;
}

const PROPOSTA_LABEL: Record<StatusProposta, string> = {
  enviada: "Enviada",
  aceita: "Aceita",
  recusada: "Recusada",
};

const PROPOSTA_COR: Record<StatusProposta, string> = {
  enviada: "bg-amber-50 text-amber-700 ring-amber-300",
  aceita: "bg-emerald-50 text-emerald-700 ring-emerald-300",
  recusada: "bg-red-50 text-red-700 ring-red-300",
};

export function StatusPropostaBadge({ status }: { status: StatusProposta }) {
  return <Badge label={PROPOSTA_LABEL[status]} className={PROPOSTA_COR[status]} />;
}
