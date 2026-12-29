import type { Metadata } from "next";
import ApShell from "@/components/owner/ApShell";
import SignupWizard from "./SignupWizard";
import { PRODUCT_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: `Criar conta do petshop — ${PRODUCT_NAME}`,
  description: "Conte como funciona o seu petshop e crie o acesso. A gente instala tudo com você.",
};

export default async function ComecarPage({ searchParams }: { searchParams: Promise<{ petshop?: string }> }) {
  const { petshop } = await searchParams;
  return (
    <ApShell right={<a href="/login" className="hover:underline underline-offset-4">Já tenho conta</a>}>
      <SignupWizard initialName={(petshop ?? "").slice(0, 80)} />
    </ApShell>
  );
}
