"use client";
import { useMe } from "@/lib/useMe";
import { PRODUCT_NAME } from "@/lib/config";

// Faixa fina no topo das telas da Pink Dog (petshop fictício).
// always=true na página pública /demo; nos painéis aparece só se o petshop logado for o de demonstração.
export default function DemoBar({ always = false }: { always?: boolean }) {
  const me = useMe();
  if (!always && !me?.tenant?.isDemo) return null;
  return (
    <div className="bg-[#13244f] text-white text-[13px] font-semibold px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
      <span>Demonstração do {PRODUCT_NAME}: a Pink Dog é um petshop fictício, com dados de exemplo.</span>
      <a href="/" className="underline underline-offset-4 decoration-2 hover:text-[#ffe45c] whitespace-nowrap">Quero no meu petshop</a>
    </div>
  );
}
