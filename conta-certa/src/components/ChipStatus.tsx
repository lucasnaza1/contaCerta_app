import type { ComponentType, ReactNode, SVGProps } from "react";
import { Bell, Check, SquareAlert, WarningDiamond } from "pixelarticons/react";

/** Variantes de status do guia (3.3): cores fixas, sempre com ícone + texto. */
type Variante = "pago" | "pendente" | "vencido" | "atencao" | "neutro";

const ESTILO: Record<
  Variante,
  { classe: string; PadraoIcone: ComponentType<SVGProps<SVGSVGElement>> }
> = {
  pago: { classe: "bg-status-pago-bg text-status-pago-fg", PadraoIcone: Check },
  pendente: { classe: "bg-status-pend-bg text-status-pend-fg", PadraoIcone: Bell },
  vencido: { classe: "bg-status-venc-bg text-status-venc-fg", PadraoIcone: SquareAlert },
  atencao: { classe: "bg-status-venc-bg text-status-venc-fg", PadraoIcone: WarningDiamond },
  neutro: { classe: "bg-foreground/5 text-foreground/70", PadraoIcone: Bell },
};

interface ChipStatusProps {
  variante: Variante;
  children: ReactNode;
  /** Ícone próprio (padrão vem da variante). */
  icone?: ComponentType<SVGProps<SVGSVGElement>>;
}

/** Chip de status pixel: 2px de borda, ícone + texto (nunca só cor, guia 3.3). */
export function ChipStatus({ variante, children, icone }: ChipStatusProps) {
  const { classe, PadraoIcone } = ESTILO[variante];
  const Icone = icone ?? PadraoIcone;
  return (
    <span
      className={`pixel-box--fina inline-flex items-center gap-1 px-1.5 py-0.5 font-pixel text-[11px] font-semibold ${classe}`}
    >
      <Icone aria-hidden className="h-3 w-3" />
      {children}
    </span>
  );
}
