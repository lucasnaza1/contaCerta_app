import type { Metadata, Viewport } from "next";
import { Geist, Pixelify_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegistro } from "@/components/ServiceWorkerRegistro";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Fontes pixel do guia (seção 3.4): Pixelify Sans para títulos/rótulos/botões
// e Press Start 2P apenas para logo e celebrações (é muito larga).
const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Conta Certa",
  description:
    "Registre o que ganha e o que gasta, risque o que já pagou e veja o quanto vai sobrar no fim do mês.",
  applicationName: "Conta Certa",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Conta Certa",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#145A52" },
    { media: "(prefers-color-scheme: dark)", color: "#0F2D26" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Aplica o tema salvo antes da hidratação para não haver flash de tema errado.
const scriptTema = `(function(){try{var t=localStorage.getItem("conta-certa-tema");var d=t==="escuro"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${pixelify.variable} ${pressStart.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <ServiceWorkerRegistro />
      </body>
    </html>
  );
}
