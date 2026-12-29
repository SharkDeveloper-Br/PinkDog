import { prisma } from "./prisma";

// Agenda de exemplo da demo, sempre no dia de hoje. Roda a cada login de demonstração.
// Os ids são fixos por dia, então repetir não duplica nada. Só toca no petshop de demonstração.

type Sample = {
  time: string; status: string; category: string; pet: string; paid?: boolean; notes?: string;
};

// Pets extras (fictícios). "tutor" é o pet da conta de demonstração do tutor.
const PETS = [
  { key: "paola", phone: "(11) 90000-7701", tutor: "Paola Ferraz", address: "Rua Harmonia, 310, Vila Madalena", pet: "Biscoito", species: "DOG", breed: "Shih Tzu", weight: 6, alert: "Pele sensível: só shampoo neutro" },
  { key: "renato", phone: "(11) 90000-7702", tutor: "Renato Alves", address: "Rua Cardeal Arcoverde, 1200, Pinheiros", pet: "Thor", species: "DOG", breed: "Labrador", weight: 29, alert: null },
  { key: "sonia", phone: "(11) 90000-7703", tutor: "Sônia Prado", address: null, pet: "Mia", species: "CAT", breed: "Siamês", weight: 4, alert: "Fica nervosa perto de cachorro" },
  { key: "bia", phone: "(11) 90000-7705", tutor: "Bia Monteiro", address: null, pet: "Nina", species: "DOG", breed: "Lhasa Apso", weight: 7, alert: null },
  { key: "caio", phone: "(11) 90000-7706", tutor: "Caio Teles", address: "Rua Mourato Coelho, 510, Pinheiros", pet: "Fred", species: "DOG", breed: "Beagle", weight: 13, alert: null },
  { key: "lucas", phone: "(11) 90000-7704", tutor: "Lucas Moreira", address: "Rua Fradique Coutinho, 845, Pinheiros", pet: "Amora", species: "DOG", breed: "Poodle", weight: 7, alert: null },
];

// 11:00, 16:00 e 17:00 ficam livres para quem quiser agendar na demo.
const DAY: Sample[] = [
  { time: "08:00", status: "COMPLETED", category: "BATH", pet: "renato", paid: true, notes: "Banho e unhas aparadas." },
  { time: "08:30", status: "COMPLETED", category: "VACCINE", pet: "sonia", paid: true, notes: "Vacina em dia. Próxima dose em 1 ano." },
  { time: "09:00", status: "READY", category: "GROOMING", pet: "paola", paid: true, notes: "Tosa bebê, laço azul." },
  { time: "10:00", status: "IN_PROGRESS", category: "BATH", pet: "tutor", notes: "Secador na potência baixa." },
  { time: "10:30", status: "IN_PROGRESS", category: "VET_CONSULT", pet: "lucas", notes: "Avaliar coceira na orelha direita." },
  { time: "14:00", status: "SCHEDULED", category: "GROOMING", pet: "bia" },
  { time: "15:00", status: "SCHEDULED", category: "VET_CONSULT", pet: "caio", notes: "Retorno da dermatologia." },
];

const STEP: Record<string, number> = { SCHEDULED: 0, WAITING: 0, IN_PROGRESS: 1, FINISHING: 2, READY: 3, COMPLETED: 3 };
const CLOSED = ["COMPLETED", "CANCELLED", "NO_SHOW"];

export async function ensureDemoDay(tenantId: string, tutorEmail: string) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  const id = (i: number) => `demo-${day}-${i}`;
  const existing = await prisma.appointment.findMany({ where: { id: { in: DAY.map((_, i) => id(i)) }, tenantId }, select: { status: true } });
  // Já tem agenda e ainda há atendimento em aberto: deixa como o visitante deixou.
  if (existing.length === DAY.length && existing.some((a) => !CLOSED.includes(a.status))) return;

  const [services, users, tutor] = await Promise.all([
    prisma.service.findMany({ where: { tenantId, isActive: true } }),
    prisma.user.findMany({ where: { tenantId, role: { in: ["VET", "GROOMER"] } }, select: { id: true, role: true } }),
    prisma.client.findFirst({ where: { tenantId, email: tutorEmail }, include: { pets: { orderBy: { createdAt: "asc" }, take: 1 } } }),
  ]);
  const petIds: Record<string, string> = {};

  if (tutor?.pets[0]) {
    petIds.tutor = tutor.pets[0].id;
    // Sem endereço o tutor não entra na rota do Pet Táxi
    if (!tutor.address) await prisma.client.update({ where: { id: tutor.id }, data: { address: "Rua das Acácias, 120, Pinheiros" } });
  }
  for (const p of PETS) {
    const clientId = `demo-client-${p.key}`;
    const petId = `demo-pet-${p.key}`;
    await prisma.client.upsert({
      where: { id: clientId },
      update: {},
      create: { id: clientId, tenantId, name: p.tutor, phone: p.phone, address: p.address },
    });
    await prisma.pet.upsert({
      where: { id: petId },
      update: {},
      create: { id: petId, clientId, name: p.pet, species: p.species, breed: p.breed, weight: p.weight, alert: p.alert },
    });
    petIds[p.key] = petId;
  }

  const date = new Date(`${day}T00:00:00`);
  for (const [i, s] of DAY.entries()) {
    const service = services.find((x) => x.category === s.category);
    if (!service || !petIds[s.pet]) continue;
    const vet = ["VET_CONSULT", "VACCINE"].includes(s.category);
    const pro = users.find((u) => u.role === (vet ? "VET" : "GROOMER"))?.id;
    const state = { status: s.status, currentStep: STEP[s.status], isPaid: !!s.paid, priceCharged: service.price, notes: s.notes ?? null };
    await prisma.appointment.upsert({
      where: { id: id(i) },
      update: state,
      create: { id: id(i), tenantId, date, time: s.time, petId: petIds[s.pet], serviceId: service.id, ...(vet ? { vetId: pro } : { groomerId: pro }), ...state },
    });
  }
}
