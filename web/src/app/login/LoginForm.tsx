"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "E-mail ou senha incorretos");
        setLoading(false);
        return;
      }
      // o servidor diz para onde cada papel vai (dono, equipe, motorista, tutor, plataforma)
      router.push(data.redirect || "/");
    } catch {
      setError("Sem conexão. Confira a internet e tente de novo.");
      setLoading(false);
    }
  }

  const inputCls =
    "mt-1 w-full min-h-12 px-3 rounded-md border-2 border-[var(--ap-rule)] bg-white text-[16px] text-[var(--ap-ink)] focus:outline-none focus:border-[var(--ap-pen)]";

  return (
    <div className="max-w-[480px]">
      <h1 className="text-[36px] sm:text-[46px] font-extrabold leading-[1] tracking-[-0.03em]">Entrar</h1>
      <p className="mt-3 text-lg text-[#dfe8fb]">Dono, equipe ou tutor: todo mundo entra por aqui.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 bg-white text-[var(--ap-ink)] rounded-md p-5 sm:p-7 space-y-5">
        <div>
          <label htmlFor="login-id" className="block text-[14px] font-bold">E-mail (tutor também pode usar o telefone)</label>
          <input id="login-id" value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" required className={inputCls} />
        </div>
        <div>
          <label htmlFor="login-pass" className="block text-[14px] font-bold">Senha</label>
          <input id="login-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className={inputCls} />
        </div>
        {error && <p role="alert" className="text-[15px] font-bold text-[#a3172b]">{error}</p>}
        <button type="submit" disabled={loading} className="w-full min-h-12 bg-[var(--ap-ink)] text-white text-lg font-extrabold rounded-[3px] hover:bg-[#0b1838] disabled:opacity-60">
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-[15px]">
        <p>Tem um petshop e ainda não tem conta? <a href="/comecar" className="font-bold underline underline-offset-4">Criar conta do petshop</a></p>
        <p>Quer só ver como funciona? <a href="/#demo" className="font-bold underline underline-offset-4">Abrir a demonstração</a></p>
      </div>
    </div>
  );
}
