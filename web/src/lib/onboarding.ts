// Opções do cadastro do dono. Os valores batem com ownerSignupSchema (lib/schemas.ts).

export const SIZES = [
  { v: "ATE_10", label: "Até 10" },
  { v: "DE_10_A_30", label: "10 a 30" },
  { v: "MAIS_30", label: "Mais de 30" },
] as const;

export const TODAY = [
  { v: "CADERNO", label: "Caderno ou agenda de papel" },
  { v: "WHATSAPP", label: "Pelo WhatsApp, de cabeça" },
  { v: "OUTRO_SISTEMA", label: "Outro sistema" },
  { v: "NADA", label: "Não tenho agenda" },
] as const;

// Cada dor mostra, quando marcada, como o sistema resolve: é o aquecimento da conversa.
export const PAINS = [
  { v: "WHATSAPP_TEMPO", label: "Perco tempo respondendo WhatsApp para marcar horário", fix: "o tutor vê as vagas livres e marca sozinho" },
  { v: "FALTAS", label: "Cliente falta ou esquece o horário", fix: "lembrete pronto para mandar no WhatsApp" },
  { v: "HORARIO_DUPLO", label: "Já marquei dois pets no mesmo horário", fix: "a vaga some assim que alguém marca" },
  { v: "BUSCA_ENTREGA", label: "A busca e entrega é bagunçada", fix: "o motorista recebe a rota do dia com endereço" },
  { v: "TUTOR_LIGA", label: "Tutor liga perguntando se o pet está pronto", fix: "o tutor acompanha cada etapa pelo celular" },
  { v: "CADERNO_SOME", label: "A agenda fica num caderno que só eu entendo", fix: "a equipe toda vê o mesmo dia, em qualquer celular" },
] as const;

export const WANTS = [
  { v: "AGENDA_ONLINE", label: "Agenda online para os clientes" },
  { v: "PET_TAXI", label: "Pet Táxi (busca e entrega)" },
  { v: "PAINEL_TUTOR", label: "Tutor acompanhando o banho ao vivo" },
  { v: "VETERINARIA", label: "Atendimento veterinário" },
  { v: "LEMBRETE_WHATSAPP", label: "Lembretes no WhatsApp" },
] as const;

export const labelOf = (list: readonly { v: string; label: string }[], v?: string | null) => list.find((x) => x.v === v)?.label ?? "—";
