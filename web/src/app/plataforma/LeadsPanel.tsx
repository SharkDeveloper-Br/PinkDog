"use client";
import { useCallback, useEffect, useState } from "react";
import { brWhatsapp, waLink, SITE_URL } from "@/lib/config";
import { LEAD_STATUSES, LEAD_STATUS_LABEL, defaultPitch, type LeadStatus } from "@/lib/prospect";

type Lead = {
  id: string; name: string | null; business: string; city: string; whatsapp: string;
  status: LeadStatus; source: string; neighborhood: string | null; address: string | null;
  website: string | null; instagram: string | null; mapsUrl: string | null;
  rating: number | null; reviews: number | null; hasPetTaxi: boolean | null; score: number | null;
  pitch: string | null; notes: string | null; lastContactAt: string | null; nextFollowUpAt: string | null;
};
type Patch = Partial<Pick<Lead, "status" | "notes" | "hasPetTaxi">> & { nextFollowUpAt?: string | null };
type Filter = "TODAY" | "ALL" | LeadStatus;

const STATUS_CLS: Record<LeadStatus, string> = {
  NEW: "bg-[#dfe8fb] text-[#13244f]",
  CONTACTED: "bg-[#ffe45c] text-[#13244f]",
  REPLIED: "bg-[#ffc6dd] text-[#13244f]",
  DEMO: "bg-[#ffc6dd] text-[#13244f]",
  SIGNED_UP: "bg-[#b9f27c] text-[#13244f]",
  DISCARDED: "bg-zinc-200 text-zinc-700",
};

const today = () => new Date().toISOString().slice(0, 10);
const dateOnly = (iso: string | null) => (iso ? iso.slice(0, 10) : "");
const isDue = (l: Lead) =>
  l.status !== "DISCARDED" && l.status !== "SIGNED_UP" &&
  (l.status === "NEW" || (!!l.nextFollowUpAt && dateOnly(l.nextFollowUpAt) <= today()));

