"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "pixelarticons/react";
import { Abas } from "@/components/Abas";
import { AlertasVencimento } from "@/components/AlertasVencimento";
import { Cabecalho } from "@/components/Cabecalho";
import { CadastroInicial } from "@/components/CadastroInicial";
import { CardSaldo } from "@/components/CardSaldo";
import { ChecklistMes } from "@/components/ChecklistMes";
import { calcularAlertasVencimento, resumirMes } from "@/lib/calculos";
import { mesAtual, mesValido, nomeMesAno, somarMes } from "@/lib/mes";
import { useDados } from "@/lib/useDados";
import { useUltimoBackup } from "@/lib/useUltimoBackup";

export default function PaginaMes() {
  const { carregando, config, cartoes, despesas, entradas } = useDados();
  const { diasSemBackup } = useUltimoBackup();
  const mesRef = mesAtual();
  // Contas de cartão costumam ser pagas no mês seguinte: abre por padrão nele.
  const mesPadrao = somarMes(mesRef, 1);
  // Abre no mês passado pela URL (ex.: vindo da tela Meses).
  const [mes, setMes] = useState(() => {
    if (typeof window === "undefined") return mesPadrao;
    const m = new URLSearchParams(window.location.search).get("mes");
    return m && mesValido(m) ? m : mesPadrao;
  });

  if (carregando) {
    return (
      <div className="flex flex-1 items-center justify-center" role="status" aria-label="Carregando">
        <p className="animate-pulse text-sm text-foreground/50">Carregando…</p>
      </div>
    );
  }

  if (!config) {
    return (
      <CadastroInicial
        onPronto={() => {
          /* useLiveQuery reage à gravação da config e re-renderiza */
        }}
      />
    );
  }

  const resumo = resumirMes(config, despesas, entradas, mes);
  const resumoAnterior = resumirMes(config, despesas, entradas, somarMes(mes, -1));
  // Alertas: despesas pendentes do mês atual para frente (inclui vencidas).
  const alertas = calcularAlertasVencimento(
    despesas.filter((d) => d.mes >= mesRef),
    cartoes,
    mesRef
  ).slice(0, 5);

  // O mascote do cabeçalho reflete o mês visualizado (guia 5.1):
  const doMes = despesas.filter((d) => d.mes === mes);
  const temEntradasMes = entradas.some((e) => e.mes === mes);
  const vazio = doMes.length === 0 && !temEntradasMes;
  const tudoPago = doMes.length > 0 && doMes.every((d) => d.paga);
  const estadoMascote = vazio ? ("descansando" as const) : tudoPago ? ("conquista" as const) : ("feliz" as const);

  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-3 pb-6">
        <Cabecalho estado={estadoMascote} />

        <nav aria-label="Trocar mês" className="flex items-center justify-between pb-2 pt-1">
          <button
            type="button"
            onClick={() => setMes(somarMes(mes, -1))}
            aria-label={`Mês anterior, ${nomeMesAno(somarMes(mes, -1))}`}
            className="botao-min flex items-center justify-center text-foreground/70 hover:text-foreground"
          >
            <ChevronLeft aria-hidden className="h-6 w-6" />
          </button>
          <h1 className="font-pixel text-lg font-bold">{nomeMesAno(mes)}</h1>
          <button
            type="button"
            onClick={() => setMes(somarMes(mes, 1))}
            aria-label={`Próximo mês, ${nomeMesAno(somarMes(mes, 1))}`}
            className="botao-min flex items-center justify-center text-foreground/70 hover:text-foreground"
          >
            <ChevronRight aria-hidden className="h-6 w-6" />
          </button>
        </nav>

        <div className="flex flex-col gap-3">
          <CardSaldo resumo={resumo} saldoAnterior={resumoAnterior.saldo} />
          {diasSemBackup >= 30 && (
            <p className="pixel-box px-4 py-2 text-xs text-foreground/70">
              Faz {diasSemBackup === Infinity ? "tempo" : `${diasSemBackup} dias`} que você não
              exporta um backup. Toque em Ajustes → Backup para não perder seus dados.
            </p>
          )}
          <AlertasVencimento alertas={alertas} />
          <ChecklistMes
            mes={mes}
            mesRef={mesRef}
            despesas={despesas}
            entradas={entradas}
            cartoes={cartoes}
          />
        </div>
      </main>

      <Abas />
    </div>
  );
}
