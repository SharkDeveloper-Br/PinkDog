"use client";
import { useEffect, useRef, useState } from "react";
import { PRODUCT_NAME, FOUNDER_MONTHLY, FOUNDER_SLOTS, FULL_MONTHLY_RANGE, type DemoRole } from "@/lib/config";

/* ---------------------------------------------------------------
   Dados de exemplo (clínica fictícia Pink Dog). Rotulados na tela.
   Cada anotação à caneta (esquerda) aponta para as linhas do sistema
   (direita) que a resolvem: é a "passada a limpo".
---------------------------------------------------------------- */
type Row = {
  time: string;
  title: string;
  detail: string;
  kind: "booked" | "open" | "taxi";
};

const ROWS: Row[] = [
  { time: "08:30", title: "Thor", detail: "Banho · confirmado", kind: "booked" },
  { time: "09:15", title: "Vaga aberta", detail: "Luna desmarcou pelo link", kind: "open" },
  { time: "10:00", title: "Mel", detail: "Consulta · Dona Cida confirmou sozinha", kind: "booked" },
  { time: "11:00", title: "Pet Táxi · coleta Paçoca", detail: "Tutor avisado no WhatsApp", kind: "taxi" },
  { time: "11:30", title: "Paçoca", detail: "Banho e tosa", kind: "booked" },
  { time: "14:00", title: "Vaga aberta", detail: "Aparece para o cliente agendar", kind: "open" },
];

const ENTRIES: { text: string; strike?: boolean; rows: number[] }[] = [
  { text: "08:30 Thor — banho", rows: [0] },
  { text: "09:15 Luna", strike: true, rows: [1] },
  { text: "10:00 ?? ligar p/ Dona Cida confirmar", rows: [2] },
  { text: "11:30 Paçoca + BUSCAR EM CASA (11h?)", rows: [3, 4] },
  { text: "14:00 —", rows: [5] },
];

const STATIONS = [
  { name: "Agendamento", text: "O tutor vê as vagas livres e marca sozinho, a qualquer hora." },
  { name: "Check-in", text: "A recepção confirma a chegada com um toque." },
  { name: "Banho ou consulta", text: "A equipe avança as etapas; o tutor acompanha pelo celular." },
  { name: "Pet Táxi", text: "O motorista recebe a rota do dia com endereço, Maps e Waze." },
  { name: "Aviso no WhatsApp", text: "Cada etapa vira mensagem pronta para o tutor." },
];

const STOPS = [
  { time: "10:15", what: "Coleta", pet: "Paçoca", where: "Rua das Acácias, 120 (exemplo)" },
  { time: "10:40", what: "Coleta", pet: "Bolinha", where: "Av. Central, 88 (exemplo)" },
  { time: "15:30", what: "Entrega", pet: "Paçoca", where: "Rua das Acácias, 120 (exemplo)" },
];

const MESSAGES = [
  "Olá! O Pet Táxi já está a caminho para buscar o Paçoca. Previsão: 10 a 15 minutos.",
  "Tudo certo: o Paçoca está a bordo da van e indo para o banho.",
  "Missão cumprida! O Paçoca foi entregue em casa, cheiroso e feliz.",
];

const DEMOS: { as: DemoRole; label: string; sees: string }[] = [
  { as: "tutor", label: "Tutor", sees: "Acompanha o pet ao vivo e agenda com vagas reais." },
  { as: "equipe", label: "Equipe", sees: "Avança as etapas do dia em lista ou kanban." },
  { as: "motorista", label: "Motorista", sees: "Rota de coleta e entrega com aviso ao tutor." },
  { as: "dono", label: "Dono", sees: "O dia do petshop, equipe e clientes num painel." },
];

