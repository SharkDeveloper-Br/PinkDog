import type { Metadata } from "next";
import { Space_Grotesk, Bebas_Neue, JetBrains_Mono, Architects_Daughter, Syne } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const bebasNeue = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-title" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
const architectsDaughter = Architects_Daughter({ weight: "400", subsets: ["latin"], variable: "--font-hand" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });

export const metadata: Metadata = {
  title: "Agenda Pet — agenda online e Pet Táxi para petshop",
  description: "Sistema de agendamento para petshop e banho e tosa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`scroll-smooth ${spaceGrotesk.variable} ${bebasNeue.variable} ${jetbrains.variable} ${architectsDaughter.variable} ${syne.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
