import { PRODUCT_NAME } from "@/lib/config";
import { apFontVars } from "@/lib/apFonts";

// Moldura das telas do produto (cadastro, painel do dono, convite, plataforma, login):
// capa azul da agenda, marca no topo, conteúdo numa coluna.
export default function ApShell({ children, right, wide = false }: { children: React.ReactNode; right?: React.ReactNode; wide?: boolean }) {
  return (
    <div className={apFontVars}>
      <main className="ap min-h-screen font-[family-name:var(--ap-font-sys)] overflow-x-hidden pb-16">
        <header className={`${wide ? "max-w-[1100px]" : "max-w-[760px]"} mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-4`}>
          <a href="/" className="text-lg font-extrabold tracking-tight">{PRODUCT_NAME}</a>
          <div className="flex items-center gap-4 text-[15px] font-semibold">{right}</div>
        </header>
        <div className={`${wide ? "max-w-[1100px]" : "max-w-[760px]"} mx-auto px-4 sm:px-6 pt-8`}>{children}</div>
      </main>
    </div>
  );
}