export default function LeadsPanel() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<Filter>("TODAY");
  const [demoUrl, setDemoUrl] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/leads");
    if (!r.ok) setErr("Não foi possível carregar os leads.");
    else setLeads(await r.json());
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
    setDemoUrl(`${SITE_URL || window.location.origin}/demo`);
  }, [load]);

  async function patch(id: string, data: Patch) {
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...data } as Lead : l)));
    const r = await fetch("/api/leads", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...data }) });
    if (!r.ok) { setErr("Não foi possível salvar."); load(); }
  }

  const shown = leads.filter((l) =>
    filter === "TODAY" ? isDue(l) : filter === "ALL" ? l.status !== "DISCARDED" : l.status === filter
  );
  const count = (f: Filter) =>
    leads.filter((l) => (f === "TODAY" ? isDue(l) : f === "ALL" ? l.status !== "DISCARDED" : l.status === f)).length;
  const tabs: Filter[] = ["TODAY", "ALL", ...LEAD_STATUSES];

  return (
    <div>
      <h1 className="text-[34px] sm:text-[44px] font-extrabold leading-[1] tracking-[-0.03em]">Prospecção</h1>
      <p className="mt-3 text-lg text-[#dfe8fb]">
        {count("TODAY")} para chamar hoje · {count("CONTACTED")} aguardando resposta · {count("SIGNED_UP")} cadastrados
      </p>

      <div className="mt-6 flex flex-wrap gap-1" role="tablist" aria-label="Filtrar leads">
        {tabs.map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}
            className={`px-3 pt-2 pb-1.5 rounded-t-md text-[14px] font-extrabold min-h-10 ${filter === f ? "bg-white text-[#13244f]" : "bg-white/15 text-white hover:bg-white/25"}`}>
            {f === "TODAY" ? "Para hoje" : f === "ALL" ? "Todos" : LEAD_STATUS_LABEL[f]} ({count(f)})
          </button>
        ))}
      </div>

      <div className="bg-white text-[var(--ap-ink)] rounded-md rounded-tl-none p-4 sm:p-6 space-y-4">
        {err && <p role="alert" className="font-bold text-[#a3172b]">{err}</p>}
        {loading && <p className="text-[var(--ap-muted)]">Carregando…</p>}
        {!loading && shown.length === 0 && (
          <p className="text-[var(--ap-muted)]">
            Nenhum lead aqui. Peça ao Claude &quot;garimpar petshops em Guarulhos&quot; para trazer uma lista nova.
          </p>
        )}

        {shown.map((l) => {
          const msg = l.pitch || defaultPitch(l.business, l.city, demoUrl);
          return (
            <article key={l.id} className="border-2 border-[var(--ap-rule)] rounded-md p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold">{l.business}</h2>
                  <p className="text-[14px] text-[var(--ap-muted)]">
                    {[l.neighborhood, l.city].filter(Boolean).join(" · ")}
                    {l.rating != null && ` · ★ ${l.rating.toFixed(1)} (${l.reviews ?? 0} avaliações)`}
                    {l.name && ` · contato: ${l.name}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-bold">
                    {l.score != null && <span className="px-2 py-0.5 rounded-[3px] bg-[var(--ap-ink)] text-white">Nota {l.score}</span>}
                    {l.source !== "INBOUND" && !l.website && <span className="px-2 py-0.5 rounded-[3px] bg-[#ffe45c]">Sem site</span>}
                    {l.hasPetTaxi === true && <span className="px-2 py-0.5 rounded-[3px] bg-[#b9f27c]">Táxi Dog</span>}
                    {l.hasPetTaxi === null && <span className="px-2 py-0.5 rounded-[3px] border border-[var(--ap-rule)]">Táxi Dog?</span>}
                    {l.source === "INBOUND" && <span className="px-2 py-0.5 rounded-[3px] bg-[#ffc6dd]">Veio pelo site</span>}
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-[3px] text-[13px] font-extrabold ${STATUS_CLS[l.status]}`}>{LEAD_STATUS_LABEL[l.status]}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[14px] font-bold">
                {l.mapsUrl && <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Google Maps</a>}
                {l.instagram && <a href={l.instagram.startsWith("http") ? l.instagram : `https://instagram.com/${l.instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Instagram</a>}
                {l.website && <a href={l.website} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Site</a>}
                {l.address && <span className="font-normal text-[var(--ap-muted)]">{l.address}</span>}
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer font-bold text-[15px]">Mensagem {l.pitch ? "personalizada" : "padrão"}</summary>
                <p className="mt-2 whitespace-pre-line text-[15px] bg-[#f6f7fb] rounded-md p-3">{msg}</p>
              </details>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a href={waLink(brWhatsapp(l.whatsapp), msg)} target="_blank" rel="noopener noreferrer"
                  onClick={() => { if (l.status === "NEW") patch(l.id, { status: "CONTACTED", nextFollowUpAt: plusDays(3) }); }}
                  className="min-h-10 px-3 inline-flex items-center rounded-[3px] bg-[var(--ap-highlight)] font-bold text-[14px]">
                  Chamar no WhatsApp · {l.whatsapp}
                </a>
                <label className="text-[14px] font-bold flex items-center gap-1.5">
                  Etapa
                  <select value={l.status} onChange={(e) => patch(l.id, { status: e.target.value as LeadStatus })}
                    className="min-h-10 border-2 border-[var(--ap-rule)] rounded-[3px] px-2 font-normal">
                    {LEAD_STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>)}
                  </select>
                </label>
                <label className="text-[14px] font-bold flex items-center gap-1.5">
                  Voltar a chamar em
                  <input type="date" value={dateOnly(l.nextFollowUpAt)}
                    onChange={(e) => patch(l.id, { nextFollowUpAt: e.target.value || null })}
                    className="min-h-10 border-2 border-[var(--ap-rule)] rounded-[3px] px-2 font-normal" />
                </label>
                <label className="text-[14px] font-bold flex items-center gap-1.5">
                  Táxi Dog
                  <select value={l.hasPetTaxi === null ? "" : String(l.hasPetTaxi)}
                    onChange={(e) => patch(l.id, { hasPetTaxi: e.target.value === "" ? null : e.target.value === "true" })}
                    className="min-h-10 border-2 border-[var(--ap-rule)] rounded-[3px] px-2 font-normal">
                    <option value="">Não sei</option><option value="true">Tem</option><option value="false">Não tem</option>
                  </select>
                </label>
              </div>

              <textarea defaultValue={l.notes ?? ""} placeholder="Anotações da conversa"
                onBlur={(e) => { if (e.target.value !== (l.notes ?? "")) patch(l.id, { notes: e.target.value || null }); }}
                className="mt-3 w-full min-h-20 border-2 border-[var(--ap-rule)] rounded-[3px] p-2 text-[15px]" />
              {l.lastContactAt && (
                <p className="text-[13px] text-[var(--ap-muted)]">Último contato: {new Date(l.lastContactAt).toLocaleDateString("pt-BR")}</p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function plusDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
