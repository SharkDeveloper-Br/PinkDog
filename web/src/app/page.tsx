import type { Metadata } from "next";
import OwnerPage from "@/components/owner/OwnerPage";
import { PRODUCT_NAME } from "@/lib/config";
import { apFontVars } from "@/lib/apFonts";

export const metadata: Metadata = {
  title: `${PRODUCT_NAME} — agenda online e Pet Táxi para petshop`,
  description:
    "Sistema de agendamento para petshop e banho e tosa: vagas em tempo real, Pet Táxi com rota para o motorista e aviso ao tutor no WhatsApp.",
};

export default function Home() {
  return (
    <div className={apFontVars}>
      <OwnerPage />
    </div>
  );
}
