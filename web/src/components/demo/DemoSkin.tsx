import { apFontVars } from "@/lib/apFonts";

// Telas da demo com o mesmo design do site de venda (capa azul, folha branca, tinta azul-marinho).
// As regras ficam em globals.css, no escopo .pd. Para trocar pela marca de um petshop, basta trocar esta camada.
export default function DemoSkin({ children }: { children: React.ReactNode }) {
  return <div className={`${apFontVars} ap pd min-h-screen`}>{children}</div>;
}
