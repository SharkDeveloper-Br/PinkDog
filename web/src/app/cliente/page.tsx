"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BookingModal from "./BookingModal";
import { CLINIC_WHATSAPP, waLink } from "@/lib/config";
import DemoBar from "@/components/demo/DemoBar";

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  preferredSector?: string | null;
}

interface AppointmentService {
  id: string;
  name: string;
  category?: string;
}

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: string;
  tutorNotes?: string | null;
  pet: { id: string; name: string };
  service: AppointmentService;
}

interface MeData {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  role: string;
  pets: Pet[];
  tenant?: { name: string; isDemo: boolean } | null;
}

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: "Agendado",
  WAITING: "Na recepção",
  IN_PROGRESS: "Em execução",
  FINISHING: "Acabamento",
  READY: "Pronto p/ retirada",
  COMPLETED: "Finalizado",
  CANCELLED: "Cancelado",
  NO_SHOW: "Não compareceu",
};

const CLOSED = ["COMPLETED", "CANCELLED", "NO_SHOW"];
const isVetCategory = (c?: string) => !!c && ["VET_CONSULT", "VACCINE", "SURGERY", "CHECKUP"].includes(c);

// Etapas do rastreador (ref: tutor.html) mapeadas nos status reais do agendamento
function buildStages(ap: Appointment) {
  const vet = isVetCategory(ap.service.category);
  return [
    { title: "Check-in & Triagem", desc: "Recepção, peso e temperatura.", icon: "🩺", banner: "Check-in & triagem", bg: "bg-emerald-100", text: "text-emerald-950" },
    vet
      ? { title: "Na Consulta", desc: "Avaliação clínica com a equipe veterinária.", icon: "👩‍⚕️", banner: "Na consulta clínica", bg: "bg-sky-100", text: "text-sky-950" }
      : { title: "Em Banho Relaxante", desc: "Banheira aquecida com shampoo hipoalergênico.", icon: "🛁", banner: "Em banho & hidratação", bg: "bg-pink-100", text: "text-pink-950" },
    vet
      ? { title: "Procedimento & Prescrição", desc: "Vacina, exames ou receita.", icon: "💉", banner: "Procedimento final", bg: "bg-amber-100", text: "text-amber-950" }
      : { title: "Na Secagem & Tosa", desc: "Secador silencioso e escovação dos subpelos.", icon: "💨", banner: "Na secagem & escovação", bg: "bg-amber-100", text: "text-amber-950" },
    { title: "Pronto para Retirar", desc: "Liberado para voltar ao lar.", icon: "🎉", banner: "Pronto para retirada!", bg: "bg-emerald-300", text: "text-black" },
  ];
}

function stageIndex(status: string) {
  if (status === "SCHEDULED") return -1; // ainda não chegou
  if (status === "IN_PROGRESS") return 1;
  if (status === "FINISHING") return 2;
  if (status === "READY" || status === "COMPLETED") return 3;
  return 0; // WAITING
}

// Data no fuso local (agendamentos são salvos à meia-noite local)
const dayKey = (d: string | Date) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
const speciesEmoji = (s: string) => (s === "CAT" ? "🐈" : s === "DOG" ? "🐕" : "🐾");
const speciesLabel = (s: string) => (s === "DOG" ? "Cachorro" : s === "CAT" ? "Gato" : "Outro");