const TABS = [
  { href: "#agenda", label: "Agenda" },
  { href: "#pet-taxi", label: "Pet Táxi" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#fundador", label: "Fundador" },
  { href: "#demo", label: "Demo" },
];
// cores de divisória de agenda; amarelo fica fora (é só da ação do dono), verde fica fora (é só do Pet Táxi)
const TAB_COLORS = ["#ffffff", "#c9d8f0", "#ffd0d6", "#e7e2ff", "#dfeee0"];

/* ---------------- ícones (traço único, estilo do projeto) ---------------- */
function Icon({ d, className = "w-5 h-5" }: { d: string[]; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.map((p) => <path key={p} d={p} />)}
    </svg>
  );
}
const VAN = ["M3 7h11v9H3z", "M14 10h4l3 3v3h-7", "M7.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z", "M17.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"];
const CHAT = ["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"];
const CHECK = ["M20 6 9 17l-5-5"];
const ARROW = ["M5 12h14", "m13 6 6 6-6 6"];
const REPLAY = ["M3 12a9 9 0 1 0 3-6.7", "M3 4v5h5"];

/* ---------------- post-it: começa o cadastro com o nome do petshop ---------------- */
function StartForm({ idPrefix }: { idPrefix: string }) {
  const [name, setName] = useState("");
  function start(e: React.FormEvent) {
    e.preventDefault();
    const q = name.trim() ? `?petshop=${encodeURIComponent(name.trim())}` : "";
    window.location.href = `/comecar${q}`;
  }
  return (
    <form onSubmit={start} className="space-y-3">
      <div>
        <label htmlFor={`${idPrefix}-petshop`} className="block text-[13px] font-bold">Nome do seu petshop</label>
        <input
          id={`${idPrefix}-petshop`}
          className="ap-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="organization"
          placeholder="Ex.: Banho & Cia"
        />
      </div>
      <button
        type="submit"
        className="mt-1 w-full min-h-12 bg-[var(--ap-ink)] text-[var(--ap-postit)] font-[family-name:var(--ap-font-sys)] text-lg font-extrabold rounded-[3px] flex items-center justify-center gap-2 hover:bg-[#0b1838] transition-colors"
      >
        Começar agora
        <Icon d={ARROW} className="w-5 h-5" />
      </button>
      <p className="text-[13px] leading-snug">
        Leva 2 minutos. Já tem conta? <a href="/login" className="font-bold underline underline-offset-2">Entrar</a>
      </p>
    </form>
  );
}

/* ---------------- botões de demo ---------------- */
function DemoButton({ as, label, sees }: (typeof DEMOS)[number]) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ as }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Demo indisponível agora.");
      window.location.href = data.redirect;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Demo indisponível agora.");
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="ap-tab group w-full text-left bg-white text-[var(--ap-ink)] rounded-r-md rounded-l-[2px] pl-5 pr-4 py-4 flex items-center justify-between gap-4 hover:bg-[#f4f7fd] disabled:opacity-70"
      >
        <span>
          <span className="block font-[family-name:var(--ap-font-sys)] text-xl font-extrabold">{busy ? "Abrindo…" : `Entrar como ${label}`}</span>
          <span className="block text-[15px] text-[var(--ap-muted)] mt-0.5">{sees}</span>
        </span>
        <Icon d={ARROW} className="w-6 h-6 shrink-0 transition-transform group-hover:translate-x-1" />
      </button>
      {err && <p role="alert" className="mt-1 text-sm font-bold text-[var(--ap-postit)]">{err}</p>}
    </div>
  );
}

