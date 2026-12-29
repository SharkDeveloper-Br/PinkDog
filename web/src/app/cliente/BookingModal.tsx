"use client";

import { useEffect, useState } from "react";

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
}

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  durationMin: number;
}

interface Slot {
  time: string;
  available: boolean;
  reason?: string;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  pets: Pet[];
  onSuccess: () => void;
}

export default function BookingModal({ isOpen, onClose, pets, onSuccess }: BookingModalProps) {
  const [petId, setPetId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [tutorNotes, setTutorNotes] = useState("");
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPetId(pets[0]?.id || "");
      setServiceId("");
      setDate("");
      setSlots([]);
      setSelectedTime(null);
      setTutorNotes("");
      setError("");
      loadServices();
    }
  }, [isOpen, pets]);

  useEffect(() => {
    if (date) {
      loadSlots();
    } else {
      setSlots([]);
      setSelectedTime(null);
    }
  }, [date]);

  async function loadServices() {
    setLoadingServices(true);
    try {
      const res = await fetch("/api/services");
      if (!res.ok) throw new Error("Erro ao buscar servicos");
      const data = await res.json();
      setServices(data);
    } catch (e) {
      setError("Nao foi possivel carregar os servicos.");
    } finally {
      setLoadingServices(false);
    }
  }

  async function loadSlots() {
    setLoadingSlots(true);
    setSelectedTime(null);
    try {
      const res = await fetch(`/api/appointments/slots?date=${date}`);
      if (!res.ok) throw new Error("Erro ao buscar vagas");
      const data = await res.json();
      setSlots(data.slots || []);
    } catch (e) {
      setError("Nao foi possivel carregar as vagas.");
    } finally {
      setLoadingSlots(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!petId || !serviceId || !date || !selectedTime) {
      setError("Preencha todos os campos e selecione um horário.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petId,
          serviceId,
          date,
          time: selectedTime,
          tutorNotes: tutorNotes || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Erro ao agendar");
      }

      onSuccess();
      onClose();
    } catch (e: any) {
      setError(e.message || "Erro ao confirmar agendamento.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedPet = pets.find((p) => p.id === petId);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white border-[3px] border-[#18181B] shadow-[4px_4px_0px_#18181B] w-full max-w-sm p-5 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-7 h-7 bg-zinc-200 border-2 border-[#18181B] font-bold flex items-center justify-center hover:bg-[#18181B] hover:text-white transition"
        >
          &#10005;
        </button>

        <div className="flex items-center gap-2 text-pink-600 font-mono text-xs font-bold mb-1">
          Vagas em tempo real
        </div>
        <h3 className="text-lg font-syne font-black mb-1">Agendar serviço</h3>
        <p className="text-xs font-mono text-zinc-600 mb-4">
          Escolha a data e selecione uma das vagas abertas na agenda.
        </p>

        {error && (
          <div className="mb-3 p-2.5 bg-red-50 border-2 border-red-400 text-red-800 text-xs font-mono font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          {/* SERVICO */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 bg-[#18181B] text-white flex items-center justify-center font-mono font-bold text-[10px]">1</span>
              <label className="font-bold text-zinc-800 uppercase text-[11px]">Tipo de Procedimento</label>
            </div>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border-2 border-[#18181B] font-bold focus:outline-none focus:ring-2 focus:ring-pink-400"
            >
              <option value="">Selecione um serviço</option>
              {services.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} — R$ {svc.price.toFixed(2).replace(".", ",")} ({svc.durationMin}min)
                </option>
              ))}
            </select>
          </div>

          {/* PET */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 bg-[#18181B] text-white flex items-center justify-center font-mono font-bold text-[10px]">2</span>
              <label className="font-bold text-zinc-800 uppercase text-[11px]">Paciente</label>
            </div>
            <select
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border-2 border-[#18181B] font-bold focus:outline-none focus:ring-2 focus:ring-pink-400"
            >
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} — {pet.species === "DOG" ? "Cachorro" : pet.species === "CAT" ? "Gato" : "Outro"} ({pet.breed})
                </option>
              ))}
            </select>
          </div>

          {/* DATA */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 bg-[#18181B] text-white flex items-center justify-center font-mono font-bold text-[10px]">3</span>
              <label className="font-bold text-zinc-800 uppercase text-[11px]">Data da Consulta</label>
            </div>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-2.5 bg-zinc-50 border-2 border-[#18181B] font-bold focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          {/* GRADE DE HORARIOS */}
          {date && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-[#18181B] text-white flex items-center justify-center font-mono font-bold text-[10px]">4</span>
                  <label className="font-bold text-zinc-800 uppercase text-[11px]">Vagas disponíveis *</label>
                </div>
                <span className="text-[10px] text-zinc-500 font-bold">
                  {loadingSlots
                    ? "Calculando..."
                    : `${slots.filter((s) => s.available).length} vaga(s) livre(s)`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-zinc-50 border-2 border-[#18181B]">
                {loadingSlots ? (
                  <div className="col-span-2 text-center py-4 text-zinc-400">Carregando...</div>
                ) : (
                  slots.map((slot) => {
                    const isSelected = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.time)}
                        className={[
                          "p-2.5 text-center font-bold text-xs flex flex-col items-center justify-center transition-all",
                          slot.available
                            ? isSelected
                              ? "bg-pink-400 text-black border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]"
                              : "bg-white border-2 border-[#18181B] hover:bg-pink-100"
                            : "bg-zinc-200/70 border border-zinc-300 text-zinc-400 cursor-not-allowed select-none",
                        ].join(" ")}
                      >
                        <span className={slot.available ? "text-sm font-black" : "text-sm font-bold line-through text-zinc-400"}>
                          {slot.time}
                        </span>
                        <span className="text-[9px] uppercase font-mono font-bold">
                          {slot.available ? (
                            <span className="text-emerald-700">Livre</span>
                          ) : (
                            <span className="text-zinc-400">{slot.reason || "Ocupado"}</span>
                          )}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {!selectedTime && date && !loadingSlots && (
                <p className="text-[11px] text-red-600 mt-1 font-bold">
                  &#9888; Selecione um dos horários livres acima para continuar.
                </p>
              )}
            </div>
          )}

          {/* RESUMO DA VAGA */}
          {selectedTime && selectedService && (
            <div className="p-2.5 bg-emerald-50 border-2 border-[#18181B] border-l-4 border-l-emerald-500 text-[11px]">
              <span className="text-zinc-500 block uppercase font-bold text-[9px]">Vaga reservada</span>
              <span className="font-black text-emerald-950 text-xs">
                {selectedService.name} para {selectedPet?.name} em{" "}
                {new Date(date + "T00:00:00").toLocaleDateString("pt-BR")} às {selectedTime}
              </span>
            </div>
          )}

          {/* OBSERVACOES */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-5 h-5 bg-[#18181B] text-white flex items-center justify-center font-mono font-bold text-[10px]">{date ? 5 : 4}</span>
              <label className="font-bold text-zinc-800 uppercase text-[11px]">Observações (opcional)</label>
            </div>
            <textarea
              value={tutorNotes}
              onChange={(e) => setTutorNotes(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Alguma observação para a equipe?"
              className="w-full p-2.5 bg-zinc-50 border-2 border-[#18181B] font-bold focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none"
            />
          </div>

          {/* BOTAO CONFIRMAR */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || !selectedTime}
              className={[
                "w-full py-3 font-syne font-black text-sm border-2 border-[#18181B] transition-all",
                submitting || !selectedTime
                  ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
                  : "bg-pink-400 hover:bg-pink-500 text-black shadow-[4px_4px_0px_#18181B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#18181B]",
              ].join(" ")}
            >
              {submitting
                ? "CONFIRMANDO..."
                : selectedTime
                ? `Confirmar horário das ${selectedTime}`
                : "Selecione um horário"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