export default function ClienteDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<MeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [petId, setPetId] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  async function fetchUser() {
    try {
      const r = await fetch("/api/me");
      if (!r.ok) throw new Error("Unauthorized");
      const data = await r.json();
      if (data.role !== "CLIENT") {
        router.push("/login");
        return;
      }
      setUser(data);
      return data as MeData;
    } catch {
      router.push("/login");
    }
  }

  const fetchAppointments = useCallback(async (pets: Pet[], silent = false) => {
    if (!pets.length) {
      setAppointments([]);
      return;
    }
    if (!silent) setLoadingAppointments(true);
    try {
      const lists = await Promise.all(
        pets.map((pet) => fetch(`/api/appointments?petId=${pet.id}`).then((r) => (r.ok ? r.json() : [])))
      );
      const all: Appointment[] = lists.flat();
      all.sort((a, b) => {
        const da = dayKey(a.date);
        const db = dayKey(b.date);
        if (da !== db) return da.localeCompare(db);
        return a.time.localeCompare(b.time);
      });
      setAppointments(all);
      setUpdatedAt(new Date());
    } catch (e) {
      console.error("Erro ao buscar agendamentos:", e);
    } finally {
      if (!silent) setLoadingAppointments(false);
    }
  }, []);

  useEffect(() => {
    fetchUser().then((data) => {
      if (data?.pets) {
        setPetId(data.pets[0]?.id || "");
        fetchAppointments(data.pets);
      }
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Atualização "ao vivo": recarrega o status a cada 30s
  useEffect(() => {
    if (!user?.pets?.length) return;
    const t = setInterval(() => fetchAppointments(user.pets, true), 30000);
    return () => clearInterval(t);
  }, [user, fetchAppointments]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-white">
        <div className="font-mono text-xs font-bold animate-pulse">Carregando painel...</div>
      </main>
    );
  }

  if (!user) return null;

  const pet = user.pets.find((p) => p.id === petId) || user.pets[0];
  const todayKey = dayKey(new Date());
  const petAps = appointments.filter((a) => a.pet.id === pet?.id);

  // Atendimento ativo = de hoje e ainda aberto; READY também conta
  const active = petAps.find((a) => dayKey(a.date) === todayKey && !CLOSED.includes(a.status))
    || petAps.find((a) => dayKey(a.date) === todayKey && a.status === "COMPLETED");

  const upcoming = appointments.filter((a) => dayKey(a.date) >= todayKey && !CLOSED.includes(a.status) && a.id !== active?.id);
  const past = appointments
    .filter((a) => (dayKey(a.date) < todayKey || CLOSED.includes(a.status)) && a.id !== active?.id)
    .reverse();

  const stages = active ? buildStages(active) : [];
  const current = active ? stageIndex(active.status) : 0;
  const allDone = active?.status === "COMPLETED";
  const waitingArrival = current === -1;
  const stage = waitingArrival
    ? { icon: "📅", banner: `Agendado hoje às ${active?.time}`, bg: "bg-yellow-100", text: "text-yellow-950" }
    : stages[current];
  const live = !!active && !allDone && !waitingArrival;

  const minutesAgo = updatedAt ? Math.max(0, Math.round((Date.now() - updatedAt.getTime()) / 60000)) : null;

  return (
    <>
    {user.tenant?.isDemo && <DemoBar always />}
    <main className="min-h-screen flex flex-col items-center p-3 sm:p-6 pb-20 text-ink">
      <div className="w-full max-w-md flex flex-col gap-4">
        {/* TOPO DO TUTOR */}
        <header className="bg-white border-[3px] border-ink shadow-brutal p-3.5 flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-pink-400 border-2 border-ink flex items-center justify-center font-syne font-black text-white text-base shrink-0">
              {(user.tenant?.name ?? "Petshop").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-mono font-bold tracking-wider text-zinc-500 uppercase">Área do tutor</div>
              <div className="text-xs font-syne font-black leading-tight">{(user.tenant?.name ?? "Petshop")}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {live ? (
              <span className="flex items-center gap-1.5 px-2 py-1 bg-emerald-100 border-2 border-ink text-[10px] font-mono font-bold text-emerald-900">
                <span className="w-2 h-2 rounded-full bg-emerald-500 live-dot" />
                Ao vivo
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleLogout}
              className="px-2 py-1 bg-zinc-100 hover:bg-zinc-200 border-2 border-ink text-[10px] font-mono font-bold touch-press"
            >
              Sair
            </button>
          </div>
        </header>

        {/* SELETOR DE PET (se mais de um) */}
        {user.pets.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {user.pets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPetId(p.id)}
                className={`px-3 py-1.5 border-2 border-ink font-mono text-[11px] font-bold whitespace-nowrap touch-press ${
                  p.id === pet?.id ? "bg-ink text-white" : "bg-white hover:bg-zinc-100"
                }`}
              >
                {speciesEmoji(p.species)} {p.name}
              </button>
            ))}
          </div>
        )}

        {/* CARD DO PACIENTE */}
        {pet ? (
          <section className="bg-white border-[3px] border-ink shadow-brutal p-4 relative overflow-hidden">
            <div aria-hidden className="absolute -right-4 -bottom-4 text-7xl font-syne font-black opacity-5 pointer-events-none select-none">
              {pet.name}
            </div>
            <div className="flex justify-between items-start mb-3 gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 bg-yellow-200 border-2 border-ink flex items-center justify-center text-3xl shrink-0">
                  {speciesEmoji(pet.species)}
                </div>
                <div className="min-w-0">
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 border-2 border-ink ${
                    pet.preferredSector === "VET" ? "bg-sky-100 text-sky-900" : "bg-pink-100 text-pink-800"
                  }`}>
                    Ala: {pet.preferredSector === "VET" ? "Clínica vet" : "Spa & estética"}
                  </span>
                  <h1 className="text-xl font-syne font-black leading-tight mt-0.5 break-words">{pet.name}</h1>
                  <p className="text-xs font-mono text-zinc-600 truncate">{pet.breed} • {speciesLabel(pet.species)}</p>
                </div>
              </div>
              {active && (
                <div className="text-right shrink-0">
                  <span className="text-[9px] font-mono text-zinc-400 block uppercase">Comanda</span>
                  <span className="text-xs font-mono font-bold">#{active.id.slice(0, 4).toUpperCase()}</span>
                </div>
              )}
            </div>
            <div className="p-2.5 bg-zinc-50 border-2 border-ink flex justify-between items-center text-xs font-mono gap-2">
              <div className="min-w-0">
                <span className="text-[10px] text-zinc-400 uppercase block font-bold">Tutor</span>
                <span className="font-bold text-zinc-900 truncate block">{user.name}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-400 uppercase block font-bold">{active ? "Chegada" : "Telefone"}</span>
                <span className="font-bold text-zinc-900">{active ? `Hoje às ${active.time}` : user.phone}</span>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-white border-[3px] border-ink shadow-brutal p-5 text-center font-mono text-xs">
            <p className="mb-3 text-zinc-600">Nenhum pet cadastrado ainda.</p>
            <a href="/cadastro" className="inline-block px-4 py-2 bg-pink-400 border-2 border-ink font-bold shadow-brutal-sm touch-press">
              Cadastrar pet
            </a>
          </section>
        )}

        {/* 01: STATUS AO VIVO */}
        {pet && (
          <section className="bg-white border-[3px] border-ink shadow-brutal p-4">
            <div className="flex justify-between items-center mb-3 gap-2">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 bg-ink text-white flex items-center justify-center font-mono font-bold text-[10px]">1</span>
                <h2 className="text-sm font-syne font-black uppercase tracking-tight">Status do atendimento</h2>
              </div>
              {minutesAgo !== null && (
                <span className="text-[10px] font-mono text-zinc-500 whitespace-nowrap">
                  {minutesAgo === 0 ? "Atualizado agora" : `Atualizado há ${minutesAgo} min`}
                </span>
              )}
            </div>

            {!active ? (
              <div className="p-4 bg-zinc-50 border-2 border-dashed border-ink text-center font-mono text-xs text-zinc-600">
                {pet.name} não está em atendimento hoje.
                <button type="button" onClick={() => setIsModalOpen(true)} className="block mx-auto mt-2 font-bold text-pink-600 underline">
                  Agendar um horário →
                </button>
              </div>
            ) : (
              <>
                <div className={`p-3 border-2 border-ink mb-4 flex items-center justify-between gap-2 ${allDone ? "bg-emerald-300" : stage.bg}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl" aria-hidden>{stage.icon}</span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono font-bold uppercase opacity-70">
                        {waitingArrival ? "Aguardando chegada" : `Etapa ${current + 1} de ${stages.length}${allDone ? " (Concluído)" : ""}`}
                      </div>
                      <div className={`text-base font-syne font-black ${stage.text}`}>
                        {allDone ? "Atendimento finalizado" : stage.banner}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-white px-2 py-1 border-2 border-ink whitespace-nowrap">
                    {active.service.name.split(" ")[0]}
                  </span>
                </div>

                <ol className="space-y-3 font-mono text-xs relative pl-2">
                  <div aria-hidden className="absolute left-[19px] top-3 bottom-3 w-1 bg-zinc-200" />
                  {stages.map((s, i) => {
                    const done = i < current || allDone;
                    const now = i === current && !allDone;
                    return (
                      <li key={s.title} className={`flex items-center gap-3 relative z-10 ${!done && !now ? "opacity-50" : ""}`}>
                        <div className={`w-7 h-7 rounded-full font-bold flex items-center justify-center border-2 border-ink text-xs shrink-0 ${
                          done ? "bg-emerald-500 text-white" : now ? "bg-pink-500 text-white" : "bg-zinc-200 text-zinc-600"
                        }`}>
                          {done ? "✓" : now ? <span className="live-dot">●</span> : i + 1}
                        </div>
                        <div className={`flex-1 p-2.5 border-2 ${now ? "bg-pink-50 border-pink-500" : "bg-zinc-50 border-ink"}`}>
                          <div className="flex justify-between items-center gap-2">
                            <span className={now ? "font-black text-pink-950" : "font-bold text-zinc-900"}>{s.title}</span>
                            {now ? (
                              <span className="text-[10px] bg-pink-200 px-1.5 py-0.5 font-bold text-pink-900 rounded">Em andamento</span>
                            ) : (
                              <span className="text-[10px] text-zinc-400">{done ? "Concluído" : i === stages.length - 1 ? "Final" : "Aguardando"}</span>
                            )}
                          </div>
                          <p className={`text-[11px] mt-0.5 ${now ? "text-pink-800" : "text-zinc-500"}`}>{s.desc}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </section>
        )}

        {/* 02: AGENDAMENTOS */}
        <section className="bg-white border-[3px] border-ink shadow-brutal p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-sky-400 text-black border-2 border-ink flex items-center justify-center font-mono font-bold text-[10px]">2</span>
              <h2 className="text-sm font-syne font-black uppercase tracking-tight">Meus agendamentos</h2>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-sky-100 text-sky-900 border-2 border-ink">
              {upcoming.length} PRÓXIMO(S)
            </span>
          </div>

          {loadingAppointments ? (
            <div className="text-xs font-mono text-zinc-500 p-4 text-center animate-pulse">Carregando...</div>
          ) : (
            <div className="space-y-2.5 font-mono text-xs">
              {upcoming.length === 0 && (
                <div className="p-3 bg-zinc-50 border-2 border-dashed border-ink text-center text-zinc-500">
                  Nenhum agendamento futuro.
                </div>
              )}
              {upcoming.map((ap) => (
                <div key={ap.id} className="p-3 bg-zinc-50 border-2 border-ink flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-zinc-900">{ap.service.name}</span>
                      <span className="text-[9px] px-1 bg-emerald-200 text-emerald-950 font-bold rounded uppercase">
                        {STATUS_LABELS[ap.status] || ap.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-0.5 truncate">
                      {ap.pet.name}{ap.tutorNotes ? ` • "${ap.tutorNotes}"` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-zinc-400 block uppercase">
                      {new Date(ap.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                    </span>
                    <span className="font-bold text-zinc-800">{ap.time}</span>
                  </div>
                </div>
              ))}

              {past.length > 0 && (
                <details className="pt-1">
                  <summary className="cursor-pointer text-[10px] font-bold text-zinc-500 uppercase py-1">
                    // Histórico ({past.length})
                  </summary>
                  <div className="space-y-2 mt-2">
                    {past.slice(0, 8).map((ap) => (
                      <div key={ap.id} className="p-2.5 bg-zinc-50 border-2 border-ink opacity-70 flex justify-between gap-2">
                        <span className="font-bold truncate">{ap.service.name} • {ap.pet.name}</span>
                        <span className="text-[10px] text-zinc-500 whitespace-nowrap">
                          {new Date(ap.date).toLocaleDateString("pt-BR")} —{STATUS_LABELS[ap.status] || ap.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}
        </section>

        {/* 03: SOLICITAÇÃO RÁPIDA */}
        <section className="bg-white border-[3px] border-ink shadow-brutal p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 bg-yellow-300 text-black border-2 border-ink flex items-center justify-center font-mono font-bold text-[10px]">3</span>
            <h2 className="text-sm font-syne font-black uppercase tracking-tight">Solicitação rápida</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            {CLINIC_WHATSAPP ? (
              <a
                href={waLink(CLINIC_WHATSAPP, `Olá! Sou ${user.name}, tutor(a) de ${pet?.name ?? "meu pet"}. Gostaria de solicitar o Pet Táxi.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-yellow-300 hover:bg-yellow-400 border-2 border-ink shadow-brutal-sm flex flex-col items-start text-left touch-press transition-colors"
              >
                <span className="text-2xl mb-1" aria-hidden>🚐</span>
                <span className="text-xs font-black uppercase leading-tight">Solicitar Pet Táxi</span>
                <span className="text-[10px] text-zinc-700 mt-0.5">Buscar ou levar em casa</span>
              </a>
            ) : (
              <a
                href="/cadastro"
                className="p-3.5 bg-white border-2 border-ink flex flex-col items-start text-left touch-press transition-colors"
              >
                <span className="text-2xl mb-1" aria-hidden>🐾</span>
                <span className="text-xs font-black uppercase leading-tight">Cadastrar novo pet</span>
                <span className="text-[10px] text-zinc-700 mt-0.5">Ficha de pet & tutor</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={!user.pets.length}
              className="p-3.5 bg-pink-400 hover:bg-pink-500 disabled:opacity-50 border-2 border-ink shadow-brutal-sm flex flex-col items-start text-left touch-press transition-colors"
            >
              <span className="text-2xl mb-1" aria-hidden>📅</span>
              <span className="text-xs font-black uppercase leading-tight">Agendar spa / vet</span>
              <span className="text-[10px] mt-0.5">Vagas em tempo real</span>
            </button>
          </div>

          {CLINIC_WHATSAPP && (
            <a
              href={waLink(CLINIC_WHATSAPP, `Olá, estou acompanhando o(a) ${pet?.name ?? "meu pet"} pelo painel e gostaria de falar com a recepção!`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 w-full py-3 bg-zinc-100 hover:bg-zinc-200 border-2 border-ink flex items-center justify-center gap-2 font-mono text-xs font-bold text-zinc-800 touch-press transition-colors"
            >
              <span aria-hidden>💬</span> Falar com a recepção no WhatsApp
            </a>
          )}
        </section>

        <footer className="text-center text-xs text-white py-3">
          {(user.tenant?.name ?? "Petshop")} · área do tutor<br />
          <a href="/demo" className="underline underline-offset-4">Ver o site do petshop</a>
        </footer>
      </div>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        pets={user.pets}
        onSuccess={() => fetchAppointments(user.pets)}
      />
    </main>
    </>
  );
}
