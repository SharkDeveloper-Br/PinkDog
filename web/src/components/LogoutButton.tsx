"use client";

// Sai da conta e volta para o login
export default function LogoutButton({ className }: { className?: string }) {
  async function out() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    window.location.href = "/login";
  }
  return (
    <button
      type="button"
      onClick={out}
      className={className ?? "px-2.5 py-1 bg-white hover:bg-zinc-100 border-2 border-ink text-[11px] font-mono font-bold"}
    >
      Sair
    </button>
  );
}
