import Image from "next/image";

/** Estados do mascote (guia 5.1) e o tamanho natural de cada sprite. */
const ESTADOS = {
  feliz: { src: "/mascote/feliz.png", largura: 344, altura: 353 },
  animado: { src: "/mascote/animado.png", largura: 202, altura: 245 },
  pensando: { src: "/mascote/pensando.png", largura: 170, altura: 238 },
  organizando: { src: "/mascote/organizando.png", largura: 189, altura: 245 },
  conquista: { src: "/mascote/conquista.png", largura: 230, altura: 245 },
  descansando: { src: "/mascote/descansando.png", largura: 200, altura: 223 },
} as const;

export type EstadoMascote = keyof typeof ESTADOS;

interface MascoteProps {
  estado: EstadoMascote;
  /** Altura em pixels; a largura segue a proporção do sprite. */
  tamanho?: number;
  /** Descrição para leitores de tela. Sem ela o mascote é decorativo (alt=""). */
  alt?: string;
  /** Anima em loop lento (2 posições em degrau); desliga com reduced-motion. */
  animar?: boolean;
  className?: string;
}

/**
 * Mascote do ContaCerta. No máximo 1 por tela, exceto vazias e boas-vindas
 * (guia 5.2) — o estado emocional nunca substitui texto equivalente.
 */
export function Mascote({
  estado,
  tamanho = 48,
  alt,
  animar = true,
  className = "",
}: MascoteProps) {
  const { src, largura, altura } = ESTADOS[estado];
  const larguraExibida = Math.round((tamanho * largura) / altura);
  // Sprites maiores que o tamanho pedido são reduzidos: suaviza (pixelated
  // geraria serrilhado). Ampliados, mantém os degraus nítidos (guia 3.5).
  const render = tamanho > altura ? "sprite-pixel" : "sprite-suave";

  return (
    <span
      className={`inline-block shrink-0 leading-none ${animar ? "pixel-animar" : ""} ${className}`}
    >
      <Image
        src={src}
        alt={alt ?? ""}
        width={larguraExibida}
        height={tamanho}
        unoptimized
        aria-hidden={alt ? undefined : true}
        className={render}
      />
    </span>
  );
}
