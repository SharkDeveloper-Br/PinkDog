"use client";
import { useCallback, useEffect, useState } from "react";
import { useMe } from "@/lib/useMe";
import { TEAM_ROLES, FOUNDER_MONTHLY, waLink } from "@/lib/config";

type Member = { id: string; name: string; email: string; role: string; isActive: boolean };
type Invite = { id: string; name: string; role: string; token: string; expiresAt: string };

const ROLE_LABEL: Record<string, string> = {
  OWNER: "Dono(a)", ADMIN: "Dono(a)", RECEPTION: "Recepção", GROOMER: "Banho e tosa", VET: "Veterinária", DRIVER: "Motorista do Táxi Dog",
};

function inviteUrl(token: string) {
  return `${window.location.origin}/convite/${token}`;
}

export default function OwnerPanel() {
  const me = useMe();
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [role, setRole] = useState<(typeof TEAM_ROLES)[number]["value"]>("GROOMER");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/team");
    if (r.ok) {
      const d = await r.json();
      setMembers(d.members);
      setInvites(d.invites);
    }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function createInvite(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2) return setErr("Digite o nome da pessoa");
    setBusy(true);
    const r = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, role }) });
    setBusy(false);
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      return setErr(d.error || "Não foi possível criar o convite.");
    }
    setName("");
    load();
  }

  async function cancelInvite(id: string) {
    await fetch(`/api/team?inviteId=${id}`, { method: "DELETE" });
    load();
  }

  async function setActive(id: string, active: boolean) {
    await fetch(`/api/team?userId=${id}&active=${active}`, { method: "DELETE" });
    load();
  }

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(inviteUrl(token));
      setCopied(token);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt("Copie o link:", inviteUrl(token));
    }
  }

  const t = me?.tenant;
  const active = t?.status === "ACTIVE";
  const team = members.filter((m) => m.role !== "OWNER" && m.role !== "ADMIN");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[34px] sm:text-[44px] font-extrabold leading-[1] tracking-[-0.03em] text-balance">{t?.name ?? "Seu petshop"}</h1>
        <p className="mt-3 text-lg text-[#dfe8fb]">
          {me ? `Olá, ${me.name.split(" ")[0]}.` : "Carregando…"}{" "}
          {t && (active ? "Seu sistema está liberado." : "Sua conta foi criada e o sistema está em implantação.")}
        </p>
      </div>

      {/* Status / próximos passos */}
      {t && !active && (
        <section className="bg-white rounded-md px-6 py-6 text-[var(--ap-ink)]" aria-labelledby="passos">
          <h2 id="passos" className="text-xl font-extrabold">Próximos passos</h2>
          <ol className="mt-4 space-y-3 text-[16px] leading-snug">
            <li className="flex gap-3"><Done /> <span><strong>Conta criada.</strong> Suas respostas já chegaram para a gente.</span></li>
            <li className="flex gap-3"><Todo n={2} /> <span><strong>Conversa de implantação.</strong> A gente te chama no WhatsApp para combinar serviços, horários e a implantação (paga na entrada, com o 1º mês incluso).</span></li>
            <li className="flex gap-3">{team.length + invites.length > 0 ? <Done /> : <Todo n={3} />} <span><strong>Chamar a equipe.</strong> Já dá para mandar os convites aqui embaixo.</span></li>
            <li className="flex gap-3"><Todo n={4} /> <span><strong>Sistema liberado.</strong> Depois, R$ {FOUNDER_MONTHLY}/mês, sem fidelidade.</span></li>
          </ol>
        </section>
      )}

      {active && (
        <section className="flex flex-wrap gap-3">
          <a href="/admin" className="min-h-12 px-5 inline-flex items-center bg-white text-[var(--ap-ink)] font-extrabold rounded-[3px] hover:bg-[#eef3fc]">Abrir o sistema do dia</a>
          <a href="/staff" className="min-h-12 px-5 inline-flex items-center border-2 border-white font-bold rounded-[3px] hover:bg-white/10">Fluxo de atendimento</a>
          {t?.hasPetTaxi && <a href="/motorista" className="min-h-12 px-5 inline-flex items-center border-2 border-white font-bold rounded-[3px] hover:bg-white/10">Rota do Táxi Dog</a>}
        </section>
      )}

      {/* Equipe */}
      <section className="bg-white text-[var(--ap-ink)] rounded-md p-5 sm:p-7" aria-labelledby="equipe">
        <h2 id="equipe" className="text-xl font-extrabold">Equipe do petshop</h2>
        <p className="text-[15px] text-[var(--ap-muted)] mt-1">Crie um convite, mande o link no WhatsApp e a pessoa cria a própria senha. Cada função vê só o que precisa.</p>

        <form onSubmit={createInvite} className="mt-5 space-y-3" noValidate>
          <div>
            <label htmlFor="inv-name" className="block text-[14px] font-bold">Nome da pessoa</label>
            <input id="inv-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={err ? "true" : undefined}
              className="mt-1 w-full min-h-12 px-3 rounded-md border-2 border-[var(--ap-rule)] bg-white text-[16px] focus:outline-none focus:border-[var(--ap-pen)]" placeholder="Ex.: Marcos" />
          </div>
          <fieldset>
            <legend className="text-[14px] font-bold">Função</legend>
            <div className="mt-2 grid sm:grid-cols-2 gap-2" role="radiogroup">
              {TEAM_ROLES.map((r) => (
                <button key={r.value} type="button" role="radio" aria-checked={role === r.value} onClick={() => setRole(r.value)}
                  className={`text-left px-3 py-2.5 rounded-md border-2 min-h-12 ${role === r.value ? "border-[var(--ap-ink)] bg-[#eef3fc]" : "border-[var(--ap-rule)] hover:border-[var(--ap-pen)]"}`}>
                  <span className="block font-bold">{r.label}</span>
                  <span className="block text-[13px] text-[var(--ap-muted)]">{r.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
          {err && <p role="alert" className="text-[14px] font-bold text-[#a3172b]">{err}</p>}
          <button type="submit" disabled={busy} className="min-h-12 px-5 bg-[var(--ap-ink)] text-white font-extrabold rounded-[3px] hover:bg-[#0b1838] disabled:opacity-60">
            {busy ? "Criando…" : "Criar convite"}
          </button>
        </form>

        {invites.length > 0 && (
          <div className="mt-7">
            <h3 className="font-extrabold">Convites esperando resposta</h3>
            <ul className="mt-2 space-y-2">
              {invites.map((i) => (
                <li key={i.id} className="border-2 border-[var(--ap-rule)] rounded-md px-3 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="min-w-0 flex-1">
                    <span className="font-bold">{i.name}</span> <span className="text-[14px] text-[var(--ap-muted)]">· {ROLE_LABEL[i.role]}</span>
                    <span className="block text-[13px] text-[var(--ap-muted)]">Vale até {new Date(i.expiresAt).toLocaleDateString("pt-BR")}</span>
                  </span>
                  <a
                    href={waLink("", `Oi, ${i.name}! Este é o seu acesso ao sistema do ${t?.name ?? "petshop"}: ${inviteUrl(i.token)}`)}
                    target="_blank" rel="noopener noreferrer"
                    className="min-h-10 px-3 inline-flex items-center rounded-[3px] bg-[var(--ap-highlight)] font-bold text-[14px]"
                  >
                    Mandar no WhatsApp
                  </a>
                  <button type="button" onClick={() => copy(i.token)} className="min-h-10 px-3 rounded-[3px] border-2 border-[var(--ap-ink)] font-bold text-[14px]">
                    {copied === i.token ? "Copiado" : "Copiar link"}
                  </button>
                  <button type="button" onClick={() => cancelInvite(i.id)} className="min-h-10 px-2 text-[14px] font-bold underline underline-offset-4">Cancelar</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-7">
          <h3 className="font-extrabold">Quem já tem acesso</h3>
          {loading ? (
            <p className="mt-2 text-[15px] text-[var(--ap-muted)]">Carregando…</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {members.map((m) => (
                <li key={m.id} className={`border-2 border-[var(--ap-rule)] rounded-md px-3 py-2.5 flex flex-wrap items-center gap-3 ${m.isActive ? "" : "opacity-60"}`}>
                  <span className="min-w-0 flex-1">
                    <span className="font-bold">{m.name}</span> <span className="text-[14px] text-[var(--ap-muted)]">· {ROLE_LABEL[m.role] ?? m.role}</span>
                    <span className="block text-[13px] text-[var(--ap-muted)] break-all">{m.email}{m.isActive ? "" : " · acesso desativado"}</span>
                  </span>
                  {m.id !== me?.id && m.role !== "OWNER" && m.role !== "ADMIN" && (
                    <button type="button" onClick={() => setActive(m.id, !m.isActive)} className="min-h-10 px-3 text-[14px] font-bold underline underline-offset-4">
                      {m.isActive ? "Desativar acesso" : "Reativar"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Done() {
  return (
    <span aria-label="feito" className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-[var(--ap-ink)] text-white flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
    </span>
  );
}
function Todo({ n }: { n: number }) {
  return <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full border-2 border-[var(--ap-ink)] flex items-center justify-center text-[13px] font-extrabold tabular-nums">{n}</span>;
}
