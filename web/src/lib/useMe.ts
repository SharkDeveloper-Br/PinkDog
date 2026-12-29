"use client";
import { useEffect, useState } from "react";

export type MeTenant = { id: string; name: string; slug: string; status: string; plan: string; isDemo: boolean; hasVet: boolean; hasPetTaxi: boolean };
export type Me = { id: string; name: string; email?: string | null; role: string; tenant: MeTenant | null };

// Uma busca de /api/me por carregamento de página, compartilhada entre componentes
let cache: Promise<Me | null> | null = null;
function fetchMe() {
  if (!cache) cache = fetch("/api/me").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return cache;
}

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let alive = true;
    fetchMe().then((m) => alive && setMe(m));
    return () => { alive = false; };
  }, []);
  return me;
}
