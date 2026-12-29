import type { Metadata } from "next";
import ApShell from "@/components/owner/ApShell";
import AcceptInvite from "./AcceptInvite";
import { PRODUCT_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Convite da equipe — ${PRODUCT_NAME}` };

export default async function ConvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <ApShell>
      <AcceptInvite token={token} />
    </ApShell>
  );
}
