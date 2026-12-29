// Nome do sistema vendido aos petshops. PROVISÓRIO: troque aqui quando tiver o nome definitivo.
export const PRODUCT_NAME = "Agenda Pet";

// Oferta (valores combinados com o dono da plataforma)
export const FOUNDER_MONTHLY = 50; // R$/mês para os fundadores
export const FOUNDER_SLOTS = 5; // vagas de fundador
export const FULL_MONTHLY_RANGE = "R$ 120 a R$ 150"; // preço cheio futuro (ainda em definição)

// Petshop de demonstração (clínica fictícia Pink Dog)
export const DEMO_TENANT_SLUG = "pinkdog";

// Contas de demonstração (dados fictícios da Pink Dog, criados pelo seed/bootstrap).
export type DemoRole = "tutor" | "equipe" | "motorista" | "dono";
export const DEMO_ACCOUNTS: Record<DemoRole, { kind: "client" | "user"; email: string; redirect: string }> = {
  tutor: { kind: "client", email: "igor@email.com", redirect: "/cliente" },
  equipe: { kind: "user", email: "spa@pinkdog.vet", redirect: "/staff" },
  motorista: { kind: "user", email: "motorista@pinkdog.vet", redirect: "/motorista" },
  dono: { kind: "user", email: "admin@pinkdog.vet", redirect: "/admin" },
};

// Funções que o dono pode convidar
export const TEAM_ROLES: { value: "RECEPTION" | "GROOMER" | "VET" | "DRIVER"; label: string; hint: string }[] = [
  { value: "GROOMER", label: "Banho e tosa", hint: "Avança as etapas do banho e da tosa" },
  { value: "DRIVER", label: "Motorista do Táxi Dog", hint: "Vê a rota de coleta e entrega" },
  { value: "VET", label: "Veterinária", hint: "Atende consultas e vacinas" },
  { value: "RECEPTION", label: "Recepção", hint: "Agenda, check-in e clientes" },
];
export const DEMO_LOGIN_ENABLED = process.env.DEMO_LOGIN !== "off";

// WhatsApp da recepção (só dígitos, com DDI). Ex: "5511999999999".
// Vazio = botões de WhatsApp da recepção e Pet Táxi ficam ocultos no painel do tutor.
export const CLINIC_WHATSAPP = process.env.NEXT_PUBLIC_CLINIC_WHATSAPP ?? "";

// Endereço público do site (sem barra no fim), usado no link da demo das mensagens de prospecção.
// Vazio = usa o endereço aberto no navegador.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

export function waLink(phoneDigits: string, text: string) {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
}

export function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

// Telefone BR salvo como "(11) 98888-7777" -> "5511988887777"
export function brWhatsapp(phone: string) {
  const d = onlyDigits(phone);
  return d.length <= 11 ? `55${d}` : d;
}
