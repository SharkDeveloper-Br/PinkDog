"use client";
import { useEffect, useMemo, useState } from "react";
import type { Appointment } from "@/lib/types";
import { brWhatsapp, waLink } from "@/lib/config";
import { useMe } from "@/lib/useMe";
import DemoBar from "@/components/demo/DemoBar";
import LogoutButton from "@/components/LogoutButton";

// Ref: driver.html. Rotas montadas a partir dos agendamentos de hoje cujo tutor
// pediu Pet Táxi (tem endereço). Cada agendamento gera 1 coleta (manhã) e 1 entrega (tarde).
// shortcut: status da corrida fica só no navegador (localStorage). Precisa de tabela no banco para valer para a equipe toda.

type Shift = "MANHA" | "TARDE";
type RideStatus = "PENDING" | "ON_WAY" | "ON_BOARD" | "DELIVERED";

interface Ride {
  id: string;
  shift: Shift;
  stop: number;
  time: string;
  petName: string;
  petBreed: string;
  petInfo: string;
  notes: string;
  tutorName: string;
  tutorPhone: string;
  address: string;
  arrived: boolean; // coleta de pet que já está em atendimento
}

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Coleta ~45 min antes do horário; entrega estimada pela duração do serviço + 30 min
function shiftTime(hhmm: string, deltaMin: number) {
  const [h, m] = hhmm.split(":").map(Number);
  const t = Math.max(0, Math.min(23 * 60 + 59, h * 60 + m + deltaMin));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

function buildRides(aps: Appointment[]): Ride[] {
  const withAddr = aps.filter((a) => a.pet?.client?.address && !["CANCELLED", "NO_SHOW"].includes(a.status));
  const base = (a: Appointment) => ({
    petName: a.pet?.name ?? "Pet",
    petBreed: a.pet?.breed ?? "",
    petInfo: a.pet?.weight ? `${a.pet.weight}kg` : a.pet?.species === "CAT" ? "Felino" : "Canino",
    notes: a.pet?.alert || a.tutorNotes || "Sem observações.",
    tutorName: a.pet?.client?.name ?? "—",
    tutorPhone: a.pet?.client?.phone ?? "",
    address: a.pet?.client?.address ?? "",
  });
  const pick = withAddr.map((a) => ({ ...base(a), id: `${a.id}-P`, shift: "MANHA" as Shift, arrived: !["SCHEDULED", "WAITING"].includes(a.status), time: shiftTime(a.time, -45) }));
  const drop = withAddr.map((a) => ({ ...base(a), id: `${a.id}-D`, shift: "TARDE" as Shift, arrived: false, time: shiftTime(a.time, (a.service?.durationMin ?? 60) + 30) }));
  const number = (list: Omit<Ride, "stop">[]) =>
    list.sort((x, y) => x.time.localeCompare(y.time)).map((r, i) => ({ ...r, stop: i + 1 }));
  return [...number(pick), ...number(drop)];
}

const STORE_KEY = () => `pd-rides-${todayLocal()}`;

function readStore(): Record<string, RideStatus> {
  try { return JSON.parse(localStorage.getItem(STORE_KEY()) || "{}"); } catch { return {}; }
}
function writeStore(v: Record<string, RideStatus>) {
  try { localStorage.setItem(STORE_KEY(), JSON.stringify(v)); } catch { /* sem storage: segue só em memória */ }
}

function messageFor(r: Ride, s: RideStatus, shop: string) {
  if (s === "ON_WAY")
    return {
      title: "Aviso: Pet Táxi a Caminho!",
      text: r.shift === "MANHA"
        ? `Olá ${r.tutorName}! 🚐 O Pet Táxi da *${shop}* já está a caminho para buscar o(a) *${r.petName}*. Previsão: 10 a 15 minutos! Deixe a coleira/guia à mão.`
        : `Olá ${r.tutorName}! 🚐 O(a) *${r.petName}* já está a caminho de casa na van da *${shop}*. Previsão: 10 a 15 minutos!`,
    };
  if (s === "ON_BOARD")
    return {
      title: "Aviso: Pet a Bordo da Van",
      text: `Tudo certo, ${r.tutorName}! 🐾 O(a) *${r.petName}* está confortavelmente a bordo da nossa van climatizada. ${r.shift === "MANHA" ? `Estamos indo para a ${shop}!` : "Já já chegamos aí!"}`,
    };
  return r.shift === "MANHA"
    ? { title: `Aviso: Chegada na ${shop}`, text: `Boas notícias, ${r.tutorName}! 🎉 O(a) *${r.petName}* desembarcou com segurança na nossa unidade. A triagem já começou!` }
    : { title: "Aviso: Devolução Concluída", text: `Missão cumprida, ${r.tutorName}! ❤️ O(a) *${r.petName}* foi entregue em casa cheiroso(a) e feliz. Obrigado pela confiança na ${shop}!` };
}

export default function MotoristaPage() {
  const [aps, setAps] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shift, setShift] = useState<Shift>("MANHA");
  const [status, setStatus] = useState<Record<string, RideStatus>>({});
  const [wa, setWa] = useState<{ ride: Ride; title: string; text: string } | null>(null);
  const me = useMe();
  const shopName = me?.tenant?.name ?? "Petshop";
  const canSeeAdmin = me?.role !== "DRIVER";

  useEffect(() => {
    setStatus(readStore());
    if (new Date().getHours() >= 12) setShift("TARDE");
    fetch(`/api/appointments?date=${todayLocal()}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setAps)
      .catch(() => setError("Erro ao carregar rotas do dia"))
      .finally(() => setLoading(false));
  }, []);

  const rides = useMemo(() => buildRides(aps), [aps]);
  const list = rides.filter((r) => r.shift === shift);
  const st = (r: Ride): RideStatus => status[r.id] ?? (r.arrived ? "DELIVERED" : "PENDING");
  const doneCount = list.filter((r) => st(r) === "DELIVERED").length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;
  const pending = (s: Shift) => rides.filter((r) => r.shift === s && st(r) !== "DELIVERED").length;
  const onBoard = rides.filter((r) => st(r) === "ON_BOARD").length;

  function update(r: Ride, s: RideStatus) {
    const next = { ...status, [r.id]: s };
    setStatus(next);
    writeStore(next);
    if (r.tutorPhone) setWa({ ride: r, ...messageFor(r, s, shopName) });
  }

  const tab = (active: boolean) =>
    `p-3.5 border-[3px] border-ink shadow-[3px_3px_0px_#181818] font-mono font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-2 transition-colors touch-press ${
      active ? "bg-yellow-300 text-black" : "bg-white text-zinc-600 hover:bg-zinc-100"
    }`;

  return (
    <>
    <DemoBar />
    <main className="min-h-screen flex flex-col p-3 sm:p-6 pb-24 max-w-5xl mx-auto">
      {/* CABEÇALHO */}
      <header className="w-full mb-6 bg-white border-[3px] border-ink shadow-[5px_5px_0px_#181818] p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-yellow-400 border-[3px] border-ink flex items-center justify-center text-2xl" aria-hidden>🚐</div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold bg-ink text-white px-2 py-0.5">Rota de hoje</span>
              <span className="text-xs font-mono font-bold text-zinc-500">Pet Táxi {shopName}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-syne font-black tracking-tight">Rota do motorista</h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="px-2.5 py-1 bg-zinc-100 border-2 border-ink text-[11px] font-mono">
            <span className="text-zinc-400">A bordo:</span> <strong>{onBoard}</strong>
          </div>
          <div className="px-2.5 py-1 bg-zinc-100 border-2 border-ink text-[11px] font-mono">
            <span className="text-zinc-400">Paradas hoje:</span> <strong>{rides.length}</strong>
          </div>
          {canSeeAdmin ? (
            <a href="/admin" className="px-2.5 py-1 bg-white hover:bg-zinc-100 border-2 border-ink text-[11px] font-mono font-bold">Painel</a>
          ) : (
            <LogoutButton />
          )}
        </div>
      </header>

      {/* TURNOS */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button type="button" onClick={() => setShift("MANHA")} className={tab(shift === "MANHA")}>
                    <span>Manhã: coletas</span>
          <span className={`px-2 py-0.5 text-[10px] rounded-full ${shift === "MANHA" ? "bg-black text-white" : "bg-zinc-300 text-black"}`}>{pending("MANHA")} restantes</span>
        </button>
        <button type="button" onClick={() => setShift("TARDE")} className={tab(shift === "TARDE")}>
                    <span>Tarde: entregas</span>
          <span className={`px-2 py-0.5 text-[10px] rounded-full ${shift === "TARDE" ? "bg-black text-white" : "bg-zinc-300 text-black"}`}>{pending("TARDE")} restantes</span>
        </button>
      </div>

      {/* PROGRESSO */}
      <div className="bg-white border-[3px] border-ink shadow-[3px_3px_0px_#181818] p-4 mb-6">
        <div className="flex justify-between items-center text-xs font-mono mb-2 gap-2">
          <span className="font-bold uppercase text-zinc-700">Progresso das {shift === "MANHA" ? "coletas" : "entregas"}</span>
          <span className="font-bold">{doneCount} de {list.length} ({pct}%)</span>
        </div>
        <div className="w-full bg-zinc-200 h-3 border-2 border-ink overflow-hidden">
          <div className="bg-yellow-400 h-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {error && <div className="mb-4 border-2 border-red-600 bg-red-50 p-3 font-mono text-xs text-red-700 font-bold">{error}</div>}

      {/* ROTAS */}
      <section className="space-y-6">
        {loading ? (
          <div className="p-8 text-center font-mono text-white font-bold animate-pulse">Carregando rotas...</div>
        ) : list.length === 0 ? (
          <div className="p-8 bg-white border-[3px] border-dashed border-ink text-center font-mono text-sm text-zinc-500">
            Nenhuma {shift === "MANHA" ? "coleta" : "entrega"} de Pet Táxi para hoje.
          </div>
        ) : (
          list.map((r) => {
            const s = st(r);
            const done = s === "DELIVERED";
            const q = encodeURIComponent(r.address);
            return (
              <article key={r.id} className={`border-[3px] border-ink shadow-[5px_5px_0px_#181818] p-5 transition-opacity ${done ? "opacity-70 bg-zinc-100" : "bg-white"}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-black pb-3 mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 border-2 border-ink flex items-center justify-center font-mono font-bold text-sm ${done ? "bg-zinc-400 text-white" : "bg-black text-yellow-300"}`}>
                      #{String(r.stop).padStart(2, "0")}
                    </span>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase text-zinc-400">Horário estimado</span>
                      <div className="text-base font-mono font-bold">{r.time}</div>
                    </div>
                  </div>
                  {done ? (
                    <span className="px-3 py-1 bg-green-200 text-green-950 font-mono font-bold text-xs border-2 border-ink">Concluído</span>
                  ) : s === "ON_BOARD" ? (
                    <span className="px-3 py-1 bg-purple-200 text-purple-950 font-mono font-bold text-xs border-2 border-ink animate-pulse">Pet a bordo</span>
                  ) : s === "ON_WAY" ? (
                    <span className="px-3 py-1 bg-sky-200 text-sky-950 font-mono font-bold text-xs border-2 border-ink">Van a caminho</span>
                  ) : (
                    <span className="px-3 py-1 bg-zinc-200 text-zinc-700 font-mono font-bold text-xs border-2 border-ink">Aguardando saída</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="p-3 bg-pink-50 border-2 border-ink">
                    <span className="text-[10px] font-mono font-bold text-pink-700 uppercase">Pet</span>
                    <div className="text-xl font-syne font-black text-pink-950 mt-0.5">{r.petName}</div>
                    <div className="text-xs font-mono text-pink-800">{r.petBreed} • {r.petInfo}</div>
                    <div className="mt-2 text-[11px] font-mono text-zinc-600 bg-white p-2 border border-pink-200">
                      <strong>Alerta:</strong> {r.notes}
                    </div>
                  </div>
                  <div className="p-3 bg-zinc-50 border-2 border-ink flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">Tutor responsável</span>
                      <div className="text-base font-bold mt-0.5">{r.tutorName}</div>
                      <div className="text-xs font-mono text-zinc-600">{r.tutorPhone || "Sem telefone"}</div>
                    </div>
                    {r.tutorPhone && (
                      <div className="mt-3 flex gap-2">
                        <a href={`tel:${r.tutorPhone.replace(/\D/g, "")}`} className="flex-1 py-1.5 bg-white border-2 border-ink text-center text-xs font-mono font-bold hover:bg-zinc-100 touch-press">Ligar</a>
                        <a
                          href={waLink(brWhatsapp(r.tutorPhone), `Olá ${r.tutorName}, aqui é o motorista da ${shopName} sobre o transporte do(a) ${r.petName}.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-1.5 bg-green-200 text-green-950 border-2 border-ink text-center text-xs font-mono font-bold hover:bg-green-300 touch-press"
                        >
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 bg-yellow-50 border-2 border-ink mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-mono font-bold text-yellow-800 uppercase">{r.shift === "MANHA" ? "Buscar em" : "Entregar em"}</span>
                    <div className="text-sm font-mono font-bold mt-0.5 break-words">{r.address}</div>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none px-3.5 py-2.5 bg-white border-2 border-ink font-mono font-bold text-xs text-center hover:bg-zinc-100 touch-press">Google Maps</a>
                    <a href={`https://waze.com/ul?q=${q}&navigate=yes`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none px-3.5 py-2.5 bg-sky-400 border-2 border-ink font-mono font-bold text-xs text-center hover:bg-sky-500 touch-press">Waze</a>
                  </div>
                </div>

                <div className="border-t-2 border-black pt-4">
                  <span className="block text-[10px] font-mono font-bold uppercase text-zinc-400 mb-2">Atualizar status da viagem (avisa o tutor)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button type="button" onClick={() => update(r, "ON_WAY")} className={`py-2.5 px-3 font-mono font-bold text-xs border-2 border-ink touch-press ${s === "ON_WAY" ? "bg-sky-500 text-white ring-2 ring-black" : "bg-white hover:bg-sky-100"}`}>
                      1. A caminho
                    </button>
                    <button type="button" onClick={() => update(r, "ON_BOARD")} className={`py-2.5 px-3 font-mono font-bold text-xs border-2 border-ink touch-press ${s === "ON_BOARD" ? "bg-purple-600 text-white ring-2 ring-black" : "bg-white hover:bg-purple-100"}`}>
                      2. Pet a bordo
                    </button>
                    <button type="button" onClick={() => update(r, "DELIVERED")} className={`py-2.5 px-3 font-mono font-bold text-xs border-2 border-ink touch-press ${done ? "bg-yellow-300" : "bg-white hover:bg-zinc-100"}`}>
                      3. {r.shift === "MANHA" ? "Entregue na unidade" : "Devolvido ao tutor"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* MODAL WHATSAPP */}
      {wa && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={() => setWa(null)}>
          <div className="bg-white border-[3px] border-ink shadow-[5px_5px_0px_#181818] w-full max-w-md p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setWa(null)} className="absolute top-4 right-4 w-8 h-8 bg-zinc-200 border-[3px] border-ink font-bold flex items-center justify-center hover:bg-black hover:text-white" aria-label="Fechar">✕</button>
            <div className="flex items-center gap-2 text-green-700 font-mono text-xs font-bold mb-2">Notificação ao tutor</div>
            <h3 className="text-xl font-syne font-black mb-1">{wa.title}</h3>
            <p className="text-xs font-mono text-zinc-500 mb-4">Para: {wa.ride.tutorName} • {wa.ride.tutorPhone}</p>
            <div className="p-3 bg-zinc-50 border-2 border-ink font-mono text-xs mb-4 leading-relaxed">&ldquo;{wa.text}&rdquo;</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setWa(null)} className="flex-1 py-3 bg-zinc-200 border-[3px] border-ink font-mono font-bold text-xs">Pular</button>
              <a
                href={waLink(brWhatsapp(wa.ride.tutorPhone), wa.text)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(() => setWa(null), 300)}
                className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white border-[3px] border-ink font-mono font-bold text-xs flex items-center justify-center"
              >
                Enviar no WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
    </>
  );
}
