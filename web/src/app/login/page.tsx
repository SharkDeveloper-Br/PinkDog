import type { Metadata } from "next";
import ApShell from "@/components/owner/ApShell";
import LoginForm from "./LoginForm";
import { PRODUCT_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Entrar — ${PRODUCT_NAME}` };

export default function LoginPage() {
  return (
    <ApShell right={<a href="/comecar" className="hover:underline underline-offset-4">Criar conta</a>}>
      <LoginForm />
    </ApShell>
  );
}
