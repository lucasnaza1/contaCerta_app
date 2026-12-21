"use client";

import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { SquareAlert, WarningDiamond } from "pixelarticons/react";
import { ChipStatus } from "@/components/ChipStatus";
import type { AlertaVencimento, UrgenciaAlerta } from "@/lib/calculos";
import { formatarBRL } from "@/lib/dinheiro";
import { nomeMesCurto } from "@/lib/mes";

interface AlertasVencimentoProps {
  alertas: AlertaVencimento[];
}

const ESTILO_URGENCIA: Record<
  UrgenciaAlerta,
  { rotulo: (dias: number) => string; variante: "vencido" | "atencao" | "pendente" }
> = {
  vencida: { rotulo: () => "Vencido", variante: "vencido" },
  hoje: { rotulo: () => "Vence hoje", variante: "atencao" },
  amanha: { rotulo: () => "Vence amanhã", variante: "pendente" },
  proximos: { rotulo: (dias) => `Em ${dias} dias`, variante: "pendente" },
};

/** Cartão de alertas de vencimento do mês de referência para frente. */
export function AlertasVencimento({ alertas }: AlertasVencimentoProps) {
  const semMovimento = useReducedMotion();
  if (alertas.length === 0) return null;

  const vencidas = alertas.filter((a) => a.dias < 0);
  const temCritico = alertas.some((a) => a.dias <= 1);
  const Icone = vencidas.length > 0 || temCritico ? SquareAlert : WarningDiamond;

  return (
    <section aria-labelledby="titulo-alertas" className="pixel-box p-4">
      <h2
        id="titulo-alertas"
        className={`flex items-center gap-2 pb-2 font-pixel text-[15px] font-bold ${
          vencidas.length > 0 || temCritico ? "text-despesa" : "text-previsao"
        }`}
      >
        <Icone aria-hidden className="h-4 w-4" />
        Vencimentos
      </h2>
      <ul className="flex list-none flex-col gap-2">
        <AnimatePresence initial={false}>
          {alertas.map((a) => {
            const estilo = ESTILO_URGENCIA[a.urgencia];
            return (
              <motion.li
                key={a.data}
                layout={!semMovimento}
                initial={semMovimento ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={semMovimento ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="flex min-w-0 items-start justify-between gap-3 border-b border-dashed border-borda/50 pb-2 last:border-0 last:pb-0"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {formatarBRL(a.total)} · {a.despesas.map((d) => d.descricao).join(", ")}
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-foreground/50">
                    {diaMesPorExtenso(a.data)}
                    <ChipStatus variante={estilo.variante}>
                      {estilo.rotulo(a.dias)}
                    </ChipStatus>
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {a.despesas.length} conta{a.despesas.length > 1 ? "s" : ""}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}

/** "2026-11-05" → "5 de nov." (ano só quando for de outro ano). */
function diaMesPorExtenso(dataISO: string): string {
  const [ano, mes, dia] = dataISO.split("-").map(Number);
  const anoAtual = new Date().getFullYear();
  const nome = nomeMesCurto(`${ano}-${String(mes).padStart(2, "0")}`).toLowerCase();
  return ano !== anoAtual ? `${dia} ${nome} ${ano}` : `${dia} ${nome}`;
}
