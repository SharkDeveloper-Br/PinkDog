"use client";
import { useCallback, useEffect, useState } from "react";
import type { Appointment } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { brWhatsapp, waLink } from "@/lib/config";
import { useMe } from "@/lib/useMe";
import DemoBar from "@/components/demo/DemoBar";

type Filter = "all" | "banho" | "clinica";
type ViewMode = "list" | "kanban";

// Pipeline real: índice da etapa <-> status do agendamento
const STEP_STATUS = ["WAITING", "IN_PROGRESS", "FINISHING", "READY"] as const;
const SPA_STEPS = ["Check-in / Recepção", "Na Banheira (Lavagem)", "Secagem & Tosa", "Pronto para Retirada"];
const VET_STEPS = ["Triagem / Peso & Temp", "Consulta Clínica", "Procedimento / Vacina", "Prescrição & Liberação"];

const isVet = (a: Appointment) =>
  ["VET_CONSULT", "VACCINE", "SURGERY", "CHECKUP"].includes(a.service?.category ?? "");
const typeOf = (a: Appointment): Exclude<Filter, "all"> => (isVet(a) ? "clinica" : "banho");
const stepsOf = (a: Appointment) => (isVet(a) ? VET_STEPS : SPA_STEPS);

function stepOf(status: string) {
  if (status === "IN_PROGRESS") return 1;
  if (status === "FINISHING") return 2;
  if (status === "READY" || status === "COMPLETED") return 3;
  return 0;
}

const emojiOf = (a: Appointment) => (a.pet?.species === "CAT" ? "🐈" : isVet(a) ? "🐾" : "🐕");
const avatarBg = (a: Appointment) => (isVet(a) ? "bg-sky-100" : "bg-amber-100");

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const COLUMNS = [
  { title: "1. Espera / triagem", foot: "Aguardando Início", wrap: "bg-paper", title_c: "", dot: "bg-ink", count: "bg-paper-dark" },
  { title: "2. Em execução", foot: "Banheira / Consultório", wrap: "bg-amber-50/70", title_c: "text-retro-gold", dot: "bg-retro-gold animate-pulse", count: "bg-amber-200" },
  { title: "3. Acabamento", foot: "Secagem & Tosa", wrap: "bg-paper", title_c: "text-retro-cyan", dot: "bg-retro-cyan", count: "bg-paper-dark" },
  { title: "4. Pronto para saída", foot: "Tutor Notificado", wrap: "bg-emerald-50/60", title_c: "text-emerald-800", dot: "bg-emerald-600", count: "bg-emerald-200" },
];

