import Link from "next/link";
import { Gear } from "pixelarticons/react";
import { Mascote, type EstadoMascote } from "@/components/Mascote";

/** Logo "ContaCerta" em fonte pixel (guia 1): "Conta" escura, "Certa" clara. */
export function LogoContaCerta({ className = "" }: { className?: string }) {
  return (
    <span className={`font-titulo text-sm ${className}`}>
      <span className="text-foreground">Conta</span>
      <span className="text-previsao">Certa</span>
    </span>
  );
}

interface CabecalhoProps {
  /** Estado emocional do mês: feliz, conquista (tudo pago) ou descansando (vazio). */
  estado: EstadoMascote;
}

/** Cabeçalho da tela Mês: mascote + logo + atalho para Ajustes (guia 4.2). */
export function Cabecalho({ estado }: CabecalhoProps) {
  return (
    <header className="flex items-center justify-between gap-2 pb-1">
      <span className="flex min-w-0 items-center gap-2">
        <Mascote estado={estado} tamanho={32} />
        <LogoContaCerta />
      </span>
      <Link
        href="/ajustes"
        aria-label="Abrir ajustes"
        className="botao-min flex h-12 w-12 shrink-0 items-center justify-center text-foreground/60 hover:text-foreground"
      >
        <Gear aria-hidden className="h-6 w-6" />
      </Link>
    </header>
  );
}
