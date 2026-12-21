import { ArrowDown, ArrowUp } from "pixelarticons/react";
import { formatarBRL } from "@/lib/dinheiro";
import type { ResumoMes } from "@/lib/calculos";

interface CardSaldoProps {
  resumo: ResumoMes;
  /** Saldo do mês anterior, para a seta de tendência (guia 4.2). */
  saldoAnterior?: number;
}

const FOAM = "#E8F5EE";
const MINT = "#6EE7B7";
const CORAL = "#FF8A7A";

/**
 * Card escuro de destaque (guia 4.2): saldo previsto no fim do mês com seta de
 * tendência, selo de resultado e Entradas × Despesas lado a lado.
 *
 * Regras de cor do produto (guia 3.2): entradas em verde, despesas em vermelho
 * — no card escuro usa-se menta e coral fixos, que passam no contraste sobre
 * `pixel-deep`. Com saldo negativo, nenhum tom de celebração (guia 5.2).
 */
export function CardSaldo({ resumo, saldoAnterior }: CardSaldoProps) {
  const positivo = resumo.saldo >= 0;
  const subiu = saldoAnterior !== undefined && resumo.saldo > saldoAnterior;
  const caiu = saldoAnterior !== undefined && resumo.saldo < saldoAnterior;
  const Tendencia = subiu ? ArrowUp : caiu ? ArrowDown : null;

  return (
    <section
      aria-label="Saldo previsto no fim do mês"
      className="pixel-box pixel-box--escura pixel-box--sombra px-4 pt-4 pb-3"
    >
      <p className="font-pixel text-rotulo font-semibold tracking-wide uppercase" style={{ color: `${FOAM}b3` }}>
        Saldo previsto no fim do mês
      </p>
      <p className="flex items-baseline gap-2 pt-1">
        <span className="text-3xl font-bold tabular-nums" style={{ color: FOAM }}>
          {formatarBRL(resumo.saldo)}
        </span>
        {Tendencia && (
          <Tendencia
            aria-label={subiu ? "Melhor que o mês passado" : "Pior que o mês passado"}
            className="h-5 w-5"
            style={{ color: subiu ? MINT : CORAL }}
          />
        )}
      </p>

      {/* Selo + frase de apoio: nunca celebra saldo negativo (guia 5.2). */}
      <p className="flex flex-wrap items-center gap-2 pt-2">
        <span
          className="pixel-box--fina pixel-box--fina-ink font-pixel px-2 py-1 text-xs font-semibold"
          style={
            positivo
              ? { background: MINT, color: "#0F2D26" }
              : { background: "#FDE3E0", color: "#B42318" }
          }
        >
          {positivo ? "Resultado positivo!" : "Atenção"}
        </span>
      </p>
      <p className="pt-1.5 text-sm" style={{ color: `${FOAM}d9` }}>
        {positivo
          ? `Tudo certo por aqui! Seu mês fecha com ${formatarBRL(resumo.saldo)} de sobra.`
          : `O mês fecha ${formatarBRL(Math.abs(resumo.saldo))} abaixo. Veja o que dá para ajustar.`}
      </p>

      {/* Entradas × Despesas lado a lado (guia 4.2). */}
      <div
        className="grid grid-cols-2 gap-2 mt-3 pt-3"
        style={{ borderTop: `2px dashed ${FOAM}26` }}
      >
        <div>
          <p className="font-pixel text-xs font-semibold" style={{ color: MINT }}>
            Entradas
          </p>
          <p className="text-base font-bold tabular-nums" style={{ color: MINT }}>
            {formatarBRL(resumo.entradas)}
          </p>
        </div>
        <div>
          <p className="font-pixel text-xs font-semibold" style={{ color: CORAL }}>
            Despesas
          </p>
          <p className="text-base font-bold tabular-nums" style={{ color: CORAL }}>
            {formatarBRL(resumo.despesas)}
          </p>
        </div>
      </div>

      {/* Acumulado: saldo deste mês + meses anteriores. */}
      <p
        className="flex items-baseline justify-between gap-2 mt-3 pt-2 text-xs"
        style={{ borderTop: `2px dashed ${FOAM}26`, color: `${FOAM}b3` }}
      >
        <span>
          Acumulado até aqui
          <span className="block">Saldo deste mês + meses anteriores</span>
        </span>
        <span
          className="shrink-0 text-sm font-bold tabular-nums"
          style={{ color: resumo.acumulado < 0 ? CORAL : FOAM }}
        >
          {formatarBRL(resumo.acumulado)}
        </span>
      </p>
    </section>
  );
}
