"use client";
import { useEffect, useState } from "react";
import type { Appointment, DashboardStats } from "@/lib/types";
import { useMe } from "@/lib/useMe";
import DemoBar from "@/components/demo/DemoBar";

// Sem referência própria: segue o estilo operacional de dashbord.html (HR) e staff-referencia.html

const STATUS_PT: Record<string, { label: string; cls: string }> = {
  SCHEDULED: { label: "Agendado", cls: "bg-white" },
  WAITING: { label: "Na recepção", cls: "bg-zinc-100" },
  IN_PROGRESS: { label: "Em execução", cls: "bg-amber-200" },
  FINISHING: { label: "Acabamento", cls: "bg-sky-100" },
  READY: { label: "Pronto", cls: "bg-emerald-600 text-white" },
  COMPLETED: { label: "Finalizado", cls: "bg-emerald-200" },
  CANCELLED: { label: "Cancelado", cls: "bg-red-100 text-red-800" },
  NO_SHOW: { label: "Não veio", cls: "bg-zinc-200 text-zinc-500" },
};

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function AdminPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState("");
  const me = useMe();
  const shopName = me?.tenant?.name ?? "Petshop";
  const initials = shopName.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setStats)
      .catch(() => setError("Erro ao carregar estatísticas"));
    fetch(`/api/appointments?date=${todayLocal()}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setAppointments)
      .catch(() => setError("Erro ao carregar agendamentos"));
  }, []);

  const cards = [
    { tag: "Pacientes hoje", value: stats?.totalToday ?? 0, sub: `${stats?.remaining ?? 0} restantes`, chip: "bg-pink-100 text-pink-800" },
    { tag: "Spa & banhos", value: stats?.bathCount ?? 0, sub: "Ala estética", chip: "bg-yellow-100 text-yellow-900" },
    { tag: "Consultas", value: stats?.vetCount ?? 0, sub: "Ala clínica", chip: "bg-sky-100 text-sky-800" },
    { tag: "Faturamento", value: brl(stats?.revenue ?? 0), sub: "Hoje", chip: "bg-emerald-100 text-emerald-800" },
  ];

  return (
    <>
    <DemoBar />
    <main className="min-h-screen p-4 md:p-8">
      {/* CABEÇALHO */}
      <header className="w-full max-w-7xl mx-auto mb-6 bg-white border-[3px] border-ink shadow-[5px_5px_0px_#181818] p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-pink-400 border-[3px] border-ink flex items-center justify-center shrink-0 font-syne text-lg font-black text-white">{initials}</div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold bg-black text-white px-2 py-0.5">Hoje</span>
              <span className="text-xs font-mono text-zinc-500">Painel do dono</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-syne font-black tracking-tight">{shopName}</h1>
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-2 bg-zinc-100 p-1 border-[3px] border-ink font-mono text-xs font-bold">
          <a href="/staff" className="px-3 py-2 hover:bg-white transition-colors">Atendimentos</a>
          <a href="/admin/hr" className="px-3 py-2 hover:bg-white transition-colors">Equipe & clientes</a>
          <a href="/motorista" className="px-3 py-2 hover:bg-white transition-colors">Pet Táxi</a>
          <a href="/painel" className="px-3 py-2 hover:bg-white transition-colors">Meu petshop</a>
        </nav>
      </header>

      <div className="w-full max-w-7xl mx-auto flex flex-col gap-6">
        {error && (
          <div className="border-2 border-red-600 bg-red-50 p-3 font-mono text-xs text-red-700 font-bold">{error}</div>
        )}

        {/* CARDS */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.tag} className="bg-white border-[3px] border-ink shadow-[3px_3px_0px_#181818] p-4">
              <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-bold border-2 border-ink ${c.chip}`}>{c.tag}</span>
              <div className="font-syne font-black text-2xl xl:text-4xl mt-2 tabular-nums whitespace-nowrap">{c.value}</div>
              <div className="text-[11px] font-mono text-zinc-500 font-bold">{c.sub}</div>
            </div>
          ))}
        </section>

        {/* TABELA */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 border-[3px] border-ink shadow-[3px_3px_0px_#181818]">
            <div>
              <h2 className="text-xl font-syne font-black">Agendamentos de hoje</h2>
              <p className="text-xs font-mono text-zinc-500">{appointments.length} atendimento(s) na agenda do dia.</p>
            </div>
            <a href="/staff" className="px-4 py-2 bg-pink-400 text-black text-xs font-mono font-bold border-[3px] border-ink shadow-[3px_3px_0px_#181818] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all">
              Abrir atendimentos →
            </a>
          </div>

          <div className="bg-white border-[3px] border-ink shadow-[5px_5px_0px_#181818] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm font-mono">
              <thead>
                <tr className="bg-zinc-100 border-b-[3px] border-ink text-xs uppercase text-zinc-600">
                  <th className="p-4">Hora</th>
                  <th className="p-4">Pet</th>
                  <th className="p-4">Tutor</th>
                  <th className="p-4">Serviço</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {appointments.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-zinc-400 text-xs">Nenhum agendamento para hoje.</td></tr>
                )}
                {appointments.map((a) => {
                  const st = STATUS_PT[a.status] ?? { label: a.status, cls: "bg-white" };
                  return (
                    <tr key={a.id} className="hover:bg-pink-50 transition-colors">
                      <td className="p-4 font-bold">{a.time}</td>
                      <td className="p-4">
                        <div className="font-bold text-pink-700">{a.pet?.name}</div>
                        <div className="text-xs text-zinc-500">{a.pet?.breed}</div>
                      </td>
                      <td className="p-4 text-xs">{a.pet?.client?.name ?? "—"}</td>
                      <td className="p-4 text-xs font-bold">{a.service?.name}</td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-0.5 border-2 border-ink text-[10px] font-bold ${st.cls}`}>{st.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
    </>
  );
}