/* ---------------- página ---------------- */
export default function OwnerPage() {
  // "passada a limpo" em duas metades: o papel risca quando a folha aparece,
  // as linhas do sistema acendem quando a lista aparece (no celular elas ficam em telas diferentes).
  const [crossStep, setCrossStep] = useState(0);
  const [litStep, setLitStep] = useState(0);
  const [flash, setFlash] = useState<number[]>([]);
  const [reserved, setReserved] = useState<number[]>([]);
  const paperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function run(set: (n: number) => void, withFlash: boolean) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      set(ENTRIES.length);
      return;
    }
    set(0);
    ENTRIES.forEach((entry, i) => {
      timers.current.push(
        setTimeout(() => {
          set(i + 1);
          if (withFlash) {
            setFlash(entry.rows);
            timers.current.push(setTimeout(() => setFlash([]), 650));
          }
        }, 500 + i * 900)
      );
    });
  }

  function play() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    run(setCrossStep, false);
    run(setLitStep, true);
  }

  useEffect(() => {
    const watch = (el: Element | null, fn: () => void) => {
      if (!el) return null;
      let fired = false;
      const once = () => {
        if (fired) return;
        fired = true;
        fn();
        io.disconnect();
      };
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) once(); }, { threshold: 0.4 });
      io.observe(el);
      // reserva: se já está na tela ao carregar, roda mesmo que o observador demore
      const r = el.getBoundingClientRect();
      const visible = Math.max(0, Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top));
      if (r.height > 0 && visible / Math.min(r.height, window.innerHeight) >= 0.4) once();
      return io;
    };
    const a = watch(paperRef.current, () => run(setCrossStep, false));
    const b = watch(listRef.current, () => run(setLitStep, true));
    const t = timers.current;
    return () => {
      a?.disconnect();
      b?.disconnect();
      t.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const litRows = new Set(ENTRIES.slice(0, litStep).flatMap((e) => e.rows));
  const done = litStep >= ENTRIES.length;

  return (
    <main className="ap min-h-screen font-[family-name:var(--ap-font-sys)] overflow-x-hidden">
      {/* topo da capa */}
      <header className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-5 flex items-center justify-between gap-4">
        <span className="text-lg font-extrabold tracking-tight">{PRODUCT_NAME}</span>
        <nav aria-label="Seções" className="hidden md:flex lg:hidden gap-6 text-[15px] font-semibold">
          {TABS.map((t) => (
            <a key={t.href} href={t.href} className="underline-offset-[6px] decoration-2 hover:underline">{t.label}</a>
          ))}
        </nav>
        <span className="flex items-center gap-4 md:hidden lg:flex">
          <a href="/login" className="text-[15px] font-semibold underline-offset-4 hover:underline">Entrar</a>
          <a href="/comecar" className="text-[15px] font-bold underline underline-offset-4">Quero no meu petshop</a>
        </span>
      </header>

      {/* primeira tela */}
      <section id="agenda" className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-8 sm:pt-10 pb-14">
        <h1 className="max-w-[17ch] lg:max-w-none text-[40px] sm:text-[56px] lg:text-[58px] xl:text-[64px] font-extrabold leading-[0.95] tracking-[-0.035em] text-balance">
          Sua agenda de papel, passada a limpo.
        </h1>
        <p className="mt-3 max-w-[64ch] text-lg sm:text-xl leading-snug text-[#dfe8fb]">
          Agendamento online com vagas em tempo real e Pet Táxi que avisa o tutor no WhatsApp. Feito para petshop e banho e tosa.
        </p>

        {/* agenda aberta */}
        <div className="relative mt-8 lg:pr-[100px]">
          {/* abas de divisória no topo (celular e tablet) */}
          <nav aria-label="Atalhos" className="lg:hidden flex gap-1 overflow-x-auto -mb-px pl-3 [scrollbar-width:none]">
            {TABS.map((t, i) => (
              <a
                key={t.href}
                href={t.href}
                className="shrink-0 px-3 pt-2 pb-1.5 rounded-t-md text-[13px] font-extrabold text-[var(--ap-ink)] min-h-10 flex items-center"
                style={{ background: TAB_COLORS[i] }}
              >
                {t.label}
              </a>
            ))}
          </nav>
          <div className="grid lg:grid-cols-[0.68fr_30px_1.32fr] rounded-md overflow-hidden shadow-[0_2px_0_#0f2f6b,0_30px_60px_-24px_rgba(5,15,45,.75)]">
            {/* página esquerda: o papel */}
            <div ref={paperRef} className="ap-sheet relative pl-16 pr-6 pt-6 pb-8 min-h-[260px] lg:min-h-[480px]">
              <p className="text-2xl lg:text-xl xl:text-2xl font-extrabold">Segunda, no caderno</p>
              <ul className="mt-5 font-[family-name:var(--ap-font-pen)] text-[30px] sm:text-[32px] leading-[40px] text-[var(--ap-pen)]">
                {ENTRIES.map((e, i) => (
                  <li key={e.text} className={i === 4 ? "hidden sm:block" : ""}>
                    <span className={`ap-entry ${e.strike ? "line-through decoration-2" : ""}`} data-done={i < crossStep ? "true" : "false"}>
                      {e.text}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-[family-name:var(--ap-font-pen)] text-[28px] leading-[40px] text-[var(--ap-margin)] -rotate-2 origin-left">
                mandar zap pra todo mundo!!
              </p>
            </div>

            {/* espiral */}
            <div className="ap-spiral hidden lg:block bg-[var(--ap-cover-deep)]" aria-hidden="true" />
            <div className="ap-spiral-h lg:hidden h-[30px] bg-[var(--ap-cover-deep)]" aria-hidden="true" />

            {/* página direita: o sistema */}
            <div className="ap-sheet-plain bg-white text-[var(--ap-ink)] relative px-5 sm:px-7 pt-6 pb-8 lg:pr-[290px] min-h-[480px]">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-2xl lg:text-xl xl:text-2xl font-extrabold">Segunda, no sistema</p>
                <span className="text-[12px] font-bold text-[var(--ap-muted)] border border-[var(--ap-rule)] rounded px-1.5 py-0.5 whitespace-nowrap">dados de exemplo</span>
              </div>

              <ol ref={listRef} className="mt-5 space-y-2" aria-label="Agenda de segunda no sistema">
                {ROWS.map((r, i) => {
                  const isRes = reserved.includes(i);
                  const base =
                    r.kind === "taxi"
                      ? "bg-white"
                      : r.kind === "open" && !isRes
                      ? "bg-white border-dashed"
                      : "bg-[#f3f6fc]";
                  return (
                    <li
                      key={r.time}
                      className={`ap-row flex items-center gap-3 rounded-md border-2 border-[var(--ap-rule)] px-3 min-h-[52px] ${base}`}
                      data-lit={litRows.has(i) || done ? "true" : "false"}
                      data-flash={flash.includes(i) ? "true" : "false"}
                    >
                      <span className="w-12 shrink-0 font-extrabold tabular-nums">{r.time}</span>
                      <span className="min-w-0 flex-1 py-1.5">
                        <span className={`block font-bold leading-tight ${r.kind === "taxi" ? "ap-highlight inline px-1 -mx-1" : ""}`}>
                          {r.kind === "taxi" && <Icon d={VAN} className="w-4 h-4 inline -mt-0.5 mr-1" />}
                          {isRes ? "Reservado agora" : r.title}
                        </span>
                        <span className="block text-[13px] text-[var(--ap-muted)] leading-tight mt-0.5">
                          {isRes ? "Você acabou de agendar (exemplo)" : r.detail}
                        </span>
                      </span>
                      {r.kind === "open" && (
                        <button
                          type="button"
                          onClick={() => setReserved((x) => (x.includes(i) ? x.filter((n) => n !== i) : [...x, i]))}
                          className={`shrink-0 min-h-10 px-3 rounded-[3px] text-[14px] font-extrabold border-2 ${
                            isRes ? "bg-[var(--ap-ink)] text-white border-[var(--ap-ink)]" : "border-[var(--ap-pen)] text-[var(--ap-pen)] hover:bg-[#eef3fc]"
                          }`}
                          aria-pressed={isRes}
                        >
                          {isRes ? <span className="flex items-center gap-1"><Icon d={CHECK} className="w-4 h-4" />Feito</span> : "Agendar"}
                        </button>
                      )}
                      {r.kind === "taxi" && <Icon d={CHAT} className="w-5 h-5 shrink-0 text-[var(--ap-pen)]" />}
                    </li>
                  );
                })}
              </ol>

              <button type="button" onClick={play} className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-[var(--ap-pen)] underline underline-offset-4 min-h-10">
                <Icon d={REPLAY} className="w-4 h-4" /> Passar a limpo de novo
              </button>

              {/* post-it com o formulário */}
              <div id="contato" className="ap-postit mt-8 lg:mt-0 lg:absolute lg:right-6 lg:top-6 lg:w-[250px] p-5 rounded-[2px] lg:rotate-[1.5deg] scroll-mt-6">
                <p className="text-[22px] font-extrabold leading-tight">Quero isso no meu petshop</p>
                <p className="text-[14px] leading-snug mt-1 mb-3">Crie a conta do seu petshop. A gente instala tudo com você.</p>
                <StartForm idPrefix="hero" />
              </div>
            </div>
          </div>

          {/* abas de divisória */}
          <nav aria-label="Atalhos" className="hidden lg:flex flex-col gap-1.5 absolute right-0 top-10 w-[100px]">
            {TABS.map((t, i) => (
              <a
                key={t.href}
                href={t.href}
                className="ap-tab w-[100px] pl-3 pr-2 py-2.5 rounded-r-md text-[13px] font-extrabold text-[var(--ap-ink)]"
                style={{ background: TAB_COLORS[i] }}
              >
                {t.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Pet Táxi */}
      <section id="pet-taxi" className="scroll-mt-6 max-w-[1240px] mx-auto px-4 sm:px-8 py-14">
        <h2 className="max-w-[20ch] text-[34px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]">
          O Pet Táxi sai da margem da agenda.
        </h2>
        <p className="mt-3 max-w-[60ch] text-lg text-[#dfe8fb]">
          O motorista abre a rota do dia no celular, com endereço, Maps e Waze. Cada toque dele vira uma mensagem pronta para o tutor.
        </p>
        <div className="mt-8 grid md:grid-cols-[1.1fr_1fr] gap-6">
          <div className="ap-sheet rounded-md pl-16 pr-5 sm:pr-6 pt-5 pb-6">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xl font-extrabold">Rota de hoje</p>
              <span className="text-[12px] font-bold text-[var(--ap-muted)]">exemplo</span>
            </div>
            <ol className="mt-4 space-y-2">
              {STOPS.map((s) => (
                <li key={s.time + s.pet + s.what} className="flex items-center gap-3 border-2 border-[var(--ap-rule)] bg-white rounded-md px-3 py-2.5">
                  <span className="w-12 shrink-0 font-extrabold tabular-nums">{s.time}</span>
                  <span className="min-w-0 flex-1">
                    <span className="ap-highlight inline px-1 -mx-1 font-bold">{s.what} · {s.pet}</span>
                    <span className="block text-[13px] text-[var(--ap-muted)] mt-0.5">{s.where}</span>
                  </span>
                  <Icon d={VAN} className="w-5 h-5 shrink-0 text-[var(--ap-pen)]" />
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-3" aria-label="Mensagens que o tutor recebe (exemplo)">
            <p className="text-[15px] font-bold text-[#dfe8fb]">O que o tutor recebe:</p>
            {MESSAGES.map((m, i) => (
              <p key={m} className={`max-w-[44ch] bg-white text-[var(--ap-ink)] rounded-2xl rounded-bl-[4px] px-4 py-3 text-[16px] leading-snug ${i === 1 ? "ml-4" : ""}`}>
                {m}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona: estações em ordem */}
      <section id="como-funciona" className="scroll-mt-6 bg-white text-[var(--ap-ink)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-16">
          <h2 className="max-w-[22ch] text-[34px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]">
            Do agendamento ao aviso, sem caderno.
          </h2>
          <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 border-t-2 border-[var(--ap-ink)]">
            {STATIONS.map((s, i) => (
              <li key={s.name} className="pt-4 pb-6 pr-5 lg:border-r lg:last:border-r-0 border-[var(--ap-rule)] lg:pl-5 lg:first:pl-0">
                <p className="text-xl font-extrabold">
                  <span className="tabular-nums text-[var(--ap-muted)] mr-1.5">{i + 1}.</span>
                  <span className={s.name === "Pet Táxi" ? "ap-highlight px-1 -mx-0.5" : ""}>{s.name}</span>
                </p>
                <p className="mt-2 text-[16px] leading-snug text-[var(--ap-muted)] max-w-[30ch]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Programa Fundador */}
      <section id="fundador" className="scroll-mt-6 max-w-[1240px] mx-auto px-4 sm:px-8 pt-16">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 items-start">
          <div>
            <h2 className="max-w-[18ch] text-[34px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]">
              {FOUNDER_SLOTS} vagas para petshops fundadores.
            </h2>
            <p className="mt-3 max-w-[56ch] text-lg text-[#dfe8fb]">
              O sistema está em desenvolvimento, e a gente fala isso de frente. Quem entra agora usa de verdade, pede o que falta e vê o pedido virar função. Em troca, paga preço de fundador.
            </p>
          </div>
          <div className="bg-white text-[var(--ap-ink)] rounded-md px-6 pt-6 pb-7">
            <p className="text-xl font-extrabold">Como funciona para o fundador</p>
            <ol className="mt-4 space-y-3 text-[16px] leading-snug">
              <li><strong>1. Implantação na entrada.</strong> A gente configura serviços, horários e equipe com você. O primeiro mês já vem junto.</li>
              <li><strong>2. Depois, R$ {FOUNDER_MONTHLY}/mês.</strong> Agenda online, painel do tutor e Pet Táxi inclusos.</li>
              <li><strong>3. Sem fidelidade.</strong> Saiu, leva seus dados.</li>
            </ol>
            <p className="mt-4 text-[14px] text-[var(--ap-muted)]">
              Fora do programa fundador, o plano completo vai custar {FULL_MONTHLY_RANGE} por mês.
            </p>
            <a
              href="/comecar"
              className="mt-5 inline-flex items-center gap-2 min-h-12 px-5 bg-[var(--ap-ink)] text-[var(--ap-postit)] text-lg font-extrabold rounded-[3px] hover:bg-[#0b1838]"
            >
              Quero uma vaga <Icon d={ARROW} className="w-5 h-5" />
            </a>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="scroll-mt-6 max-w-[1240px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 items-start">
          <div>
            <h2 className="max-w-[16ch] text-[34px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]">Abra o sistema e mexa.</h2>
            <p className="mt-3 max-w-[48ch] text-lg text-[#dfe8fb]">
              A demo roda numa clínica fictícia, a Pink Dog, com dados de exemplo. Entre sem senha, pelo lado que quiser.
            </p>
            <a href="/demo" className="mt-4 inline-block text-[15px] font-bold underline underline-offset-4">Ver o site que os clientes do petshop veem</a>
          </div>
          <div className="space-y-3">
            {DEMOS.map((d) => <DemoButton key={d.as} {...d} />)}
          </div>
        </div>
      </section>

      {/* fechamento */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pb-20">
        <div className="grid md:grid-cols-[1fr_320px] gap-6 md:gap-0 items-start border-t border-white/25 pt-12">
          <div className="ap-sheet rounded-md md:rounded-r-none pl-16 pr-6 pt-6 pb-8 md:min-h-[100%]">
            <p className="max-w-[20ch] text-[30px] sm:text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em]">
              Chega de agenda que só você entende.
            </p>
            <p className="mt-5 font-[family-name:var(--ap-font-pen)] text-[30px] leading-[40px] text-[var(--ap-pen)] -rotate-1 origin-left">
              (o caderno pode ir pra gaveta)
            </p>
          </div>
          <div className="ap-postit p-5 rounded-[2px] md:-rotate-1 md:-ml-3 md:mt-6 relative">
            <p className="text-[22px] font-extrabold leading-tight">Quero no meu petshop</p>
            <p className="text-[14px] leading-snug mt-1 mb-3">Sem fidelidade. A gente instala com você.</p>
            <StartForm idPrefix="end" />
          </div>
        </div>
        <p className="mt-14 text-[13px] text-[#c6d4f3]">
          {PRODUCT_NAME} · Pink Dog é uma clínica fictícia usada como demonstração.
        </p>
      </section>
    </main>
  );
}
