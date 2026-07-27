"use client";

import { useEffect, useRef } from "react";
import { registrarAberturaAction } from "./actions";

/**
 * Registra na trilha de auditoria que este link foi aberto — data, hora,
 * IP e navegador de quem abriu. Não desenha nada na tela.
 *
 * É um componente de cliente (e não um registro feito na renderização da
 * página) por dois motivos: a renderização do servidor pode ser
 * reaproveitada de cache, o que perderia visitas; e escrever no banco
 * durante o render de uma página é efeito colateral em lugar errado.
 */
export function RegistrarAbertura({ token }: { token: string }) {
  const jaRegistrou = useRef(false);

  useEffect(() => {
    if (jaRegistrou.current) return;
    jaRegistrou.current = true;
    void registrarAberturaAction(token);
  }, [token]);

  return null;
}
