// Prospecção de petshops: funil, chave de telefone e mensagem padrão.
import { PRODUCT_NAME, FOUNDER_SLOTS } from "./config";

export const LEAD_STATUSES = ["NEW", "CONTACTED", "REPLIED", "DEMO", "SIGNED_UP", "DISCARDED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: "Novo",
  CONTACTED: "Chamei",
  REPLIED: "Respondeu",
  DEMO: "Viu a demo",
  SIGNED_UP: "Cadastrou",
  DISCARDED: "Descartado",
};

// Mesmo número escrito de jeitos diferentes vira a mesma chave: só dígitos, sem o 55.
export function phoneKey(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.length > 11 && d.startsWith("55") ? d.slice(2) : d;
}

// Usada quando o lead ainda não tem uma mensagem personalizada (campo pitch).
export function defaultPitch(business: string, city: string, demoUrl: string) {
  return (
    `Oi, tudo bem? Falo com o responsável pelo ${business}?\n\n` +
    `Estou montando o ${PRODUCT_NAME}, um sistema de agendamento online para petshop, com rota do Táxi Dog para o motorista e aviso para o tutor pelo WhatsApp. ` +
    `Estamos escolhendo ${FOUNDER_SLOTS} petshops de ${city} para testar com a gente, com condição de fundador.\n\n` +
    `Dá para ver funcionando aqui: ${demoUrl}\n\n` +
    `Se não fizer sentido para vocês, é só me avisar que não mando mais mensagem.`
  );
}
