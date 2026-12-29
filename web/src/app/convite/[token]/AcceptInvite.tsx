"use client";
import { useEffect, useState } from "react";

type Info = { name: string; role: string; roleLabel: string; tenantName: string };

export default function AcceptInvite({ token }: { token: string }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/invites/${encodeURIComponent(token)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Convite inválido.");
        setInfo(d);
        setF((x) => ({ ...x, name: d.name }));
      })
      .catch((e) => setLoadErr(e.message));
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setErrors({});
    try {
      const r = await fetch(`/api/invites/${encodeURIComponent(token)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        window.location.href = d.redirect || "/staff";
        return;
      }
      setErrors(d.fieldErrors || { form: d.error || "Não foi possível criar o acesso." });
    } catch {
      setErrors({ form: "Sem conexão. Tente de novo." });
    } finally {
      setSending(false);
    }
  }

  if (loadErr) {
    return (
      <div className="ap-sheet rounded-md pl-16 pr-6 py-7 text-[var(--ap-ink)]">
        <h1 className="text-2xl font-extrabold">Este link não funciona mais</h1>
        <p className="mt-2 text-[16px]">{loadErr}</p>
        <a href="/login" className="mt-4 inline-block font-bold underline underline-offset-4">Ir para o login</a>
      </div>
    );
  }
  if (!info) return <p className="text-lg">Carregando convite…</p>;

  const input = (k: "name" | "email" | "password", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`inv-${k}`} className="block text-[14px] font-bold">{label}</label>
      <input id={`inv-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={errors[k] ? "true" : undefined} {...props}
        className="mt-1 w-full min-h-12 px-3 rounded-md border-2 border-[var(--ap-rule)] bg-white text-[16px] focus:outline-none focus:border-[var(--ap-pen)] aria-[invalid=true]:border-[var(--ap-margin)]" />
      {errors[k] && <p className="mt-1 text-[14px] font-bold text-[#a3172b]">{errors[k]}</p>}
    </div>
  );

  return (
    <div>
      <h1 className="text-[32px] sm:text-[42px] font-extrabold leading-[1] tracking-[-0.03em] text-balance">
        {info.name.split(" ")[0]}, seu lugar na equipe da {info.tenantName} está pronto.
      </h1>
      <p className="mt-3 text-lg text-[#dfe8fb]">Função: <strong className="text-white">{info.roleLabel}</strong>. Crie seu acesso e já entre no sistema.</p>

      <form onSubmit={submit} noValidate className="mt-8 bg-white text-[var(--ap-ink)] rounded-md p-5 sm:p-8 space-y-5">
        {input("name", "Seu nome", { autoComplete: "name" })}
        {input("email", "Seu e-mail (vai ser seu login)", { type: "email", autoComplete: "email" })}
        {input("password", "Crie uma senha (mínimo 8 caracteres)", { type: "password", autoComplete: "new-password" })}
        {errors.form && <p role="alert" className="text-[15px] font-bold text-[#a3172b]">{errors.form}</p>}
        <button type="submit" disabled={sending} className="min-h-12 px-6 bg-[var(--ap-ink)] text-white text-lg font-extrabold rounded-[3px] hover:bg-[#0b1838] disabled:opacity-60">
          {sending ? "Criando…" : "Criar meu acesso"}
        </button>
      </form>
    </div>
  );
}
