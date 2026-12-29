"use client";
import { useState } from "react";
import { FOUNDER_MONTHLY } from "@/lib/config";
import { SIZES, TODAY, PAINS, WANTS } from "@/lib/onboarding";

type Step = 0 | 1 | 2;
const STEP_LABELS = ["Petshop", "Rotina", "Acesso"];

function Tick({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`mt-0.5 w-5 h-5 shrink-0 rounded-[3px] border-2 flex items-center justify-center ${on ? "bg-[var(--ap-ink)] border-[var(--ap-ink)] text-white" : "border-[var(--ap-ink)] bg-white"}`}>
      {on && (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      )}
    </span>
  );
}

function Choice({ on, onClick, children, role = "checkbox" }: { on: boolean; onClick: () => void; children: React.ReactNode; role?: "checkbox" | "radio" }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={on}
      onClick={onClick}
      className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-md border-2 min-h-12 transition-colors ${on ? "border-[var(--ap-ink)] bg-[#eef3fc]" : "border-[var(--ap-rule)] bg-white hover:border-[var(--ap-pen)]"}`}
    >
      <Tick on={on} />
      <span className="text-[16px] leading-snug">{children}</span>
    </button>
  );
}

function Field({ id, label, error, ...props }: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-bold">{label}</label>
      <input
        id={id}
        {...props}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className="mt-1 w-full min-h-12 px-3 rounded-md border-2 border-[var(--ap-rule)] bg-white text-[16px] text-[var(--ap-ink)] focus:outline-none focus:border-[var(--ap-pen)] aria-[invalid=true]:border-[var(--ap-margin)]"
      />
      {error && <p id={`${id}-err`} className="mt-1 text-[14px] font-bold text-[#a3172b]">{error}</p>}
    </div>
  );
}

export default function SignupWizard({ initialName }: { initialName: string }) {
  const [step, setStep] = useState<Step>(0);
  const [shop, setShop] = useState({ name: initialName, city: "", size: "", schedulingToday: "", hasVet: false, hasPetTaxi: false });
  const [pains, setPains] = useState<string[]>([]);
  const [wants, setWants] = useState<string[]>(["AGENDA_ONLINE"]);
  const [owner, setOwner] = useState({ name: "", email: "", whatsapp: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function checkStep(s: Step) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (shop.name.trim().length < 2) e["petshop.name"] = "Digite o nome do petshop";
      if (shop.city.trim().length < 2) e["petshop.city"] = "Digite a cidade";
      if (!shop.size) e["petshop.size"] = "Escolha quantos atendimentos por dia";
    }
    if (s === 1) {
      if (!shop.schedulingToday) e["petshop.schedulingToday"] = "Diga como agenda hoje";
      if (wants.length === 0) e["wants"] = "Escolha pelo menos uma coisa que quer usar";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (checkStep(step)) {
      setStep((s) => (s + 1) as Step);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // Quando o servidor devolve erro num campo de um passo anterior, volta para lá
  function stepOfField(k: string): Step {
    if (k.startsWith("owner")) return 2;
    if (k === "wants" || k === "pains" || k === "petshop.schedulingToday") return 1;
    return 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petshop: shop, pains, wants, owner }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        window.location.href = data.redirect || "/painel";
        return;
      }
      const fe: Record<string, string> = data.fieldErrors || { form: data.error || "Não foi possível criar a conta. Tente de novo." };
      setErrors(fe);
      const first = Object.keys(fe)[0];
      if (first && first !== "form") setStep(stepOfField(first));
    } catch {
      setErrors({ form: "Sem conexão. Confira a internet e tente de novo." });
    } finally {
      setSending(false);
    }
  }

  const matchedFixes = PAINS.filter((p) => pains.includes(p.v));

  return (
    <div>
      <h1 className="max-w-[20ch] text-[34px] sm:text-[44px] font-extrabold leading-[1] tracking-[-0.03em] text-balance">
        Vamos montar a agenda do seu petshop.
      </h1>
      <p className="mt-3 max-w-[56ch] text-lg text-[#dfe8fb]">Três passos rápidos. A gente usa suas respostas para instalar tudo do jeito do seu dia.</p>

      {/* abas de divisória = progresso */}
      <ol className="mt-8 flex gap-1 pl-3" aria-label="Passos do cadastro">
        {STEP_LABELS.map((l, i) => (
          <li
            key={l}
            aria-current={i === step ? "step" : undefined}
            className={`px-3 pt-2 pb-1.5 rounded-t-md text-[14px] font-extrabold ${i === step ? "bg-white text-[var(--ap-ink)]" : i < step ? "bg-[#c9d8f0] text-[var(--ap-ink)]" : "bg-white/15 text-white/80"}`}
          >
            {i + 1}. {l}
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate className="bg-white text-[var(--ap-ink)] rounded-md rounded-tl-none p-5 sm:p-8 shadow-[0_30px_60px_-30px_rgba(5,15,45,.7)]">
        {step === 0 && (
          <div className="space-y-6">
            <Field id="shop-name" label="Nome do petshop" value={shop.name} autoComplete="organization" onChange={(e) => setShop({ ...shop, name: e.target.value })} error={errors["petshop.name"]} />
            <Field id="shop-city" label="Cidade" value={shop.city} autoComplete="address-level2" onChange={(e) => setShop({ ...shop, city: e.target.value })} error={errors["petshop.city"]} />
            <fieldset>
              <legend className="text-[14px] font-bold">Quantos banhos e consultas por dia, em média?</legend>
              <div className="mt-2 grid sm:grid-cols-3 gap-2" role="radiogroup">
                {SIZES.map((s) => (
                  <Choice key={s.v} role="radio" on={shop.size === s.v} onClick={() => setShop({ ...shop, size: s.v })}>{s.label}</Choice>
                ))}
              </div>
              {errors["petshop.size"] && <p className="mt-1 text-[14px] font-bold text-[#a3172b]">{errors["petshop.size"]}</p>}
            </fieldset>
            <fieldset>
              <legend className="text-[14px] font-bold">O que o seu petshop tem?</legend>
              <div className="mt-2 grid sm:grid-cols-2 gap-2">
                <Choice on={shop.hasPetTaxi} onClick={() => setShop({ ...shop, hasPetTaxi: !shop.hasPetTaxi })}>Faço busca e entrega (Táxi Dog)</Choice>
                <Choice on={shop.hasVet} onClick={() => setShop({ ...shop, hasVet: !shop.hasVet })}>Tenho veterinária</Choice>
              </div>
            </fieldset>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-7">
            <fieldset>
              <legend className="text-xl font-extrabold">O que mais dá dor de cabeça hoje?</legend>
              <p className="text-[15px] text-[var(--ap-muted)] mt-1">Marque quantas quiser.</p>
              <div className="mt-3 space-y-2">
                {PAINS.map((p) => (
                  <Choice key={p.v} on={pains.includes(p.v)} onClick={() => toggle(pains, setPains, p.v)}>{p.label}</Choice>
                ))}
              </div>
              {matchedFixes.length > 0 && (
                <div className="mt-4 ap-sheet rounded-md pl-16 pr-4 py-3" aria-live="polite">
                  <p className="text-[15px] font-bold">Com o sistema:</p>
                  <ul className="font-[family-name:var(--ap-font-pen)] text-[26px] leading-[40px] text-[var(--ap-pen)]">
                    {matchedFixes.map((p) => <li key={p.v}>{p.fix}</li>)}
                  </ul>
                </div>
              )}
            </fieldset>

            <fieldset>
              <legend className="text-[14px] font-bold">Como você agenda hoje?</legend>
              <div className="mt-2 grid sm:grid-cols-2 gap-2" role="radiogroup">
                {TODAY.map((t) => (
                  <Choice key={t.v} role="radio" on={shop.schedulingToday === t.v} onClick={() => setShop({ ...shop, schedulingToday: t.v })}>{t.label}</Choice>
                ))}
              </div>
              {errors["petshop.schedulingToday"] && <p className="mt-1 text-[14px] font-bold text-[#a3172b]">{errors["petshop.schedulingToday"]}</p>}
            </fieldset>

            <fieldset>
              <legend className="text-[14px] font-bold">O que você quer usar?</legend>
              <div className="mt-2 grid sm:grid-cols-2 gap-2">
                {WANTS.map((w) => (
                  <Choice key={w.v} on={wants.includes(w.v)} onClick={() => toggle(wants, setWants, w.v)}>{w.label}</Choice>
                ))}
              </div>
              {errors["wants"] && <p className="mt-1 text-[14px] font-bold text-[#a3172b]">{errors["wants"]}</p>}
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <Field id="own-name" label="Seu nome" value={owner.name} autoComplete="name" onChange={(e) => setOwner({ ...owner, name: e.target.value })} error={errors["owner.name"]} />
            <Field id="own-email" label="E-mail (é o seu login)" type="email" value={owner.email} autoComplete="email" onChange={(e) => setOwner({ ...owner, email: e.target.value })} error={errors["owner.email"]} />
            <Field id="own-wa" label="WhatsApp com DDD" type="tel" inputMode="tel" placeholder="(11) 99999-0000" value={owner.whatsapp} autoComplete="tel" onChange={(e) => setOwner({ ...owner, whatsapp: e.target.value })} error={errors["owner.whatsapp"]} />
            <Field id="own-pass" label="Crie uma senha (mínimo 8 caracteres)" type="password" value={owner.password} autoComplete="new-password" onChange={(e) => setOwner({ ...owner, password: e.target.value })} error={errors["owner.password"]} />

            <div className="ap-postit rounded-[2px] p-4 rotate-[0.5deg]">
              <p className="font-extrabold text-[17px]">Programa Fundador</p>
              <p className="text-[15px] leading-snug mt-1">
                Você cria a conta agora e o sistema fica <strong>em implantação</strong>. A gente te chama no WhatsApp, combina a implantação (paga na entrada, já com o 1º mês) e libera tudo. Depois, R$ {FOUNDER_MONTHLY}/mês, sem fidelidade.
              </p>
            </div>
          </div>
        )}

        {errors.form && <p role="alert" className="mt-5 text-[15px] font-bold text-[#a3172b]">{errors.form}</p>}

        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => (s - 1) as Step)} className="min-h-12 px-4 font-bold underline underline-offset-4">
              Voltar
            </button>
          ) : <span />}
          {step < 2 ? (
            <button type="button" onClick={next} className="min-h-12 px-6 bg-[var(--ap-ink)] text-white text-lg font-extrabold rounded-[3px] hover:bg-[#0b1838]">
              Continuar
            </button>
          ) : (
            <button type="submit" disabled={sending} className="min-h-12 px-6 bg-[var(--ap-ink)] text-[var(--ap-postit)] text-lg font-extrabold rounded-[3px] hover:bg-[#0b1838] disabled:opacity-60">
              {sending ? "Criando…" : "Criar conta do petshop"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
