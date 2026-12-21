"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Chart, Gear, Home, PlusBox, Target } from "pixelarticons/react";
import type { ComponentType, SVGProps } from "react";

interface Aba {
  href: string;
  rotulo: string;
  Icone: ComponentType<SVGProps<SVGSVGElement>>;
  /** Aba central: botão principal em destaque (guia 4.4). */
  central?: boolean;
}

const ABAS: readonly Aba[] = [
  { href: "/", rotulo: "Mês", Icone: Home },
  { href: "/adicionar", rotulo: "Adicionar", Icone: PlusBox, central: true },
  { href: "/meses", rotulo: "Meses", Icone: Chart },
  { href: "/simular", rotulo: "Simular", Icone: Target },
  { href: "/ajustes", rotulo: "Ajustes", Icone: Gear },
];

export function Abas() {
  const caminho = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className="sticky bottom-0 z-10 border-t-4 border-borda bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 pt-1">
        {ABAS.map(({ href, rotulo, Icone, central }) => {
          const ativo = caminho === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={ativo ? "page" : undefined}
                className={`botao-min flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 font-pixel text-[11px] font-semibold ${
                  ativo ? "text-previsao" : "text-foreground/60"
                }`}
              >
                {central ? (
                  // Botão principal: sempre em destaque, nos dois temas.
                  // Borda do tema: ink sobre o fundo claro, mint sobre o escuro.
                  <span className="pixel-box--fina flex h-9 w-9 items-center justify-center bg-superficie-escura text-[#E8F5EE]">
                    <Icone aria-hidden className="h-6 w-6" />
                  </span>
                ) : ativo ? (
                  // Aba ativa: quadrado menta com borda grossa (guia 4.4).
                  <span className="pixel-box--fina pixel-box--fina-ink flex h-9 w-9 items-center justify-center bg-menta text-[#0F2D26]">
                    <Icone aria-hidden className="h-6 w-6" />
                  </span>
                ) : (
                  <Icone aria-hidden className="h-6 w-6" />
                )}
                {rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
