import type { Metadata } from "next";
import Link from "next/link";
import ApShell from "@/components/owner/ApShell";
import LogoutButton from "@/components/LogoutButton";
import PlatformPanel from "./PlatformPanel";
import LeadsPanel from "./LeadsPanel";
import { PRODUCT_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Plataforma — ${PRODUCT_NAME}` };

export default async function PlataformaPage({ searchParams }: { searchParams: Promise<{ aba?: string }> }) {
  const { aba } = await searchParams;
  const leads = aba === "prospeccao";
  const tab = (on: boolean) =>
    `min-h-10 inline-flex items-center px-3 rounded-[3px] font-extrabold ${on ? "bg-white text-[#13244f]" : "text-white underline underline-offset-4"}`;
  return (
    <ApShell wide right={<LogoutButton className="hover:underline underline-offset-4 min-h-10" />}>
      <nav aria-label="Seções da plataforma" className="mb-6 flex gap-2">
        <Link href="/plataforma" className={tab(!leads)} aria-current={!leads ? "page" : undefined}>Petshops</Link>
        <Link href="/plataforma?aba=prospeccao" className={tab(leads)} aria-current={leads ? "page" : undefined}>Prospecção</Link>
      </nav>
      {leads ? <LeadsPanel /> : <PlatformPanel />}
    </ApShell>
  );
}
