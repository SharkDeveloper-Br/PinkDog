"use client";
import { useCallback, useEffect, useState } from "react";
import { SIZES, TODAY, PAINS, WANTS, labelOf } from "@/lib/onboarding";
import { brWhatsapp, waLink, PRODUCT_NAME } from "@/lib/config";

type Tenant = {
  id: string; name: string; slug: string; city: string | null; whatsapp: string | null;
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED"; plan: string; isDemo: boolean;
  size: string | null; schedulingToday: string | null; pains: string[]; wants: string[];
  hasVet: boolean; hasPetTaxi: boolean; createdAt: string;
  users: { name: string; email: string }[];
  _count: { users: number; clients: number; appointments: number };
};

const STATUS: Record<Tenant["status"], { label: string; cls: string }> = {
  ONBOARDING: { label: "Em implantação", cls: "bg-[#ffe45c] text-[#13244f]" },
  ACTIVE: { label: "Liberado", cls: "bg-[#b9f27c] text-[#13244f]" },
  SUSPENDED: { label: "Suspenso", cls: "bg-zinc-200 text-zinc-700" },
};

export default function PlatformPanel() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<"ALL" | Tenant["status"]>("ALL");

  const load = useCallback(async () => {
    const r = await fetch("/api/platform/tenants");
    if (!r.ok) setErr("Não foi possível carregar os petshops.");
    else setTenants(await r.json());
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: Tenant["status"]) {
    setTenants((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)));
    const r = await fetch("/api/platform/tenants", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!r.ok) { setErr("Não foi possível mudar o status."); load(); }
  }

  const real = tenants.filter((t) => !t.isDemo);
  const shown = real.filter((t) => filter === "ALL" || t.status === filter);
  const count = (s: Tenant["status"]) => real.filter((t) => t.status === s).length;

  return (
    <div>
      <h1 className="text-[34px] sm:text-[44px] font-extrabold leading-[1] tracking-[-0.03em]">Petshops no {PRODUCT_NAME}</h1>
      <p className="mt-3 text-lg text-[#dfe8fb]">
        {count("ONBOARDING")} em implantação · {count("ACTIVE")} liberados · {count("SUSPENDED")} suspensos
      </p>

      <div className="mt-6 flex flex-wrap gap-1" role="tablist" aria-label="Filtrar por status">
        {(["ALL", "ONBOARDING", "ACTIVE", "SUSPENDED"] as const).map((s) => (
          <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)}
            className={`px-3 pt-2 pb-1.5 rounded-t-md text-[14px] font-extrabold min-h-10 ${filter === s ? "bg-white text-[#13244f]" : "bg-white/15 text-white hover:bg-white/25"}`}>
            {s === "ALL" ? "Todos" : STATUS[s].label}
          </button>
        ))}
      </div>

      <div className="bg-white text-[var(--ap-ink)] rounded-md rounded-tl-none p-4 sm:p-6 space-y-4">
        {err && <p role="alert" className="font-bold text-[#a3172b]">{err}</p>}
        {loading && <p className="text-[var(--ap-muted)]">Carregando…</p>}
        {!loading && shown.length === 0 && (
          <p className="text-[var(--ap-muted)]">Nenhum petshop aqui ainda. Quando um dono se cadastrar em /comecar, ele aparece nesta lista.</p>
        )}
        {shown.map((t) => {
          const owner = t.users[0];
          const msg = `Oi, ${owner?.name?.split(" ")[0] ?? ""}! Aqui é do ${PRODUCT_NAME}. Vi o cadastro do ${t.name} e queria combinar a implantação com você.`;
          return (
            <article key={t.id} className="border-2 border-[var(--ap-rule)] rounded-md p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold">{t.name}</h2>
                  <p className="text-[14px] text-[var(--ap-muted)]">
                    {t.city ?? "—"} · cadastrado em {new Date(t.createdAt).toLocaleDateString("pt-BR")} · {t._count.users} acesso(s), {t._count.clients} cliente(s)
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-[3px] text-[13px] font-extrabold ${STATUS[t.status].cls}`}>{STATUS[t.status].label}</span>
              </div>

              <div className="mt-4 grid md:grid-cols-3 gap-4 text-[15px]">
                <div>
                  <p className="font-bold">Dono</p>
                  <p>{owner?.name ?? "—"}</p>
                  <p className="text-[14px] text-[var(--ap-muted)] break-all">{owner?.email}</p>
                  {t.whatsapp && (
                    <a href={waLink(brWhatsapp(t.whatsapp), msg)} target="_blank" rel="noopener noreferrer"
                      className="mt-2 min-h-10 px-3 inline-flex items-center rounded-[3px] bg-[var(--ap-highlight)] font-bold text-[14px]">
                      Chamar no WhatsApp · {t.whatsapp}
                    </a>
                  )}
                </div>
                <div>
                  <p className="font-bold">Rotina</p>
                  <p>{labelOf(SIZES, t.size)} atendimentos/dia</p>
                  <p>Agenda hoje: {labelOf(TODAY, t.schedulingToday)}</p>
                  <p>{[t.hasPetTaxi && "Faz busca e entrega", t.hasVet && "Tem veterinária"].filter(Boolean).join(" · ") || "Sem busca/entrega nem veterinária"}</p>
                </div>
                <div>
                  <p className="font-bold">Quer usar</p>
                  <ul className="list-disc pl-5">{t.wants.map((w) => <li key={w}>{labelOf(WANTS, w)}</li>)}</ul>
                </div>
              </div>

              {t.pains.length > 0 && (
                <div className="mt-4 ap-sheet rounded-md pl-16 pr-4 py-3">
                  <p className="font-bold text-[15px]">Dores que marcou (use na conversa)</p>
                  <ul className="font-[family-name:var(--ap-font-pen)] text-[24px] leading-[40px] text-[var(--ap-pen)]">
                    {t.pains.map((p) => <li key={p}>{labelOf(PAINS, p)}</li>)}
                  </ul>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {t.status !== "ACTIVE" && (
                  <button type="button" onClick={() => setStatus(t.id, "ACTIVE")} className="min-h-10 px-4 rounded-[3px] bg-[var(--ap-ink)] text-white font-extrabold">Liberar sistema</button>
                )}
                {t.status === "ACTIVE" && (
                  <button type="button" onClick={() => setStatus(t.id, "ONBOARDING")} className="min-h-10 px-4 rounded-[3px] border-2 border-[var(--ap-ink)] font-bold">Voltar para implantação</button>
                )}
                {t.status !== "SUSPENDED" ? (
                  <button type="button" onClick={() => setStatus(t.id, "SUSPENDED")} className="min-h-10 px-3 font-bold underline underline-offset-4">Suspender</button>
                ) : (
                  <button type="button" onClick={() => setStatus(t.id, "ONBOARDING")} className="min-h-10 px-3 font-bold underline underline-offset-4">Reativar</button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
