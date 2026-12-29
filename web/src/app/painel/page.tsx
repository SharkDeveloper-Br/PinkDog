import type { Metadata } from "next";
import ApShell from "@/components/owner/ApShell";
import LogoutButton from "@/components/LogoutButton";
import OwnerPanel from "./OwnerPanel";
import { PRODUCT_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Meu petshop — ${PRODUCT_NAME}` };

export default function PainelPage() {
  return (
    <ApShell right={<LogoutButton className="hover:underline underline-offset-4 min-h-10" />}>
      <OwnerPanel />
    </ApShell>
  );
}