export default function StaffPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<ViewMode>("list");
  const [clock, setClock] = useState("");
  const [noteFor, setNoteFor] = useState<Appointment | null>(null);
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const { toast, show } = useToast();
  const me = useMe();
  const shopName = me?.tenant?.name ?? "Petshop";

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/appointments?date=${todayLocal()}`);
      if (!r.ok) throw new Error();
      const data: Appointment[] = await r.json();
      setAppointments(data.filter((a) => a.status !== "CANCELLED" && a.status !== "NO_SHOW"));
      setError("");
    } catch {
      setError("Erro ao carregar agendamentos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const tick = () => setClock(new Date().toLocaleTimeString("pt-BR"));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [load]);

  async function patch(id: string, body: Record<string, unknown>) {
    setBusy(id);
    try {
      const res = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      if (!res.ok) throw new Error();
      await load();
      return true;
    } catch {
      show("Erro ao salvar. Tente de novo.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function setStep(a: Appointment, idx: number) {
    if (stepOf(a.status) === idx && a.status !== "SCHEDULED") return;
    const ok = await patch(a.id, { status: STEP_STATUS[idx], currentStep: idx });
    if (!ok) return;
    const steps = stepsOf(a);
    show(idx === 3 ? `✨ ${a.pet?.name} pronto para retirada!` : `Etapa de ${a.pet?.name}: ${steps[idx]}`);
  }

  function advance(a: Appointment) {
    const s = stepOf(a.status);
    if (a.status === "SCHEDULED") return setStep(a, 0);
    if (s < 3) return setStep(a, s + 1);
  }

  async function finish(a: Appointment) {
    if (await patch(a.id, { status: "COMPLETED", currentStep: 3 })) show(`${a.pet?.name} liberado. Atendimento finalizado.`);
  }

  function whatsapp(a: Appointment) {
    const tutor = a.pet?.client;
    if (!tutor?.phone) return show("Tutor sem telefone cadastrado.");
    const msg = `Olá, ${tutor.name}! 🌸 Aqui é da ${shopName}. O procedimento do(a) ${a.pet?.name} foi finalizado com muito carinho e já está pronto para retirada! 🐾`;
    window.open(waLink(brWhatsapp(tutor.phone), msg), "_blank", "noopener");
    show(`WhatsApp aberto para ${tutor.name}.`);
  }

  function openNote(a: Appointment) {
    setNoteFor(a);
    setNoteText(a.notes || "");
  }

  async function saveNote() {
    if (!noteFor) return;
    const a = noteFor;
    if (await patch(a.id, { notes: noteText })) {
      setNoteFor(null);
      show(`Nota de ${a.pet?.name} salva.`);
    }
  }

  const counts = {
    all: appointments.length,
    banho: appointments.filter((a) => typeOf(a) === "banho").length,
    clinica: appointments.filter((a) => typeOf(a) === "clinica").length,
  };
  const filtered = appointments.filter((a) => filter === "all" || typeOf(a) === filter);
  const inProgress = appointments.filter((a) => a.status === "IN_PROGRESS").length;
  const ready = appointments.filter((a) => a.status === "READY").length;

  const segBtn = (active: boolean) =>
    `px-2.5 py-1 transition flex items-center gap-1.5 ${active ? "font-bold bg-ink text-white" : "text-ink hover:bg-paper-dark"}`;

  return (
    <div className="min-h-screen pb-16">
      <DemoBar />
      {/* HUD DE TURNO */}
      <header className="border-b-2 border-ink bg-paper/95 backdrop-blur sticky top-0 z-40 px-4 py-2 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="hidden items-center justify-center" aria-hidden>🌸</div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{shopName} · equipe</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 live-dot" />
              </div>
              <div className="text-[10px] text-ink/70">Turno de hoje</div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 bg-paper-dark border border-ink px-3 py-1 text-[11px]">
            <span>Em execução: <strong>{inProgress}</strong></span>
            <span className="text-ink/30">|</span>
            <span>Prontos: <strong>{ready}</strong></span>
            <span className="text-ink/30">|</span>
            <span className="tabular-nums">{clock}</span>
          </div>

          <nav className="flex items-center gap-2">
            <a href="/admin" className="border border-ink bg-paper hover:bg-paper-dark px-3 py-1 text-[11px] shadow-brutal-sm">Painel</a>
            <a href="/demo" className="border border-ink bg-paper hover:bg-paper-dark px-3 py-1 text-[11px] shadow-brutal-sm">Site</a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        {/* SUBHEADER + FILTROS */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white rounded-md p-5">
          <div>
            <div className="font-mono text-xs text-pink-pop font-bold uppercase tracking-widest">Hoje</div>
            <h1 className="font-title text-3xl sm:text-4xl">Fluxo de atendimento do dia</h1>
            <p className="font-hand text-base text-ink/80 mt-1">
              Acompanhe os pets agendados e avance as etapas até a liberação final para o tutor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="border-2 border-ink bg-paper p-1 flex gap-1 font-mono text-xs shadow-brutal-sm">
              <button type="button" onClick={() => setFilter("all")} className={segBtn(filter === "all")}>Todos ({counts.all})</button>
              <button type="button" onClick={() => setFilter("banho")} className={segBtn(filter === "banho")}>Banho &amp; spa ({counts.banho})</button>
              <button type="button" onClick={() => setFilter("clinica")} className={segBtn(filter === "clinica")}>Clínica ({counts.clinica})</button>
            </div>
            <div className="border-2 border-ink bg-paper p-1 flex gap-1 font-mono text-xs shadow-brutal-sm">
              <button type="button" onClick={() => setView("list")} className={segBtn(view === "list")}>Lista</button>
              <button type="button" onClick={() => setView("kanban")} className={segBtn(view === "kanban")}>Kanban</button>
            </div>
          </div>
        </div>

        {error && (
          <div className="border-2 border-red-600 bg-red-50 p-3 font-mono text-xs text-red-700 font-bold">{error}</div>
        )}

        {loading ? (
          <div className="p-8 text-center text-white font-bold animate-pulse">Carregando agenda...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-ink bg-white text-center font-mono text-sm text-ink/60">
            Nenhum pet agendado para hoje{filter !== "all" ? " neste filtro" : ""}.
          </div>
        ) : view === "list" ? (
          /* VISÃO LISTA */
          <div className="space-y-4">
            {filtered.map((a) => {
              const steps = stepsOf(a);
              const cur = stepOf(a.status);
              const done = cur === 3;
              const pct = Math.round((cur / (steps.length - 1)) * 100);
              const vet = isVet(a);
              return (
                <article
                  key={a.id}
                  className={`border-2 p-4 sm:p-5 shadow-brutal transition-colors ${done ? "bg-emerald-50/80 border-emerald-900" : "bg-paper border-ink"} ${busy === a.id ? "opacity-60" : ""}`}
                >
                  <div className="flex flex-wrap items-center justify-between border-b-2 border-ink pb-3 mb-4 gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="bg-ink text-paper font-mono text-xs font-bold px-2.5 py-0.5">Previsto: {a.time}</span>
                      <span className={`font-mono text-xs font-bold ${vet ? "text-retro-cyan" : "text-pink-pop"}`}>
                        // {a.service?.name}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 border border-ink font-mono text-xs font-bold ${done ? "bg-emerald-600 text-white" : "bg-paper-dark"}`}>
                      {a.status === "COMPLETED" ? "✓ Liberado" : done ? "✓ Pronto" : `Etapa ${cur + 1}/${steps.length}`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    {/* Identidade */}
                    <div className="lg:col-span-4 flex items-start gap-3">
                      <div className={`w-14 h-14 border-2 border-ink ${avatarBg(a)} flex items-center justify-center text-3xl shadow-brutal-sm shrink-0`} aria-hidden>
                        {emojiOf(a)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <h3 className="font-title text-3xl leading-none">{a.pet?.name}</h3>
                          {a.pet?.weight ? <span className="font-mono text-xs text-ink/60">{a.pet.weight}kg</span> : null}
                        </div>
                        <div className="font-mono text-xs text-ink/80 mt-0.5">{a.pet?.breed}</div>
                        <div className="font-mono text-[11px] text-ink/60 mt-1">Tutor: <strong>{a.pet?.client?.name ?? "—"}</strong></div>
                        {a.pet?.alert && (
                          <div className="mt-2 text-[11px] font-mono text-red-600 font-semibold">⚠️ {a.pet.alert}</div>
                        )}
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex justify-between items-center font-mono text-[11px]">
                        <span className="font-bold uppercase">Etapas</span>
                        <span className="font-bold text-pink-pop">{pct}% concluído</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {steps.map((st, idx) => {
                          const cls =
                            idx === cur ? "bg-pink-pop text-white border-ink font-bold shadow-brutal-sm"
                            : idx < cur ? "bg-ink text-paper border-ink font-semibold"
                            : "bg-paper-dark text-ink/60 border-ink/40 hover:border-ink";
                          return (
                            <button
                              key={st}
                              type="button"
                              disabled={busy === a.id}
                              onClick={() => setStep(a, idx)}
                              title="Mudar para esta etapa"
                              className={`border text-left p-1.5 transition text-[10px] font-mono flex flex-col justify-between h-14 leading-tight ${cls}`}
                            >
                              <span className="text-[9px] opacity-70">{idx + 1}.</span>
                              <span className="line-clamp-2">{st}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="pt-2 flex items-center justify-between font-mono text-[11px] text-ink/80 gap-2">
                        <div className="truncate">
                          <span className="text-pink-pop font-bold">Obs:</span> {a.notes || a.tutorNotes || "Nenhuma observação."}
                        </div>
                        <button type="button" onClick={() => openNote(a)} className="text-xs underline font-bold hover:text-pink-pop shrink-0">
                          Editar Nota
                        </button>
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="lg:col-span-3 flex flex-col gap-2 justify-center">
                      {!done ? (
                        <button
                          type="button"
                          disabled={busy === a.id}
                          onClick={() => advance(a)}
                          className="w-full bg-pink-pop hover:bg-ink text-white font-mono text-xs font-bold py-2.5 px-3 border-2 border-ink shadow-brutal hover:shadow-none transition flex items-center justify-center gap-2 uppercase"
                        >
                          {a.status === "SCHEDULED" ? "Fazer check-in →" : "Avançar etapa →"}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => whatsapp(a)}
                            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-mono text-xs font-bold py-2.5 px-3 border-2 border-ink shadow-brutal hover:shadow-none transition uppercase"
                          >
                            Disparar WhatsApp
                          </button>
                          {a.status !== "COMPLETED" && (
                            <button
                              type="button"
                              disabled={busy === a.id}
                              onClick={() => finish(a)}
                              className="bg-emerald-600 text-white font-mono text-xs text-center py-1.5 border border-ink font-bold hover:bg-emerald-700"
                            >
                              Entregue ao tutor
                            </button>
                          )}
                        </>
                      )}
                      <button type="button" onClick={() => openNote(a)} className="border border-ink bg-paper hover:bg-paper-dark font-mono text-[11px] py-1 transition">
                        Relatório Rápido
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* VISÃO KANBAN */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {COLUMNS.map((col, ci) => {
              const items = filtered.filter((a) => stepOf(a.status) === ci);
              return (
                <div key={col.title} className={`border-2 border-ink ${col.wrap} p-3 shadow-brutal min-h-[460px] flex flex-col justify-between`}>
                  <div>
                    <div className="flex items-center justify-between border-b-2 border-ink pb-2 mb-3">
                      <span className={`font-title text-xl tracking-wide flex items-center gap-2 ${col.title_c}`}>
                        <span className={`w-2.5 h-2.5 ${col.dot}`} /> {col.title}
                      </span>
                      <span className={`font-mono text-xs font-bold px-1.5 border border-ink ${col.count}`}>{items.length}</span>
                    </div>
                    <div className="space-y-3">
                      {items.map((a) => (
                        <div key={a.id} className="border-2 border-ink bg-paper p-3 text-xs font-mono shadow-brutal-sm space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="font-bold bg-ink text-paper px-1.5 text-[10px]">{a.time}</span>
                            <span className="text-[10px] text-pink-pop font-bold">{a.service?.name?.split(" ")[0]}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xl" aria-hidden>{emojiOf(a)}</span>
                            <div>
                              <div className="font-bold text-sm font-body">{a.pet?.name}</div>
                              <div className="text-[10px] text-ink/70">{a.pet?.breed}</div>
                            </div>
                          </div>
                          <div className="text-[10px] bg-paper-dark p-1 border border-ink/30 truncate">
                            <strong>Etapa:</strong> {stepsOf(a)[stepOf(a.status)]}
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-ink/20">
                            <button type="button" onClick={() => openNote(a)} className="text-[10px] underline hover:text-pink-pop">Obs</button>
                            {ci < 3 ? (
                              <button type="button" disabled={busy === a.id} onClick={() => advance(a)} className="bg-pink-pop hover:bg-ink text-white px-2 py-0.5 border border-ink font-bold text-[10px]">
                                Avançar →
                              </button>
                            ) : (
                              <button type="button" onClick={() => whatsapp(a)} className="bg-emerald-600 text-white px-2 py-0.5 border border-ink font-bold text-[10px]">
                                WhatsApp
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="font-mono text-[10px] text-ink/50 pt-3 border-t border-dashed border-ink/30 text-center">{col.foot}</div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL NOTA RÁPIDA */}
      {noteFor && (
        <div className="fixed inset-0 bg-ink/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setNoteFor(null)}>
          <div className="border-4 border-ink bg-paper max-w-md w-full shadow-brutal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="bg-ink text-paper px-4 py-2.5 flex items-center justify-between font-mono text-xs">
              <span className="font-bold">Nota rápida de conduta</span>
              <button type="button" onClick={() => setNoteFor(null)} className="hover:text-pink-pop text-base" aria-label="Fechar">✕</button>
            </div>
            <div className="p-5 space-y-3 font-mono text-xs">
              <div className="font-bold">
                Paciente: {noteFor.pet?.name} ({noteFor.pet?.breed}) — Tutor: {noteFor.pet?.client?.name ?? "—"}
              </div>
              {noteFor.tutorNotes && (
                <div className="p-2 bg-yellow-50 border border-ink/40 text-[11px]">
                  <strong>Pedido do tutor:</strong> {noteFor.tutorNotes}
                </div>
              )}
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={3}
                maxLength={1000}
                autoFocus
                className="w-full border-2 border-ink p-2.5 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-pink-pop"
                placeholder="Ex: Pele sensível na orelha direita; unhas aparadas..."
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setNoteFor(null)} className="border border-ink px-3 py-1.5 bg-paper hover:bg-paper-dark">Cancelar</button>
                <button type="button" disabled={busy === noteFor.id} onClick={saveNote} className="border-2 border-ink px-4 py-1.5 bg-pink-pop text-white font-bold shadow-brutal-sm">
                  {busy === noteFor.id ? "Salvando..." : "Salvar Nota"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast}
    </div>
  );
}
